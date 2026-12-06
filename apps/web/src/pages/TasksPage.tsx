import { useState, type FormEvent } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData, type Task } from '@/context/DataContext';

export function TasksPage() {
  const { tasks, request, refresh } = useData();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueAt, setDueAt] = useState('');
  const [saving, setSaving] = useState(false);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await request('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({ title, priority, dueAt: dueAt || null }),
      });
      setTitle('');
      setDueAt('');
      await refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (task: Task) => {
    await request(`/api/tasks/${task.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: task.status === 'done' ? 'todo' : 'done' }),
    });
    await refresh();
  };

  const remove = async (id: number) => {
    await request(`/api/tasks/${id}`, { method: 'DELETE' });
    await refresh();
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="Your queue"
        title="Tasks"
        description="Regular work stays flexible. No forced timer unless you choose Exam Mode."
      />
      <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <Card>
          <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Add something real.</h2>
          <form onSubmit={add} className="mt-5 space-y-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Finish project outline"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white font-medium focus:border-emerald-600 focus:outline-hidden"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white font-medium focus:border-emerald-600 focus:outline-hidden"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
              <input
                type="datetime-local"
                value={dueAt}
                onChange={(e) => setDueAt(e.target.value)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white font-medium focus:border-emerald-600 focus:outline-hidden"
              />
            </div>
            <Button type="submit" disabled={saving}>
              <Plus size={16} />
              {saving ? 'Adding…' : 'Add task'}
            </Button>
          </form>
        </Card>
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <Card className="text-center py-10">
              <p className="font-display text-3xl font-bold text-slate-800 dark:text-slate-100">You're all clear.</p>
              <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Add your first task when something needs a place to live.
              </p>
            </Card>
          ) : (
            tasks.map((task) => (
              <Card key={task.id} className="flex items-center gap-4 p-4">
                <button
                  onClick={() => void toggle(task)}
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-slate-300 dark:border-slate-600 ${
                    task.status === 'done' ? 'bg-emerald-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {task.status === 'done' && <Check size={16} />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`font-semibold text-slate-900 dark:text-white ${task.status === 'done' ? 'line-through opacity-50' : ''}`}>
                    {task.title}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {task.dueAt ? new Date(task.dueAt).toLocaleString() : 'No deadline'} · {task.priority}
                  </p>
                </div>
                <button onClick={() => void remove(task.id)} className="rounded-lg p-2 text-slate-400 hover:text-rose-600 transition">
                  <Trash2 size={16} />
                </button>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
