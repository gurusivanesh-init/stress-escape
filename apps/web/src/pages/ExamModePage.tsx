import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Plus, Trash2, Trophy } from 'lucide-react';
import { Link } from 'wouter';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData, type Exam, type Topic } from '@/context/DataContext';

export function ExamModePage() {
  const { exams, request, refresh, recommendation, loadRecommendation } = useData();
  const [selectedExamId, setSelectedExamId] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stress_escape_active_exam_id');
      if (stored) return Number(stored);
    }
    return null;
  });
  const [activeTab, setActiveTab] = useState<'plan' | 'checklist'>('plan');
  const [subject, setSubject] = useState('');
  const [examAt, setExamAt] = useState('');
  const [topics, setTopics] = useState('');
  const [newTopicName, setNewTopicName] = useState('');
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  const activeExams = exams.filter((e) => e.topics.length === 0 || e.topics.some((t) => !t.completed));
  const completedExams = exams.filter((e) => e.topics.length > 0 && e.topics.every((t) => t.completed));

  const activeExam = (selectedExamId ? activeExams.find((e) => e.id === selectedExamId) : null) || activeExams[0] || null;
  const viewingCompletedExam = selectedExamId ? completedExams.find((e) => e.id === selectedExamId) : null;
  const exam = activeTab === 'checklist' && viewingCompletedExam ? viewingCompletedExam : activeExam;
  const allTopicsCompleted = Boolean(exam && exam.topics.length > 0 && exam.topics.every((t) => t.completed));

  useEffect(() => {
    void loadRecommendation(activeExam?.id);
    void refresh();
  }, [exams.length, selectedExamId]);

  const handleSelectExam = (id: number) => {
    setSelectedExamId(id);
    if (typeof window !== 'undefined') {
      localStorage.setItem('stress_escape_active_exam_id', String(id));
    }
    void loadRecommendation(id);
  };

  const createExam = async (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setSaving(true);
    try {
      const created = await request<Exam>('/api/exams', {
        method: 'POST',
        body: JSON.stringify({
          subject: subject.trim(),
          examAt: examAt || null,
          topics: topics
            .split('\n')
            .map((name, i) => ({ name: name.trim(), priority: Math.max(1, 10 - i) }))
            .filter((x) => x.name),
        }),
      });
      setSubject('');
      setExamAt('');
      setTopics('');
      if (created?.id) {
        setSelectedExamId(created.id);
        if (typeof window !== 'undefined') {
          localStorage.setItem('stress_escape_active_exam_id', String(created.id));
        }
        await loadRecommendation(created.id);
      }
      await refresh();
      setActiveTab('checklist');
    } finally {
      setSaving(false);
    }
  };

  const deleteExam = async (id: number) => {
    if (!confirm('Are you sure you want to remove this subject?')) return;
    await request(`/api/exams/${id}`, { method: 'DELETE' });
    if (typeof window !== 'undefined' && Number(localStorage.getItem('stress_escape_active_exam_id')) === id) {
      localStorage.removeItem('stress_escape_active_exam_id');
    }
    setSelectedExamId(null);
    await refresh();
    await loadRecommendation();
    setActiveTab('plan');
  };

  const addSingleTopic = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim() || !exam) return;
    try {
      await request(`/api/exams/${exam.id}/topics`, {
        method: 'POST',
        body: JSON.stringify({ name: newTopicName.trim(), priority: 5 }),
      });
      setNewTopicName('');
      await refresh();
      await loadRecommendation(exam.id);
    } catch (err) {
      console.error(err);
    }
  };

  const completeTopic = async (topic: Topic) => {
    await request(`/api/topics/${topic.id}`, { method: 'PATCH', body: JSON.stringify({ completed: !topic.completed }) });
    if (exam) {
      const willBeCompleted = !topic.completed;
      const otherTopicsDone = exam.topics.filter((t) => t.id !== topic.id).every((t) => t.completed);
      if (willBeCompleted && otherTopicsDone) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('stress_escape_active_exam_id');
        }
        setSelectedExamId(null);
        setActiveTab('plan');
      }
    }
    await refresh();
    await loadRecommendation(activeExam?.id);
  };

  const resetAllTopics = async (targetExam?: Exam) => {
    const toReset = targetExam || exam;
    if (!toReset) return;
    setResetting(true);
    try {
      await request(`/api/exams/${toReset.id}/reset-topics`, { method: 'POST' });
      setSelectedExamId(toReset.id);
      if (typeof window !== 'undefined') {
        localStorage.setItem('stress_escape_active_exam_id', String(toReset.id));
      }
      await refresh();
      await loadRecommendation(toReset.id);
      setActiveTab('checklist');
    } finally {
      setResetting(false);
    }
  };

  const isPlanning = activeTab === 'plan' || !exam || (allTopicsCompleted && !viewingCompletedExam);

  return (
    <AppShell>
      <PageHeading
        eyebrow="Adaptive exam mode"
        title={isPlanning ? 'Build Your Exam Schedule' : exam.subject}
        description={
          isPlanning
            ? 'Set your subject, exam date, and syllabus topics to generate a personalized focus & break plan.'
            : 'The plan dynamically prioritizes topics based on your remaining checklist, deadline, and mental energy.'
        }
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setSelectedExamId(null);
              setActiveTab('plan');
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              isPlanning
                ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                : 'bg-[hsl(var(--card))] border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]'
            }`}
          >
            + Plan New Subject
          </button>
          {activeExam && (
            <button
              onClick={() => {
                handleSelectExam(activeExam.id);
                setActiveTab('checklist');
              }}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                !isPlanning
                  ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                  : 'bg-[hsl(var(--card))] border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]'
              }`}
            >
              📚 {activeExam.subject} ({activeExam.topics.filter((t) => t.completed).length}/{activeExam.topics.length} done)
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeExams.length > 1 && (
            <select
              value={activeExam?.id || ''}
              onChange={(e) => {
                handleSelectExam(Number(e.target.value));
                setActiveTab('checklist');
              }}
              className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2 text-xs font-semibold"
            >
              {activeExams.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.subject} ({e.topics.filter((t) => t.completed).length}/{e.topics.length} done)
                </option>
              ))}
            </select>
          )}
          <Link href="/check-in">
            <Button>
              Re-check <ArrowRight size={16} />
            </Button>
          </Link>
        </div>
      </div>

      {isPlanning ? (
        <Card className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between pb-3 border-b border-[hsl(var(--border))]">
            <h2 className="font-display text-2xl">Create New Exam Subject</h2>
            {exam && (
              <button
                onClick={() => setActiveTab('checklist')}
                className="text-xs text-[hsl(var(--muted-foreground))] hover:underline cursor-pointer"
              >
                Back to Checklist
              </button>
            )}
          </div>
          <form onSubmit={createExam} className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Exam / Subject Name
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Operating Systems or Machine Learning"
                className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white font-medium focus:border-emerald-600 focus:outline-hidden"
                required
              />
            </label>
            <label className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Exam Date & Time
              <input
                type="datetime-local"
                value={examAt}
                onChange={(e) => setExamAt(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white font-medium focus:border-emerald-600 focus:outline-hidden"
              />
            </label>
            <label className="text-sm font-bold md:col-span-2 text-slate-800 dark:text-slate-100">
              Syllabus Topics (one per line)
              <textarea
                value={topics}
                onChange={(e) => setTopics(e.target.value)}
                rows={5}
                placeholder={'CPU Scheduling\nDeadlocks & Semaphore\nVirtual Memory & Paging\nFile Systems'}
                className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white font-medium focus:border-emerald-600 focus:outline-hidden leading-relaxed"
                required
              />
            </label>
            <div className="md:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? 'Creating Plan…' : 'Launch Adaptive Exam Plan'} <ArrowRight size={16} />
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
          <div className="space-y-5">
            <Card className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
              <div className="flex items-center justify-between">
                <p className="font-mono-app text-[10px] uppercase tracking-widest opacity-60">Current adaptive plan</p>
                {allTopicsCompleted && (
                  <span className="rounded-full bg-[hsl(var(--accent))] px-2.5 py-0.5 text-xs font-bold text-[hsl(var(--accent-foreground))]">
                    ✓ All Completed
                  </span>
                )}
              </div>

              <h2 className="mt-3 font-display text-4xl">
                {recommendation?.topic?.name || (allTopicsCompleted ? `Revision: ${exam.subject}` : 'Choose your next topic')}
              </h2>
              <p className="mt-3 text-sm opacity-75">{recommendation?.reason}</p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/study">
                  <Button className="bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]">
                    Start {recommendation?.plannedMinutes || 25} min {allTopicsCompleted ? 'Revision' : 'Session'}{' '}
                    <ArrowRight size={16} />
                  </Button>
                </Link>
                <span className="self-center text-xs opacity-60">
                  Then {recommendation?.breakMinutes || 10} min {recommendation?.breakType || 'break'}
                </span>
              </div>
            </Card>

            {allTopicsCompleted && (
              <Card className="border border-emerald-500/30 bg-emerald-500/10 p-6 text-emerald-900 dark:text-emerald-300">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-bold flex items-center gap-2">🏆 Syllabus Mastered!</h3>
                    <p className="text-xs mt-1 text-[hsl(var(--muted-foreground))]">
                      You've completed all topics for {exam.subject}. Reset topics to run active recall tests or start
                      another subject.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button
                      onClick={() => {
                        setSelectedExamId(null);
                        setActiveTab('plan');
                      }}
                      className="bg-emerald-600 text-white text-xs font-semibold"
                    >
                      + Plan Next Subject
                    </Button>
                    <Button variant="outline" onClick={() => void resetAllTopics()} disabled={resetting} className="text-xs">
                      {resetting ? 'Resetting…' : '⚡ Revise & Uncheck Topics (+25 XP)'}
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            <Card>
              <h3 className="font-display text-xl">Add Another Topic to {exam.subject}</h3>
              <form onSubmit={addSingleTopic} className="mt-3 flex gap-2">
                <input
                  value={newTopicName}
                  onChange={(e) => setNewTopicName(e.target.value)}
                  placeholder="e.g. Memory Management or Banker's Algorithm"
                  className="flex-1 rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-xs"
                />
                <Button type="submit" disabled={!newTopicName.trim()}>
                  <Plus size={15} /> Add
                </Button>
              </form>
            </Card>
          </div>

          <Card>
            <div className="flex items-center justify-between pb-3 border-b border-[hsl(var(--border))]">
              <p className="font-mono-app text-[10px] uppercase tracking-widest text-[hsl(var(--muted-foreground))]">
                Exam Topics ({exam.topics.filter((t) => t.completed).length}/{exam.topics.length} done)
              </p>
              <div className="flex items-center gap-3">
                {allTopicsCompleted && (
                  <button
                    onClick={() => void resetAllTopics()}
                    className="text-xs font-semibold text-[hsl(var(--ring))] hover:underline cursor-pointer"
                  >
                    Reset all
                  </button>
                )}
                <button
                  onClick={() => void deleteExam(exam.id)}
                  className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] transition cursor-pointer"
                  title="Remove this subject when done"
                >
                  Clear Subject
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {exam.topics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => void completeTopic(topic)}
                  className="flex w-full items-center gap-3 rounded-xl bg-[hsl(var(--muted))] p-3 text-left transition hover:bg-[hsl(var(--secondary))] cursor-pointer"
                >
                  <span
                    className={`grid h-7 w-7 place-items-center rounded-full border ${
                      topic.completed ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]' : ''
                    }`}
                  >
                    {topic.completed && <Check size={14} />}
                  </span>
                  <span className={`text-xs ${topic.completed ? 'line-through opacity-50' : 'font-medium'}`}>
                    {topic.name}
                  </span>
                  <span className="ml-auto font-mono-app text-[10px] opacity-50">P{topic.priority}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}

      <div className="mt-12 pt-8 border-t border-[hsl(var(--border))]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-2xl flex items-center gap-2">
              📜 Completed Exam History ({completedExams.length})
            </h3>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
              Syllabi and exam schedules you have fully mastered. Piled up as proof of consistency.
            </p>
          </div>
        </div>

        {completedExams.length === 0 ? (
          <Card className="p-6 text-center text-xs text-[hsl(var(--muted-foreground))] border-dashed">
            <Trophy className="mx-auto mb-2 opacity-30" size={28} />
            <p className="font-semibold text-sm">No completed subjects yet</p>
            <p className="mt-1 opacity-70">
              When you check off all topics in a syllabus, it will automatically pile up here in your revision vault.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {completedExams.map((comp) => (
              <Card
                key={comp.id}
                hover
                className="p-5 flex flex-col justify-between border-emerald-500/25 hover:border-emerald-500/50 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                      ✓ Mastered (100%)
                    </span>
                    <button
                      onClick={() => void deleteExam(comp.id)}
                      className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] transition cursor-pointer p-1"
                      title="Delete from history"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <h4 className="font-display text-xl mt-2">{comp.subject}</h4>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
                    {comp.topics.length} topics completed: {comp.topics.map((t) => t.name).slice(0, 3).join(', ')}
                    {comp.topics.length > 3 ? '...' : ''}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[hsl(var(--border))] flex items-center justify-between">
                  <button
                    onClick={() => void resetAllTopics(comp)}
                    disabled={resetting}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    <span>⚡ Revise Again (+25 XP)</span> <ArrowRight size={13} />
                  </button>
                  <button
                    onClick={() => {
                      handleSelectExam(comp.id);
                      setActiveTab('checklist');
                    }}
                    className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] cursor-pointer"
                  >
                    View
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
