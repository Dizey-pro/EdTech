import React, { useEffect, useRef, useState } from 'react';
import { Download, Mic, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Button } from './Button';

export interface VideoChapter {
  id: string;
  index: string;
  role: string;
  title: string;
  summary: string;
  script: string;
  steps: string[];
  startSec: number;
  endSec: number;
  timeLabel: string;
}

export const WALKTHROUGH_VIDEO_SRC = '/assets/video/gradflow-walkthrough.mp4';
export const WALKTHROUGH_POSTER_SRC = '/assets/video/gradflow-walkthrough-poster.jpg';

const VOICES = [
  { label: 'Kore (Narrator)', value: 'Kore' },
  { label: 'Charon (Deep)', value: 'Charon' },
  { label: 'Puck (Bright)', value: 'Puck' },
  { label: 'Fenrir (Warm)', value: 'Fenrir' },
  { label: 'Zephyr (Calm)', value: 'Zephyr' },
] as const;

const CHAPTERS: VideoChapter[] = [
  {
    id: 'admin',
    index: '01',
    role: 'School Admin',
    title: 'Create School, Classes & Roles',
    summary: 'How to initialize your school tenant and set up academic structure.',
    script:
      'As School Admin, open Settings, enter your School Name, Code, and curriculum, and click Create School. Then open Classes and Subjects to add forms, subjects, and staff roles.',
    steps: [
      'Open Settings in the sidebar and fill School Name, School Code, Curriculum, and Term.',
      'Click Create School (or Load Sample School to explore immediately).',
      'Open Classes & Subjects to add forms (e.g. Form 4A), subject codes, and staff UIDs.',
    ],
    startSec: 3.8,
    endSec: 17.7,
    timeLabel: '0:04',
  },
  {
    id: 'teacher',
    index: '02',
    role: 'Enrolment & Marks',
    title: 'Add Students & Enter Scores',
    summary: 'How to enroll learners and record marks with automated 30/70 grading.',
    script:
      'In Students, click Add Student, enter admission details and guardian contact, and save. Next, in Results and Marks, type coursework and exam scores, draft an AI comment, and save.',
    steps: [
      'Open Students, click + Add Student, enter Admission No, Class, Name, and Guardian info, then Save.',
      'Open Results & Marks, choose Class & Subject, and click a student row.',
      'Type Coursework (0-100) and Exam (0-100) scores, click Draft AI Comment, and click Save Mark Draft.',
    ],
    startSec: 17.7,
    endSec: 33.8,
    timeLabel: '0:18',
  },
  {
    id: 'publish',
    index: '03',
    role: 'Lessons, Quizzes & Publish',
    title: 'Plan Offline, Assess & Lock Grades',
    summary: 'How teachers plan offline and admins publish official PDF transcripts.',
    script:
      'Teachers plan lessons offline in IndexedDB and publish quizzes. Then the Admin clicks Publish All Term Marks and exports official PDF transcripts.',
    steps: [
      'In Lesson Planner, pick Subject, Form, and Week, enter Topic & Objectives, and Save Plan (IndexedDB).',
      'In Assessments, add or AI-draft MCQs, build a quiz, and click Publish Quiz.',
      'As Admin, click Publish All Term Marks and open Reports & PDF to Download PDF.',
    ],
    startSec: 33.8,
    endSec: 47.9,
    timeLabel: '0:34',
  },
  {
    id: 'student',
    index: '04',
    role: 'Student & Parent',
    title: 'View Results, Quizzes & STEM Lab',
    summary: 'How students and parents access published work and interactive tools.',
    script:
      'Students and parents download PDF reports, submit graded quizzes, drag the voltage slider in the STEM Circuit Simulator, and post questions in Tele-Teaching.',
    steps: [
      'Open Results & Marks or Reports & PDF to inspect published grades and Download PDF Report.',
      'Open Assessments, click Start Quiz, pick your answer option, and click Submit Attempt.',
      'In STEM Hub, drag the Voltage slider in the DC Circuit Simulator, or post a question in Tele-Teaching.',
    ],
    startSec: 47.9,
    endSec: 68.0,
    timeLabel: '0:48',
  },
];

