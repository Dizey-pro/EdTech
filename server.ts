import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
let firebaseApiKey = '';
if (fs.existsSync(firebaseConfigPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8'));
    firebaseApiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey : '';
  } catch {
    firebaseApiKey = '';
  }
}

interface VerifiedCaller {
  uid: string;
  email: string;
  emailVerified: boolean;
}

interface AuthenticatedRequest extends Request {
  caller?: VerifiedCaller;
}

async function verifyFirebaseBearer(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in first.' });
    return;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) {
    res.status(401).json({ error: 'Invalid authentication token.' });
    return;
  }

  if (!firebaseApiKey) {
    res.status(500).json({ error: 'Firebase identity configuration is unavailable on the server.' });
    return;
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!lookupRes.ok) {
      res.status(401).json({ error: 'Session verification failed. Please sign in again.' });
      return;
    }

    const data = (await lookupRes.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId) {
      res.status(401).json({ error: 'User account could not be verified.' });
      return;
    }

    req.caller = {
      uid: user.localId,
      email: user.email || '',
      emailVerified: Boolean(user.emailVerified),
    };
    next();
  } catch {
    res.status(502).json({ error: 'Unable to verify authentication session.' });
  }
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// speechMetadata and speechConfig require v1beta on @google/genai 3.x
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ALLOWED_TTS_VOICES = new Set(['Kore', 'Charon', 'Puck', 'Fenrir', 'Zephyr']);
const ttsAudioCache = new Map<string, Buffer>();

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'gradflow-education-cloud' });
  });

  // Server-side AI comment suggestion (Minimizes PII: receives subject/scores/grade only, never student names)
  app.post('/api/ai/report-comment', verifyFirebaseBearer, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { subjectName, term, coursework, exam, total, grade, absent } = req.body ?? {};
      if (
        typeof subjectName !== 'string' ||
        subjectName.trim().length < 2 ||
        subjectName.length > 100 ||
        typeof term !== 'string' ||
        typeof grade !== 'string' ||
        typeof total !== 'number' ||
        Number.isNaN(total) ||
        total < 0 ||
        total > 100
      ) {
        res.status(400).json({ error: 'Invalid academic metrics provided for comment drafting.' });
        return;
      }

      const ai = getAiClient();
      const prompt = [
        `Draft a concise, constructive, professional report-card comment (2 sentences, max 45 words) for a secondary school teacher to review.`,
        `Subject: ${subjectName.trim()}`,
        `Term: ${term.trim()}`,
        `Coursework: ${typeof coursework === 'number' ? coursework : 0}%`,
        `Examination: ${typeof exam === 'number' ? exam : 0}%`,
        `Weighted Total: ${total}%`,
        `Grade: ${grade.trim()}`,
        `Absent: ${Boolean(absent) ? 'Yes' : 'No'}`,
        `Constraints: Refer only to academic performance shown above. Do not invent student names, behavioural incidents, personal circumstances, or attendance patterns.`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an experienced Zimbabwean secondary school academic advisor. Write crisp, respectful, factual report comments based strictly on provided numeric metrics. Never invent names, conduct issues, or personal facts.',
        },
      });

      const suggestion = (response.text ?? '').trim();
      if (!suggestion) {
        res.status(502).json({ error: 'The model returned an empty comment draft.' });
        return;
      }

      res.json({ comment: suggestion });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate report comment draft.';
      res.status(500).json({ error: message });
    }
  });

  // Server-side AI question drafting for teacher review
  app.post('/api/ai/generate-questions', verifyFirebaseBearer, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { subjectName, topic, level, difficulty, count } = req.body ?? {};
      if (
        typeof subjectName !== 'string' ||
        subjectName.trim().length < 2 ||
        typeof topic !== 'string' ||
        topic.trim().length < 2 ||
        typeof level !== 'string' ||
        typeof difficulty !== 'string'
      ) {
        res.status(400).json({ error: 'Please specify subject, topic, level, and difficulty.' });
        return;
      }

      const safeCount = typeof count === 'number' ? Math.min(Math.max(Math.round(count), 1), 5) : 3;
      const ai = getAiClient();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate ${safeCount} multiple-choice curriculum review questions for Subject: "${subjectName.trim()}", Topic: "${topic.trim()}", Level: "${level.trim()}", Difficulty: "${difficulty.trim()}". Each question must have 4 options, 1 valid correctIndex (0-3), and a brief syllabus-aligned explanation.`,
        config: {
          systemInstruction:
            'You create syllabus-aligned secondary school assessment questions (ZIMSEC/Cambridge style). Keep questions rigorous, unambiguous, and factually accurate for teacher review before publication.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING, description: 'Clear question stem.' },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Exactly 4 distinct answer choices.',
                },
                correctIndex: { type: Type.INTEGER, description: 'Zero-based index (0-3) of the correct option.' },
                explanation: { type: Type.STRING, description: 'Brief factual explanation for the answer key.' },
              },
              required: ['prompt', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
      });

      const raw = (response.text ?? '[]').trim();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        res.status(502).json({ error: 'Unexpected response format from question generator.' });
        return;
      }

      res.json({ questions: parsed });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate question drafts.';
      res.status(500).json({ error: message });
    }
  });

  // Server-side authoritative grading for objective quizzes
  app.post('/api/assessments/grade', verifyFirebaseBearer, (req: AuthenticatedRequest, res: Response) => {
    const { items, answers } = req.body ?? {};
    if (!Array.isArray(items) || !Array.isArray(answers) || items.length === 0 || items.length !== answers.length) {
      res.status(400).json({ error: 'Invalid quiz submission payload.' });
      return;
    }

    let score = 0;
    const breakdown = items.map((item: { id?: string; correctIndex?: number }, idx: number) => {
      const selected = typeof answers[idx] === 'number' ? answers[idx] : -1;
      const correct = typeof item?.correctIndex === 'number' ? item.correctIndex : -2;
      const isCorrect = selected === correct;
      if (isCorrect) score += 1;
      return {
        questionId: String(item?.id ?? idx),
        selectedIndex: selected,
        correctIndex: correct,
        isCorrect,
      };
    });

    const totalQuestions = items.length;
    const percentage = Math.round((score / totalQuestions) * 100);
    res.json({ score, totalQuestions, percentage, breakdown });
  });

  // Server-side Text-to-Speech narration for the walkthrough script via Gemini TTS
  app.post('/api/tts/speak', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Settings > Secrets.' });
        return;
      }

      const { text, voiceName, style } = req.body ?? {};
      if (typeof text !== 'string' || text.trim().length < 2 || text.trim().length > 900) {
        res.status(400).json({ error: 'Narration script must be between 2 and 900 characters.' });
        return;
      }

      const cleanText = text.trim();
      const chosenVoice = typeof voiceName === 'string' && ALLOWED_TTS_VOICES.has(voiceName) ? voiceName : 'Kore';
      const chosenStyle =
        typeof style === 'string' && style.trim().length > 0 && style.length <= 120
          ? style.trim()
          : 'Clear, warm, well-paced educational software narrator';

      const cacheKey = `${chosenVoice}::${chosenStyle}::${cleanText}`;
      const cached = ttsAudioCache.get(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.send(cached);
        return;
      }

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: chosenStyle,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: chosenVoice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Speech generator returned an empty audio response.' });
        return;
      }

      const wavBuffer = Buffer.from(base64Audio, 'base64');
      if (ttsAudioCache.size >= 40) {
        const oldestKey = ttsAudioCache.keys().next().value;
        if (oldestKey) ttsAudioCache.delete(oldestKey);
      }
      ttsAudioCache.set(cacheKey, wavBuffer);

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(wavBuffer);
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : 'Failed to synthesize voiceover audio.';
      const isQuota = rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED');
      res.status(isQuota ? 429 : 500).json({
        error: isQuota
          ? 'TTS rate limit reached. Please wait a few seconds before synthesizing another custom script.'
          : rawMsg,
      });
    }
  });

  // Explicit video download endpoint with attachment disposition
  app.get('/api/video/walkthrough/download', (_req: Request, res: Response) => {
    const publicVideo = path.resolve(__dirname, 'public/assets/video/gradflow-walkthrough.mp4');
    const distVideo = path.resolve(__dirname, 'dist/assets/video/gradflow-walkthrough.mp4');
    const targetPath = fs.existsSync(publicVideo) ? publicVideo : distVideo;

    if (!fs.existsSync(targetPath)) {
      res.status(404).json({ error: 'Walkthrough video file was not found on the server.' });
      return;
    }

    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', 'attachment; filename="gradflow-system-walkthrough.mp4"');
    res.download(targetPath, 'gradflow-system-walkthrough.mp4');
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    app.use('/assets', express.static(path.resolve(__dirname, 'public/assets')));
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`GradFlow Education Cloud listening on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
