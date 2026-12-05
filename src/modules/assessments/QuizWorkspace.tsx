import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Sparkles } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Select, Textarea } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { PerformanceChart } from '../../components/charts/PerformanceChart';
import { useAuth } from '../../hooks/useAuth';
import { useSchool } from '../../hooks/useSchool';
import { generateQuestionDrafts, gradeQuizOnServer } from '../../services/aiService';
import type { DifficultyLevel, QuestionItem, Quiz, QuizAttempt } from '../../types/gradflow';
import { LEVELS } from '../../utils/constants';
import {
  approveQuestionItem,
  createQuestionItem,
  createQuiz,
  fetchAttempts,
  fetchQuestions,
  fetchQuizzes,
  recordQuizAttempt,
  toggleQuizPublished,
} from './assessmentService';

export const QuizWorkspace: React.FC = () => {
  const { user, profile } = useAuth();
  const { activeSchool, activeRole, classes, subjects, pushNotification } = useSchool();
  const isStaff = activeRole === 'admin' || activeRole === 'teacher';

  const [tab, setTab] = useState<'quizzes' | 'bank' | 'analytics'>('quizzes');
  const [bankQuery, setBankQuery] = useState('');
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  // Attempt taking modal
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittingAttempt, setSubmittingAttempt] = useState(false);

  // Question creation + AI draft modal
  const [qModalOpen, setQModalOpen] = useState(false);
  const [qSubject, setQSubject] = useState(subjects[0]?.name || 'Physics');
  const [qTopic, setQTopic] = useState('DC Circuits');
  const [qLevel, setQLevel] = useState('Form 4');
  const [qDifficulty, setQDifficulty] = useState<DifficultyLevel>('Standard');
  const [qPrompt, setQPrompt] = useState('');
  const [qOpt0, setQOpt0] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplanation, setQExplanation] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  // Quiz builder modal
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDue, setQuizDue] = useState('2026-07-01');
  const [quizMaxAttempts, setQuizMaxAttempts] = useState(2);
  const [selectedQIds, setSelectedQIds] = useState<string[]>([]);

  const loadData = useCallback(async () => {
    if (!activeSchool) return;
    setLoading(true);
    try {
      const [qs, qzs, atts] = await Promise.all([
        fetchQuestions(activeSchool.id),
        fetchQuizzes(activeSchool.id),
        fetchAttempts(activeSchool.id),
      ]);
      setQuestions(qs);
      setQuizzes(qzs);
      setAttempts(atts);
    } finally {
      setLoading(false);
    }
  }, [activeSchool]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !user) return;
    const options = [qOpt0, qOpt1, qOpt2, qOpt3].map((o) => o.trim()).filter(Boolean);
    if (options.length < 2) return;
    try {
      await createQuestionItem(activeSchool.id, user.uid, {
        subjectName: qSubject,
        topic: qTopic,
        level: qLevel,
        difficulty: qDifficulty,
        type: options.length === 2 ? 'true_false' : 'mcq',
        prompt: qPrompt,
        options,
        correctIndex: qCorrect,
        explanation: qExplanation,
        approved: true,
      });
      setQModalOpen(false);
      setQPrompt('');
      setQOpt0('');
      setQOpt1('');
      setQOpt2('');
      setQOpt3('');
      setQExplanation('');
      await loadData();
      pushNotification({ title: 'Question Added', message: 'Saved to school question bank.', variant: 'success' });
    } catch (err) {
      pushNotification({
        title: 'Save Failed',
        message: err instanceof Error ? err.message : 'Unable to save question.',
        variant: 'error',
      });
    }
  };

  const handleAiDraftQuestions = async () => {
    if (!activeSchool || !user) return;
    setAiGenerating(true);
    try {
      const drafts = await generateQuestionDrafts({
        subjectName: qSubject,
        topic: qTopic,
        level: qLevel,
        difficulty: qDifficulty,
        count: 2,
      });
      for (const d of drafts) {
        await createQuestionItem(activeSchool.id, user.uid, {
          subjectName: qSubject,
          topic: qTopic,
          level: qLevel,
          difficulty: qDifficulty,
          type: 'mcq',
          prompt: d.prompt,
          options: d.options,
          correctIndex: d.correctIndex,
          explanation: d.explanation,
          approved: false, // Requires explicit teacher approval before student release
        });
      }
      await loadData();
      setQModalOpen(false);
      setTab('bank');
      pushNotification({
        title: 'AI Drafts Created for Review',
        message: `${drafts.length} questions added as Pending Approval in the Question Bank.`,
        variant: 'info',
      });
    } catch (err) {
      pushNotification({
        title: 'AI Question Drafting Failed',
        message: err instanceof Error ? err.message : 'Unable to draft questions.',
        variant: 'error',
      });
    } finally {
      setAiGenerating(false);
    }
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !user || selectedQIds.length === 0) return;
    try {
      await createQuiz(activeSchool.id, user.uid, {
        title: quizTitle,
        subjectName: qSubject,
        classId: classes[0]?.id || 'cls_default',
        dueDate: quizDue,
        maxAttempts: quizMaxAttempts,
        questionIds: selectedQIds,
        published: true,
      });
      setQuizModalOpen(false);
      setQuizTitle('');
      setSelectedQIds([]);
      await loadData();
      pushNotification({ title: 'Quiz Published', message: `${quizTitle} is live for students.`, variant: 'success' });
    } catch (err) {
      pushNotification({
        title: 'Quiz Creation Failed',
        message: err instanceof Error ? err.message : 'Unable to create quiz.',
        variant: 'error',
      });
    }
  };

  const activeQuizQuestions = useMemo(() => {
    if (!activeQuiz) return [];
    return activeQuiz.questionIds
      .map((id) => questions.find((q) => q.id === id))
      .filter((q): q is QuestionItem => Boolean(q));
  }, [activeQuiz, questions]);

  const handleSubmitAttempt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !user || !activeQuiz || activeQuizQuestions.length === 0) return;

    const myAttempts = attempts.filter((a) => a.quizId === activeQuiz.id && a.studentUid === user.uid);
    if (myAttempts.length >= activeQuiz.maxAttempts) {
      pushNotification({
        title: 'Attempt Limit Reached',
        message: `Maximum ${activeQuiz.maxAttempts} attempts allowed for this quiz.`,
        variant: 'warning',
      });
      return;
    }

    setSubmittingAttempt(true);
    try {
      const answerArray = activeQuizQuestions.map((q) => answers[q.id] ?? -1);
      const graded = await gradeQuizOnServer(
        activeQuizQuestions.map((q) => ({ id: q.id, correctIndex: q.correctIndex })),
        answerArray
      );

      await recordQuizAttempt(activeSchool.id, {
        quizId: activeQuiz.id,
        studentUid: user.uid,
        studentName: profile?.displayName || user.displayName || 'Student',
        answers: answerArray,
        score: graded.score,
        totalQuestions: graded.totalQuestions,
        percentage: graded.percentage,
      });

      setActiveQuiz(null);
      setAnswers({});
      await loadData();
      pushNotification({
        title: 'Assessment Graded on Server',
        message: `Recorded score: ${graded.score}/${graded.totalQuestions} (${graded.percentage}%).`,
        variant: 'success',
      });
    } catch (err) {
      pushNotification({
        title: 'Submission Failed',
        message: err instanceof Error ? err.message : 'Unable to grade quiz.',
        variant: 'error',
      });
    } finally {
      setSubmittingAttempt(false);
    }
  };

  if (!activeSchool) return null;

  const quizChartLabels = quizzes.map((q) => q.title.slice(0, 18));
  const quizChartAverages = quizzes.map((q) => {
    const qAtts = attempts.filter((a) => a.quizId === q.id);
    if (qAtts.length === 0) return 0;
    return Math.round(qAtts.reduce((acc, a) => acc + a.percentage, 0) / qAtts.length);
  });

  const flaggedAttempts = attempts.filter((a) => a.percentage < 50);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F7F7F7] p-1 border border-[#E5E5E5]">
          <button
            type="button"
            onClick={() => setTab('quizzes')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'quizzes' ? 'bg-[#111111] text-white' : 'text-[#525252] hover:text-[#111111]'
            }`}
          >
            Quizzes ({quizzes.length})
          </button>
          {isStaff && (
            <button
              type="button"
              onClick={() => setTab('bank')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                tab === 'bank' ? 'bg-[#111111] text-white' : 'text-[#525252] hover:text-[#111111]'
              }`}
            >
              Question Bank ({questions.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setTab('analytics')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'analytics' ? 'bg-[#111111] text-white' : 'text-[#525252] hover:text-[#111111]'
            }`}
          >
            Attempts & Analysis ({attempts.length})
          </button>
        </div>

        {isStaff && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setQModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add / AI Draft Question</span>
            </Button>
            <Button size="sm" onClick={() => setQuizModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Build Quiz</span>
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-8 text-center text-xs text-[#737373]">
          Loading assessments...
        </div>
      ) : tab === 'quizzes' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {quizzes.length === 0 ? (
            <div className="md:col-span-2 rounded-xl border border-[#E5E5E5] bg-white p-10 text-center text-sm text-[#737373]">
              No quizzes assigned yet.
            </div>
          ) : (
            quizzes.map((qz) => {
              const myAtts = attempts.filter((a) => a.quizId === qz.id && a.studentUid === user?.uid);
              const best = myAtts.length > 0 ? Math.max(...myAtts.map((a) => a.percentage)) : null;
              return (
                <div key={qz.id} className="rounded-xl border border-[#E5E5E5] bg-white p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#737373]">
                      <span>{qz.subjectName} · Due {qz.dueDate}</span>
                      <span className="font-mono">{qz.questionIds.length} items</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-semibold text-[#111111]">{qz.title}</h3>
                    <p className="mt-1 text-xs text-[#525252]">
                      Attempts used: <span className="font-mono">{myAtts.length}/{qz.maxAttempts}</span>
                      {best !== null && (
                        <>
                          {' · '}Best Score: <span className="font-mono font-semibold text-[#111111]">{best}%</span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="mt-5 pt-3.5 border-t border-[#E5E5E5] flex items-center justify-between gap-2">
                    {isStaff ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={async () => {
                          await toggleQuizPublished(activeSchool.id, qz.id, !qz.published);
                          await loadData();
                        }}
                      >
                        {qz.published ? 'Unpublish' : 'Publish'}
                      </Button>
                    ) : (
                      <span />
                    )}
                    <Button
                      size="sm"
                      disabled={myAtts.length >= qz.maxAttempts}
                      onClick={() => {
                        setActiveQuiz(qz);
                        setAnswers({});
                      }}
                    >
                      {myAtts.length >= qz.maxAttempts ? 'Attempt Limit Reached' : 'Attempt Quiz'}
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : tab === 'bank' && isStaff ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <input
              type="text"
              value={bankQuery}
              onChange={(e) => setBankQuery(e.target.value)}
              placeholder="Search question bank by prompt, topic, or subject..."
              className="w-full max-w-md rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>
          {questions
            .filter((q) => {
              const bq = bankQuery.trim().toLowerCase();
              if (!bq) return true;
              return (
                q.prompt.toLowerCase().includes(bq) ||
                q.topic.toLowerCase().includes(bq) ||
                q.subjectName.toLowerCase().includes(bq)
              );
            })
            .map((q) => (
            <div key={q.id} className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#737373]">
                <span>
                  {q.subjectName} · {q.topic} · {q.level} · {q.difficulty}
                </span>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-medium text-[#111111]">
                    {q.approved ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" /> Pending Teacher Review
                      </>
                    )}
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      await approveQuestionItem(activeSchool.id, q.id, !q.approved);
                      await loadData();
                    }}
                  >
                    {q.approved ? 'Unapprove' : 'Approve'}
                  </Button>
                </div>
              </div>
              <p className="mt-2 text-sm font-medium text-[#111111]">{q.prompt}</p>
              <p className="mt-1.5 text-xs text-[#525252]">
                Answer Key: <span className="font-medium text-[#111111]">{q.options[q.correctIndex]}</span> — {q.explanation}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
            <h3 className="text-sm font-semibold text-[#111111]">Mean Percentage by Quiz</h3>
            <div className="mt-4">
              {quizChartLabels.length > 0 ? (
                <PerformanceChart labels={quizChartLabels} values={quizChartAverages} datasetLabel="Mean Score (%)" />
              ) : (
                <p className="text-xs text-[#737373]">No quiz data available yet.</p>
              )}
            </div>
          </div>

          {isStaff && flaggedAttempts.length > 0 && (
            <div className="rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#111111]">
                <AlertTriangle className="h-4 w-4" />
                <span>Students Flagged for Teacher Review (&lt; 50% Score Threshold)</span>
              </div>
              <div className="mt-3 space-y-2">
                {flaggedAttempts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-xs bg-white border border-[#E5E5E5] rounded-lg px-3.5 py-2.5">
                    <span className="font-medium text-[#111111]">{a.studentName}</span>
                    <span className="font-mono text-[#111111]">
                      {a.score}/{a.totalQuestions} ({a.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Take Quiz Modal */}
      <Modal
        open={Boolean(activeQuiz)}
        onClose={() => setActiveQuiz(null)}
        title={activeQuiz?.title || 'Quiz'}
        subtitle="Graded authoritatively on the server upon submission."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSubmitAttempt} className="space-y-5">
          {activeQuizQuestions.map((q, idx) => (
            <div key={q.id} className="rounded-lg border border-[#E5E5E5] p-4">
              <p className="text-xs font-mono text-[#737373]">Question {idx + 1}</p>
              <p className="mt-1 text-sm font-medium text-[#111111]">{q.prompt}</p>
              <div className="mt-3 space-y-2">
                {q.options.map((opt, optIdx) => (
                  <label
                    key={optIdx}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs cursor-pointer ${
                      answers[q.id] === optIdx
                        ? 'border-[#111111] bg-[#F7F7F7] font-medium text-[#111111]'
                        : 'border-[#E5E5E5] text-[#525252]'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q_${q.id}`}
                      checked={answers[q.id] === optIdx}
                      onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setActiveQuiz(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submittingAttempt}>
              Submit for Server Grading
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add / AI Draft Question Modal */}
      <Modal
        open={qModalOpen}
        onClose={() => setQModalOpen(false)}
        title="Add or Draft Question Bank Item"
        subtitle="AI-drafted items enter as Pending Review until approved by a teacher."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleCreateQuestion} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Input label="Subject" value={qSubject} onChange={(e) => setQSubject(e.target.value)} required />
            <Input label="Topic" value={qTopic} onChange={(e) => setQTopic(e.target.value)} required />
            <Select
              label="Level"
              value={qLevel}
              onChange={(e) => setQLevel(e.target.value)}
              options={LEVELS.map((l) => ({ label: l, value: l }))}
            />
            <Select
              label="Difficulty"
              value={qDifficulty}
              onChange={(e) => setQDifficulty(e.target.value as DifficultyLevel)}
              options={[
                { label: 'Foundation', value: 'Foundation' },
                { label: 'Standard', value: 'Standard' },
                { label: 'Extension', value: 'Extension' },
              ]}
            />
          </div>

          <div className="rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#525252]">
              Generate 2 syllabus-aligned MCQ drafts via Gemini for teacher review:
            </p>
            <Button type="button" size="sm" variant="secondary" loading={aiGenerating} onClick={handleAiDraftQuestions}>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Generate AI Drafts</span>
            </Button>
          </div>

          <Textarea
            label="Manual Question Prompt"
            rows={2}
            value={qPrompt}
            onChange={(e) => setQPrompt(e.target.value)}
            required
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input label="Option A" value={qOpt0} onChange={(e) => setQOpt0(e.target.value)} required />
            <Input label="Option B" value={qOpt1} onChange={(e) => setQOpt1(e.target.value)} required />
            <Input label="Option C (Optional)" value={qOpt2} onChange={(e) => setQOpt2(e.target.value)} />
            <Input label="Option D (Optional)" value={qOpt3} onChange={(e) => setQOpt3(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Correct Option Index"
              value={String(qCorrect)}
              onChange={(e) => setQCorrect(Number(e.target.value))}
              options={[
                { label: 'Option A', value: '0' },
                { label: 'Option B', value: '1' },
                { label: 'Option C', value: '2' },
                { label: 'Option D', value: '3' },
              ]}
            />
            <Input
              label="Answer Explanation"
              value={qExplanation}
              onChange={(e) => setQExplanation(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setQModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Question</Button>
          </div>
        </form>
      </Modal>

      {/* Build Quiz Modal */}
      <Modal
        open={quizModalOpen}
        onClose={() => setQuizModalOpen(false)}
        title="Build Formative Quiz"
        subtitle="Select approved questions from the bank."
      >
        <form onSubmit={handleCreateQuiz} className="space-y-4">
          <Input
            label="Quiz Title"
            placeholder="e.g. Term 2 Physics Checkpoint"
            value={quizTitle}
            onChange={(e) => setQuizTitle(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Due Date" type="date" value={quizDue} onChange={(e) => setQuizDue(e.target.value)} required />
            <Input
              label="Max Attempts"
              type="number"
              min={1}
              max={10}
              value={quizMaxAttempts}
              onChange={(e) => setQuizMaxAttempts(Number(e.target.value))}
              required
            />
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto rounded-lg border border-[#E5E5E5] p-3">
            {questions.filter((q) => q.approved).length === 0 ? (
              <p className="text-xs text-[#737373]">
                No approved questions available yet. Add or approve questions in the Question Bank first.
              </p>
            ) : (
              questions
                .filter((q) => q.approved)
                .map((q) => (
                  <label key={q.id} className="flex items-start gap-2 text-xs text-[#111111] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedQIds.includes(q.id)}
                      onChange={(e) => {
                        setSelectedQIds((prev) =>
                          e.target.checked ? [...prev, q.id] : prev.filter((id) => id !== q.id)
                        );
                      }}
                    />
                    <span>{q.prompt}</span>
                  </label>
                ))
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setQuizModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={selectedQIds.length === 0}>
              Publish Quiz
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