function formatTime(sec: number): string {
  const whole = Math.max(0, Math.floor(sec));
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export const WalkthroughVideoPlayer: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(67.5);

  const [showScriptPanel, setShowScriptPanel] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState<string>('Kore');
  const [customScripts, setCustomScripts] = useState<Record<string, string>>(() =>
    Object.fromEntries(CHAPTERS.map((c) => [c.id, c.script]))
  );
  const [synthesizing, setSynthesizing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [customPlaying, setCustomPlaying] = useState(false);
  const [ttsError, setTtsError] = useState('');

  const activeChapter =
    CHAPTERS.find((c) => currentTime >= c.startSec && currentTime < c.endSec) ??
    (currentTime < CHAPTERS[0].startSec ? CHAPTERS[0] : CHAPTERS[CHAPTERS.length - 1]);

  useEffect(() => {
    return () => {
      if (customAudioRef.current) {
        customAudioRef.current.pause();
        customAudioRef.current = null;
      }
    };
  }, []);

  const stopCustomAudio = () => {
    if (customAudioRef.current) {
      customAudioRef.current.pause();
      customAudioRef.current = null;
    }
    setCustomPlaying(false);
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      stopCustomAudio();
      vid.muted = muted;
      void vid.play();
    } else {
      vid.pause();
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (vid) vid.muted = nextMuted;
  };

  const jumpTo = (seconds: number) => {
    const vid = videoRef.current;
    if (!vid) return;
    stopCustomAudio();
    vid.muted = muted;
    vid.currentTime = seconds;
    setCurrentTime(seconds);
    void vid.play();
  };

  const handleDownloadVideo = async () => {
    setTtsError('');
    setDownloading(true);
    try {
      const response = await fetch('/api/video/walkthrough/download');
      if (!response.ok) {
        throw new Error('Unable to download walkthrough video.');
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'gradflow-system-walkthrough.mp4';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
    } catch (err) {
      setTtsError(err instanceof Error ? err.message : 'Unable to download walkthrough video.');
    } finally {
      setDownloading(false);
    }
  };

  const handleSpeakScript = async () => {
    if (customPlaying) {
      stopCustomAudio();
      if (videoRef.current) videoRef.current.muted = muted;
      return;
    }

    const scriptText = (customScripts[activeChapter.id] || '').trim();
    if (scriptText.length < 2) {
      setTtsError('Enter at least a short sentence for the voiceover script.');
      return;
    }

    setTtsError('');
    setSynthesizing(true);
    try {
      const res = await fetch('/api/tts/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: scriptText,
          voiceName: selectedVoice,
          style: 'Clear, calm, well-paced educational tutorial narrator',
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(errData?.error || 'Unable to generate custom voiceover.');
      }

      const blob = await res.blob();
      const audioUrl = URL.createObjectURL(blob);
      stopCustomAudio();

      const audio = new Audio(audioUrl);
      customAudioRef.current = audio;

      // Jump video to active stage muted so custom voiceover narrates smoothly over the visuals
      if (videoRef.current) {
        videoRef.current.muted = true;
        videoRef.current.currentTime = activeChapter.startSec;
        void videoRef.current.play();
      }

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setCustomPlaying(false);
        if (videoRef.current) {
          videoRef.current.muted = muted;
        }
      };

      setCustomPlaying(true);
      await audio.play();
    } catch (err) {
      setTtsError(err instanceof Error ? err.message : 'Speech synthesis failed.');
    } finally {
      setSynthesizing(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
        {/* Video Viewport */}
        <div className="lg:col-span-7 bg-[#111111] flex flex-col justify-between">
          <div className="relative aspect-video w-full bg-[#111111]">
            <video
              ref={videoRef}
              src={WALKTHROUGH_VIDEO_SRC}
              poster={WALKTHROUGH_POSTER_SRC}
              controls
              playsInline
              preload="metadata"
              muted={muted}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              onVolumeChange={(e) => {
                if (!customPlaying) {
                  setMuted(e.currentTarget.muted);
                }
              }}
              onLoadedMetadata={(e) => {
                if (Number.isFinite(e.currentTarget.duration)) {
                  setDuration(e.currentTarget.duration);
                }
              }}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#262626] bg-[#111111] px-4 py-3 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                className="bg-white text-[#111111] hover:bg-[#E5E5E5] border-white"
                onClick={togglePlay}
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? 'Pause' : 'Play With Voice'}</span>
              </Button>
              <button
                type="button"
                onClick={toggleMute}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#262626] px-2.5 py-1.5 text-xs font-medium text-[#D4D4D4] hover:border-[#525252] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={muted ? 'Unmute voiceover' : 'Mute voiceover'}
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                <span>{muted ? 'Muted' : 'Voice On'}</span>
              </button>
              <button
                type="button"
                onClick={() => jumpTo(0)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#262626] px-2.5 py-1.5 text-xs font-medium text-[#D4D4D4] hover:border-[#525252] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restart</span>
              </button>
              <span className="ml-1 font-mono text-xs text-[#A3A3A3] tabular-nums whitespace-nowrap">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowScriptPanel((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showScriptPanel
                    ? 'border-white bg-white text-[#111111]'
                    : 'border-[#262626] text-[#D4D4D4] hover:border-[#525252] hover:text-white'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                <span>Custom Script TTS</span>
              </button>
              <button
                type="button"
                disabled={downloading}
                onClick={handleDownloadVideo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white bg-white px-3 py-1.5 text-xs font-medium text-[#111111] hover:bg-[#E5E5E5] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{downloading ? 'Downloading...' : 'Download Video (MP4)'}</span>
              </button>
            </div>
          </div>

          {showScriptPanel && (
            <div className="border-t border-[#262626] bg-[#181818] px-4 py-4 text-white space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-white">
                    Voiceover Script · {activeChapter.index}. {activeChapter.role}
                  </p>
                  <p className="text-xs text-[#A3A3A3]">
                    Edit or paste any script below and synthesize speech directly over this walkthrough stage.
                  </p>
                </div>
                <select
                  aria-label="Voiceover voice"
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="rounded-lg border border-[#333333] bg-[#111111] px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-white"
                >
                  {VOICES.map((v) => (
                    <option key={v.value} value={v.value}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={2}
                maxLength={900}
                value={customScripts[activeChapter.id] || ''}
                onChange={(e) =>
                  setCustomScripts((prev) => ({
                    ...prev,
                    [activeChapter.id]: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-[#333333] bg-[#111111] px-3 py-2 text-xs text-white placeholder-[#737373] focus:outline-none focus:border-white"
                placeholder="Write narration script for this stage..."
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                  size="sm"
                  loading={synthesizing}
                  className="bg-white text-[#111111] hover:bg-[#E5E5E5] border-white"
                  onClick={handleSpeakScript}
                >
                  <Mic className="h-3.5 w-3.5" />
                  <span>{customPlaying ? 'Stop Custom Voice' : 'Speak Script (TTS)'}</span>
                </Button>
                <button
                  type="button"
                  onClick={() =>
                    setCustomScripts((prev) => ({
                      ...prev,
                      [activeChapter.id]: activeChapter.script,
                    }))
                  }
                  className="text-xs text-[#A3A3A3] hover:text-white cursor-pointer"
                >
                  Reset Default Script
                </button>
              </div>

              {ttsError && <p className="text-xs text-[#FCA5A5]">{ttsError}</p>}
            </div>
          )}

          {!showScriptPanel && ttsError && (
            <div className="border-t border-[#262626] bg-[#181818] px-4 py-2.5">
              <p className="text-xs text-[#FCA5A5]">{ttsError}</p>
            </div>
          )}
        </div>

        {/* Synchronized Role Chapters + Exact Step-by-Step Instructions */}
        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#E5E5E5] bg-[#F7F7F7] p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#737373]">Narrated Step-by-Step Guide · Admin to Student</p>
            <h3 className="mt-1 font-display text-base font-semibold text-[#111111]">
              Click any stage to jump & follow exact steps
            </h3>

            <div className="mt-4 space-y-2.5">
              {CHAPTERS.map((ch) => {
                const isActive = activeChapter.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpTo(ch.startSec)}
                    className={`w-full rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#111111] bg-white'
                        : 'border-[#E5E5E5] bg-white/75 hover:border-[#A3A3A3] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${isActive ? 'text-[#111111]' : 'text-[#525252]'}`}>
                        {ch.index}. {ch.role}
                      </span>
                      <span className="font-mono text-[#737373] tabular-nums shrink-0">{ch.timeLabel}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#111111]">{ch.title}</p>
                    {isActive ? (
                      <ol className="mt-2.5 space-y-1.5 border-t border-[#E5E5E5] pt-2.5 text-xs leading-relaxed text-[#262626]">
                        {ch.steps.map((step, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="font-mono font-semibold text-[#111111] shrink-0">
                              {idx + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="mt-1 text-xs leading-relaxed text-[#525252]">{ch.summary}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-4 border-t border-[#E5E5E5] pt-3 text-xs text-[#737373]">
            720p H.264 MP4 · Narrated with Gemini Text-to-Speech (2.3 MB)
          </p>
        </div>
      </div>
    </div>
  );
};
