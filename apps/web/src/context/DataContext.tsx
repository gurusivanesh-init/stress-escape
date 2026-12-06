import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth, useUser } from '@clerk/react';
import { apiRequest } from '@/lib/api';

export type Task = {
  id: number;
  title: string;
  description?: string | null;
  dueAt?: string | null;
  status: string;
  priority: string;
};

export type Topic = {
  id: number;
  name: string;
  detail?: string | null;
  priority: number;
  completed: boolean;
  difficulty: string;
};

export type Exam = {
  id: number;
  subject: string;
  examAt?: string | null;
  difficulty: string;
  topics: Topic[];
};

export type MusicSong = {
  id: number;
  title: string;
  artist: string;
  durationSeconds: number;
  audioUrl: string;
  isFavorite: boolean;
};

export type Recommendation = {
  exam?: Exam | null;
  topic?: Topic | null;
  allCompleted?: boolean;
  hoursLeft?: number | null;
  mood: string;
  availableMinutes: number;
  plannedMinutes: number;
  breakMinutes: number;
  breakType: string;
  reason: string;
};

export type Bootstrap = {
  user: { id: number; clerkId: string; email?: string | null; preferredName?: string | null };
  preferences: {
    studyDuration: number;
    breakType: string;
    musicPreference: string;
    aiPersonalization: boolean;
    notifications: boolean;
    theme: string;
  };
  progress: {
    totalXp: number;
    currentStreak: number;
    studyMinutes: number;
    tasksCompleted: number;
    wellnessCompleted: number;
    scenariosCompleted: number;
    lastActiveDate?: string | null;
  };
  tasks: Task[];
  exams: Exam[];
  checkIns: any[];
  memory: any[];
  music: MusicSong[];
  wellness: any[];
  scenarios: any[];
  achievements: any[];
};

export type DataContextValue = Bootstrap & {
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  request: <T>(path: string, init?: RequestInit) => Promise<T>;
  recommendation: Recommendation | null;
  loadRecommendation: (examId?: number) => Promise<Recommendation | null>;
};

const DataContext = createContext<DataContextValue | null>(null);

export function useData() {
  const value = useContext(DataContext);
  if (!value) throw new Error('Stress Escape data context is missing');
  return value;
}

const EMPTY_BOOTSTRAP: Bootstrap = {
  user: { id: 0, clerkId: '' },
  preferences: {
    studyDuration: 25,
    breakType: 'choice',
    musicPreference: 'ambient',
    aiPersonalization: true,
    notifications: true,
    theme: 'light',
  },
  progress: {
    totalXp: 0,
    currentStreak: 0,
    studyMinutes: 0,
    tasksCompleted: 0,
    wellnessCompleted: 0,
    scenariosCompleted: 0,
  },
  tasks: [],
  exams: [],
  checkIns: [],
  memory: [],
  music: [],
  wellness: [],
  scenarios: [],
  achievements: [],
};

export function DataProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const [data, setData] = useState<Bootstrap | null>(null);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const request = async <T,>(path: string, init: RequestInit = {}) => apiRequest<T>(getToken, user, path, init);

  const refresh = async () => {
    if (!isSignedIn) {
      setData(null);
      setLoading(false);
      return;
    }
    setError(null);
    try {
      const next = await request<Bootstrap>('/api/bootstrap');
      setData(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your space');
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendation = async (examId?: number) => {
    if (!isSignedIn) return null;
    try {
      const activeId =
        examId ||
        (typeof window !== 'undefined' ? Number(localStorage.getItem('stress_escape_active_exam_id') || 0) : 0);
      const query = activeId ? `?examId=${activeId}` : '';
      const next = await request<Recommendation>(`/api/adaptive/recommendation${query}`);
      setRecommendation(next);
      return next;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    void refresh();
  }, [isSignedIn, user?.id]);

  useEffect(() => {
    if (data?.preferences.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [data?.preferences.theme]);

  const value = useMemo(
    () => ({
      ...(data || EMPTY_BOOTSTRAP),
      loading,
      error,
      refresh,
      request,
      recommendation,
      loadRecommendation,
    }),
    [data, loading, error, recommendation],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
