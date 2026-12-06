import React, { useState, useEffect, useRef } from 'react';
import {
  Users, Plus, Link2, Copy, Check, Play, Pause, RotateCcw,
  Sparkles, MessageSquare, Send, CheckSquare, Square, Flame,
  Share2, Heart, Droplets, Wind, Target, ArrowRight, ShieldCheck,
  UserCheck, LogOut, Paperclip, FileText, Download, X, Image as ImageIcon
} from 'lucide-react';
import { useLocation } from 'wouter';
import { AppShell } from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';

interface PeerMember {
  userId: number;
  userName: string;
  role: 'host' | 'member';
  status: string;
  mood: string;
  lastActiveAt: string;
}

interface PeerMessage {
  id: number;
  userId: number;
  userName: string;
  content: string;
  kind: 'chat' | 'nudge' | 'system';
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  attachmentType?: string | null;
  attachmentSize?: number | null;
  createdAt: string;
}

interface PeerTask {
  id: number;
  userId: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

interface PeerGroup {
  id: number;
  code: string;
  name: string;
  topic: string;
  hostUserId: number;
  targetMinutes: number;
  timerState: 'idle' | 'running' | 'paused';
  timerSecondsLeft: number;
  timerEndsAt?: string | null;
  createdAt: string;
  memberCount?: number;
  isMember?: boolean;
}

interface PeerCollabProps {
  request: <T>(path: string, init?: RequestInit) => Promise<T>;
  refresh: () => Promise<void>;
  currentUser: { preferredName?: string | null; id?: number; clerkId?: string; email?: string | null };
}

export function PeerCollaboration({ request, currentUser }: PeerCollabProps) {
  const [, setLocation] = useLocation();
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const [groups, setGroups] = useState<PeerGroup[]>([]);
  const [currentGroup, setCurrentGroup] = useState<PeerGroup | null>(null);
  const [members, setMembers] = useState<PeerMember[]>([]);
  const [messages, setMessages] = useState<PeerMessage[]>([]);
  const [tasks, setTasks] = useState<PeerTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // Forms
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupTopic, setNewGroupTopic] = useState('');
  const [newGroupMinutes, setNewGroupMinutes] = useState(25);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  // Chat
  const [chatInput, setChatInput] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{
    dataUrl: string;
    name: string;
    type: string;
    size: number;
  } | null>(null);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [previewModalUrl, setPreviewModalUrl] = useState<{ url: string; name: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const prevMsgCountRef = useRef(0);

  // Shared Task
  const [newTaskInput, setNewTaskInput] = useState('');

  // Timer local state for smooth countdown
  const [secondsLeft, setSecondsLeft] = useState(1500);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerPaused, setTimerPaused] = useState(false);
  const timerRunningRef = useRef(false);
  const timerPausedRef = useRef(false);
  const pausedSecondsRef = useRef<number | null>(null);
  const timerEndsAtRef = useRef<string | null>(null);

  // Check URL params for ?code=... or ?join=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('code') || params.get('join');
    if (codeParam) {
      setActiveCode(codeParam.toUpperCase().trim());
    }
  }, []);

  const loadGroups = async () => {
    try {
      const data = await request<{ groups: PeerGroup[] }>('/api/peer/groups');
      setGroups(data.groups || []);
    } catch {
      setGroups([]);
    } finally {
      setLoading(false);
    }
  };

  const loadGroupDetails = async (code: string) => {
    try {
      const data = await request<{
        group: PeerGroup;
        members: PeerMember[];
        messages: PeerMessage[];
        tasks: PeerTask[];
      }>(`/api/peer/groups/${code}`);
      setCurrentGroup(data.group);
      setMembers(data.members || []);
      setMessages(data.messages || []);
      setTasks(data.tasks || []);

      const serverRunning = data.group.timerState === 'running';

      if (serverRunning) {
        timerRunningRef.current = true;
        timerPausedRef.current = false;
        pausedSecondsRef.current = null;
        setTimerRunning(true);
        setTimerPaused(false);
        if (data.group.timerEndsAt) {
          timerEndsAtRef.current = data.group.timerEndsAt;
          const rem = Math.max(0, Math.round((new Date(data.group.timerEndsAt).getTime() - Date.now()) / 1000));
          setSecondsLeft(rem);
          if (rem <= 0) {
            timerRunningRef.current = false;
            setTimerRunning(false);
          }
        } else if (!timerEndsAtRef.current) {
          timerEndsAtRef.current = new Date(Date.now() + (data.group.timerSecondsLeft || 1500) * 1000).toISOString();
        }
      } else if (data.group.timerState === 'paused' || timerPausedRef.current) {
        // Paused state: preserve exact paused time and do NOT reset
        if (!timerRunningRef.current) {
          timerPausedRef.current = true;
          setTimerPaused(true);
          setTimerRunning(false);
          const sec = pausedSecondsRef.current ?? data.group.timerSecondsLeft;
          setSecondsLeft(sec);
        }
      } else {
        // Idle/reset state
        if (!timerRunningRef.current && !timerPausedRef.current) {
          timerEndsAtRef.current = null;
          pausedSecondsRef.current = null;
          setTimerRunning(false);
          setTimerPaused(false);
          setSecondsLeft(data.group.timerSecondsLeft);
        }
      }
    } catch {
      setActiveCode(null);
      setCurrentGroup(null);
    }
  };

  useEffect(() => {
    void loadGroups();
  }, []);

  // Poll active group state every 3.5s for live collaboration sync
  useEffect(() => {
    if (!activeCode) return;
    void loadGroupDetails(activeCode);
    const interval = setInterval(() => {
      void loadGroupDetails(activeCode);
    }, 3500);
    return () => clearInterval(interval);
  }, [activeCode]);

  // Synchronized countdown interval
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      if (timerEndsAtRef.current) {
        const rem = Math.max(0, Math.round((new Date(timerEndsAtRef.current).getTime() - Date.now()) / 1000));
        setSecondsLeft(rem);
        if (rem <= 0) {
          timerRunningRef.current = false;
          setTimerRunning(false);
        }
      } else {
        setSecondsLeft(s => {
          if (s <= 1) {
            timerRunningRef.current = false;
            setTimerRunning(false);
            return 0;
          }
          return s - 1;
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  // Scroll chat inside its own container ONLY when a new message arrives, never moving webpage scroll
  useEffect(() => {
    if (messages.length > prevMsgCountRef.current) {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
      prevMsgCountRef.current = messages.length;
    }
  }, [messages]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    try {
      const created = await request<PeerGroup>('/api/peer/groups', {
        method: 'POST',
        body: JSON.stringify({
          name: newGroupName.trim(),
          topic: newGroupTopic.trim() || 'Deep Focus Study Session',
          targetMinutes: newGroupMinutes,
        }),
      });
      setShowCreateModal(false);
      setNewGroupName('');
      setNewGroupTopic('');
      setActiveCode(created.code);
      await loadGroups();
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoinByCode = async (codeToJoin?: string) => {
    const code = (codeToJoin || joinCodeInput).trim().toUpperCase();
    if (!code) return;
    setIsJoining(true);
    try {
      await request(`/api/peer/groups/${code}/join`, { method: 'POST' });
      setActiveCode(code);
      setJoinCodeInput('');
      await loadGroups();
    } catch {
      alert('Could not find or join study squad with code: ' + code);
    } finally {
      setIsJoining(false);
    }
  };

  const handleCopyLink = () => {
    if (!activeCode) return;
    const link = `${window.location.origin}/peer?code=${activeCode}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const formatFileSize = (bytes?: number | null) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      alert('Please select a file smaller than 15MB.');
      return;
    }
    setIsReadingFile(true);
    const reader = new FileReader();
    reader.onload = () => {
      setSelectedFile({
        dataUrl: reader.result as string,
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
      });
      setIsReadingFile(false);
    };
    reader.onerror = () => {
      alert('Could not read file.');
      setIsReadingFile(false);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!chatInput.trim() && !selectedFile) || sendingMsg || !activeCode) return;
    const text = chatInput.trim();
    const currentAttachment = selectedFile;
    setChatInput('');
    setSelectedFile(null);
    setSendingMsg(true);
    try {
      const newMsg = await request<PeerMessage>(`/api/peer/groups/${activeCode}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          content: text,
          kind: 'chat',
          attachmentUrl: currentAttachment?.dataUrl || null,
          attachmentName: currentAttachment?.name || null,
          attachmentType: currentAttachment?.type || null,
          attachmentSize: currentAttachment?.size || null,
        }),
      });
      setMessages(m => [...m, newMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setSendingMsg(false);
    }
  };

  const handleSendNudge = async (nudgeType: 'highfive' | 'water' | 'breathe' | 'focus') => {
    if (!activeCode) return;
    try {
      const newMsg = await request<PeerMessage>(`/api/peer/groups/${activeCode}/nudge`, {
        method: 'POST',
        body: JSON.stringify({ nudgeType }),
      });
      setMessages(m => [...m, newMsg]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTimerAction = async (action: 'start' | 'pause' | 'reset') => {
    if (!activeCode || !currentGroup) return;
    let nextState: 'running' | 'paused' | 'idle' = 'running';
    let nextSeconds = secondsLeft;

    if (action === 'start') {
      nextState = 'running';
      let secToRun = secondsLeft;
      if (secToRun <= 0) {
        secToRun = (currentGroup.targetMinutes || 25) * 60;
        setSecondsLeft(secToRun);
      }
      nextSeconds = secToRun;
      timerRunningRef.current = true;
      timerPausedRef.current = false;
      pausedSecondsRef.current = null;
      timerEndsAtRef.current = new Date(Date.now() + secToRun * 1000).toISOString();
      setTimerRunning(true);
      setTimerPaused(false);
      setCurrentGroup(g => g ? { ...g, timerState: 'running', timerSecondsLeft: secToRun } : null);
    } else if (action === 'pause') {
      nextState = 'paused';
      const currentRem = timerEndsAtRef.current
        ? Math.max(0, Math.round((new Date(timerEndsAtRef.current).getTime() - Date.now()) / 1000))
        : secondsLeft;
      nextSeconds = currentRem;
      timerRunningRef.current = false;
      timerPausedRef.current = true;
      pausedSecondsRef.current = currentRem;
      timerEndsAtRef.current = null;
      setSecondsLeft(currentRem);
      setTimerRunning(false);
      setTimerPaused(true);
      setCurrentGroup(g => g ? { ...g, timerState: 'paused', timerSecondsLeft: currentRem } : null);
    } else if (action === 'reset') {
      nextState = 'idle';
      const initialSec = (currentGroup.targetMinutes || 25) * 60;
      nextSeconds = initialSec;
      timerRunningRef.current = false;
      timerPausedRef.current = false;
      pausedSecondsRef.current = null;
      timerEndsAtRef.current = null;
      setSecondsLeft(initialSec);
      setTimerRunning(false);
      setTimerPaused(false);
      setCurrentGroup(g => g ? { ...g, timerState: 'idle', timerSecondsLeft: initialSec } : null);
    }

    try {
      const updated = await request<{
        id: number;
        code: string;
        timerState: 'running' | 'paused' | 'idle';
        timerSecondsLeft: number;
        timerEndsAt?: string | null;
      }>(`/api/peer/groups/${activeCode}/timer`, {
        method: 'POST',
        body: JSON.stringify({ state: nextState, secondsLeft: nextSeconds }),
      });

      if (updated) {
        if (nextState === 'running') {
          setTimerRunning(true);
          setTimerPaused(false);
          if (updated.timerEndsAt) {
            timerEndsAtRef.current = updated.timerEndsAt;
          }
        } else if (nextState === 'paused') {
          setTimerRunning(false);
          setTimerPaused(true);
          if (pausedSecondsRef.current !== null) {
            setSecondsLeft(pausedSecondsRef.current);
          }
        } else if (nextState === 'idle') {
          setTimerRunning(false);
          setTimerPaused(false);
          if (typeof updated.timerSecondsLeft === 'number') {
            setSecondsLeft(updated.timerSecondsLeft);
          }
        }
        setCurrentGroup(g => g ? { ...g, timerState: updated.timerState, timerSecondsLeft: nextSeconds, timerEndsAt: updated.timerEndsAt } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskInput.trim() || !activeCode) return;
    const title = newTaskInput.trim();
    setNewTaskInput('');
    try {
      const created = await request<PeerTask>(`/api/peer/groups/${activeCode}/tasks`, {
        method: 'POST',
        body: JSON.stringify({ title }),
      });
      setTasks(t => [created, ...t]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleTask = async (task: PeerTask) => {
    if (!activeCode) return;
    const nextVal = !task.completed;
    setTasks(t => t.map(item => (item.id === task.id ? { ...item, completed: nextVal } : item)));
    try {
      await request(`/api/peer/groups/${activeCode}/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: nextVal }),
      });
    } catch {
      setTasks(t => t.map(item => (item.id === task.id ? { ...item, completed: task.completed } : item)));
    }
  };

  const handleUpdateStatus = async (mood: string) => {
    if (!activeCode) return;
    try {
      await request(`/api/peer/groups/${activeCode}/status`, {
        method: 'POST',
        body: JSON.stringify({ status: 'focusing', mood }),
      });
      void loadGroupDetails(activeCode);
    } catch (err) {
      console.error(err);
    }
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // ==========================================
  // VIEW: INSIDE ACTIVE COLLABORATION ROOM
  // ==========================================
  if (activeCode && currentGroup) {
    const shareLink = `${window.location.origin}/peer?code=${activeCode}`;
    const completedTasksCount = tasks.filter(t => t.completed).length;

    return (
      <div className="space-y-6">
        {/* Top Header & Invite Banner */}
        <div className="flex flex-col gap-4 rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[hsl(var(--accent)/.2)] px-3 py-1 font-mono text-xs font-bold text-[hsl(var(--accent-foreground))]">
                Room Code: {activeCode}
              </span>
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                ● Live ({members.length} peers)
              </span>
            </div>
            <h1 className="mt-2 font-display text-3xl md:text-4xl">{currentGroup.name}</h1>
            <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
              Topic: <strong>{currentGroup.topic}</strong> · Synchronized Pomodoro ({currentGroup.targetMinutes}m)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 rounded-xl border border-[hsl(var(--ring))] bg-[hsl(var(--secondary)/.6)] px-4 py-2.5 text-xs font-semibold text-[hsl(var(--foreground))] transition hover:bg-[hsl(var(--secondary))] cursor-pointer"
            >
              {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
              {copied ? 'Link Copied!' : 'Copy Invite Link'}
            </button>
            <button
              onClick={() => setActiveCode(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[hsl(var(--border))] px-3 py-2.5 text-xs text-[hsl(var(--muted-foreground))] transition hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--destructive))] cursor-pointer"
              title="Leave Room"
            >
              <LogOut size={15} /> Leave
            </button>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left Column: Synchronized Timer + Peers Grid */}
          <div className="space-y-6">
            {/* Sync Study Timer Card */}
            <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 text-center shadow-sm">
              <div className="flex items-center justify-between text-xs font-semibold text-[hsl(var(--muted-foreground))]">
                <span className="flex items-center gap-1.5">
                  <Target size={15} className="text-[hsl(var(--ring))]" /> Synchronized Focus Clock
                </span>
                <span className="font-mono">
                  {timerRunning
                    ? '⚡ In Session'
                    : timerPaused || (currentGroup && secondsLeft < (currentGroup.targetMinutes || 25) * 60 && secondsLeft > 0)
                    ? '⏸️ Paused'
                    : '⏳ Ready'}
                </span>
              </div>

              <div className="my-6">
                <div className="font-mono text-6xl font-bold tracking-tight text-[hsl(var(--foreground))] md:text-7xl">
                  {formatTimer(secondsLeft)}
                </div>
                <p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">
                  Focus together without distractions. Timer syncs across all peer screens.
                </p>
              </div>

              {/* Timer Controls */}
              <div className="flex justify-center gap-3">
                {timerRunning ? (
                  <button
                    onClick={() => handleTimerAction('pause')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[hsl(var(--muted))] px-5 py-2.5 text-sm font-semibold text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))] transition cursor-pointer"
                  >
                    <Pause size={17} /> Pause Timer
                  </button>
                ) : (
                  <button
                    onClick={() => handleTimerAction('start')}
                    className={`inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition cursor-pointer ${
                      timerPaused || (currentGroup && secondsLeft < (currentGroup.targetMinutes || 25) * 60 && secondsLeft > 0)
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                        : 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 shadow-sm'
                    }`}
                  >
                    <Play size={17} />
                    {timerPaused || (currentGroup && secondsLeft < (currentGroup.targetMinutes || 25) * 60 && secondsLeft > 0)
                      ? 'Resume Focus Sprint'
                      : 'Start Focus Sprint'}
                  </button>
                )}
                <button
                  onClick={() => handleTimerAction('reset')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[hsl(var(--border))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] transition cursor-pointer"
                  title="Reset Timer"
                >
                  <RotateCcw size={16} />
                </button>
              </div>

              {/* Quick Nudges Bar */}
              <div className="mt-6 border-t border-[hsl(var(--border))] pt-5">
                <p className="mb-3 text-left text-[11px] font-bold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                  Send Positive Cheer to Squad:
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <button
                    onClick={() => handleSendNudge('highfive')}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-2 text-xs font-semibold hover:border-amber-500 hover:bg-amber-500/10 transition cursor-pointer"
                  >
                    🙌 High Five
                  </button>
                  <button
                    onClick={() => handleSendNudge('water')}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-2 text-xs font-semibold hover:border-blue-500 hover:bg-blue-500/10 transition cursor-pointer"
                  >
                    💧 Hydrate
                  </button>
                  <button
                    onClick={() => handleSendNudge('breathe')}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-2 text-xs font-semibold hover:border-teal-500 hover:bg-teal-500/10 transition cursor-pointer"
                  >
                    🧘 Breathe
                  </button>
                  <button
                    onClick={() => handleSendNudge('focus')}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-2 text-xs font-semibold hover:border-purple-500 hover:bg-purple-500/10 transition cursor-pointer"
                  >
                    🎯 Deep Focus
                  </button>
                </div>
              </div>
            </div>

            {/* Peers Presence List */}
            <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl">Study Squad ({members.length})</h3>
                <span className="text-xs text-[hsl(var(--muted-foreground))]">Co-working live</span>
              </div>

              {/* Set your personal status */}
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-[hsl(var(--secondary)/.4)] p-3">
                <span className="text-xs font-semibold text-[hsl(var(--foreground))]">Your status:</span>
                {['Deep Flow ⚡', 'Taking Notes 📝', 'Exam Cram 📚', 'Need a Breather 🧘'].map(status => (
                  <button
                    key={status}
                    onClick={() => handleUpdateStatus(status)}
                    className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-2.5 py-1 text-[11px] font-medium hover:border-[hsl(var(--ring))] transition cursor-pointer"
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {members.map((m, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-3.5"
                  >
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[hsl(var(--accent)/.25)] font-display text-sm font-bold text-[hsl(var(--accent-foreground))]">
                      {m.userName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold">{m.userName}</p>
                        {m.role === 'host' && (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.2 text-[9px] font-bold text-amber-600 dark:text-amber-400">
                            Host
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">{m.mood || 'Focused & Ready'}</p>
                    </div>
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" title="Online" />
                  </div>
                ))}
              </div>
            </div>

            {/* Shared Squad Task List */}
            <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl">Squad Goals</h3>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">
                    {completedTasksCount} of {tasks.length} goals completed together
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddTask} className="mt-4 flex gap-2">
                <input
                  value={newTaskInput}
                  onChange={e => setNewTaskInput(e.target.value)}
                  placeholder="Add a shared study goal for the squad…"
                  className="flex-1 rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={!newTaskInput.trim()}
                  className="rounded-xl bg-[hsl(var(--primary))] px-4 py-2.5 text-xs font-semibold text-[hsl(var(--primary-foreground))] hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
                >
                  Add
                </button>
              </form>

              <div className="mt-4 space-y-2 max-h-56 overflow-y-auto">
                {tasks.length === 0 ? (
                  <p className="text-center py-4 text-xs text-[hsl(var(--muted-foreground))]">
                    No tasks added yet. Add a focus goal for today's session!
                  </p>
                ) : (
                  tasks.map(t => (
                    <button
                      key={t.id}
                      onClick={() => handleToggleTask(t)}
                      className="flex w-full items-center gap-3 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-3 text-left transition hover:bg-[hsl(var(--muted))] cursor-pointer"
                    >
                      {t.completed ? (
                        <CheckSquare size={16} className="text-emerald-500 shrink-0" />
                      ) : (
                        <Square size={16} className="text-[hsl(var(--muted-foreground))] shrink-0" />
                      )}
                      <span className={`text-xs ${t.completed ? 'line-through opacity-50' : 'font-medium'}`}>
                        {t.title}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Live Squad Chat & Encouragement Stream */}
          <div className="flex flex-col h-[760px] rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-4">
              <div className="flex items-center gap-2">
                <MessageSquare size={18} className="text-[hsl(var(--ring))]" />
                <h3 className="font-display text-xl">Squad Stream</h3>
              </div>
              <span className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">
                {messages.length} messages
              </span>
            </div>

            {/* Message Stream */}
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
              {messages.length === 0 ? (
                <div className="py-12 text-center text-xs text-[hsl(var(--muted-foreground))]">
                  Say hi to your study buddy or send a cheer! 👋
                </div>
              ) : (
                messages.map(m => {
                  const isMe = m.userName === (currentUser.preferredName || 'Student');
                  if (m.kind === 'system') {
                    return (
                      <div key={m.id} className="rounded-xl bg-[hsl(var(--secondary)/.5)] p-2.5 text-center text-xs text-[hsl(var(--muted-foreground))]">
                        📢 {m.content}
                      </div>
                    );
                  }
                  if (m.kind === 'nudge') {
                    return (
                      <div key={m.id} className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-center text-xs font-semibold text-amber-700 dark:text-amber-300">
                        ✨ {m.content}
                      </div>
                    );
                  }
                  const isImg = m.attachmentType?.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(m.attachmentName || '');

                  return (
                    <div
                      key={m.id}
                      className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                        isMe
                          ? 'ml-auto bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-sm'
                          : 'bg-[hsl(var(--background))] border border-[hsl(var(--border))] text-[hsl(var(--foreground))]'
                      }`}
                    >
                      <p className="text-[10px] font-bold opacity-75 mb-0.5">{m.userName}</p>

                      {/* Image Attachment */}
                      {m.attachmentUrl && isImg && (
                        <div className="mt-1 mb-1.5 overflow-hidden rounded-xl border border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/5">
                          <img
                            src={m.attachmentUrl}
                            alt={m.attachmentName || 'Shared image'}
                            className="max-h-56 w-auto max-w-full rounded-xl object-contain cursor-zoom-in hover:opacity-95 transition"
                            onClick={() => setPreviewModalUrl({ url: m.attachmentUrl!, name: m.attachmentName || 'Shared image' })}
                          />
                          <div className="flex items-center justify-between p-1.5 text-[10px] opacity-80 border-t border-black/10 dark:border-white/10">
                            <span className="truncate max-w-[140px] font-mono">{m.attachmentName || 'image.png'}</span>
                            <a
                              href={m.attachmentUrl}
                              download={m.attachmentName || 'image.png'}
                              className="inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer"
                              title="Download image"
                            >
                              <Download size={11} /> Save
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Document Attachment */}
                      {m.attachmentUrl && !isImg && (
                        <div className={`mt-1 mb-1.5 flex items-center gap-2.5 rounded-xl border p-2.5 ${
                          isMe
                            ? 'border-white/20 bg-white/10'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800'
                        }`}>
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                            <FileText size={18} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold">{m.attachmentName || 'Shared Document'}</p>
                            <p className="text-[10px] opacity-75 font-mono">{formatFileSize(m.attachmentSize)}</p>
                          </div>
                          <a
                            href={m.attachmentUrl}
                            download={m.attachmentName || 'document'}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                              isMe
                                ? 'bg-white text-emerald-800 hover:bg-white/90'
                                : 'bg-emerald-600 text-white hover:bg-emerald-700'
                            }`}
                            title="Download document"
                          >
                            <Download size={12} /> Get
                          </a>
                        </div>
                      )}

                      {m.content && <p>{m.content}</p>}
                    </div>
                  );
                })
              )}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="mt-2 space-y-2 border-t border-[hsl(var(--border))] pt-4">
              {/* Attachment Preview Chip */}
              {selectedFile && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {selectedFile.type.startsWith('image/') ? (
                      <img src={selectedFile.dataUrl} className="h-8 w-8 rounded-md object-cover border border-emerald-500/30" />
                    ) : (
                      <div className="grid h-8 w-8 place-items-center rounded-md bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shrink-0">
                        <FileText size={16} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-emerald-900 dark:text-emerald-200">{selectedFile.name}</p>
                      <p className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono">{formatFileSize(selectedFile.size)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="rounded-lg p-1 text-slate-500 hover:bg-black/10 hover:text-red-500 transition cursor-pointer"
                    title="Remove attachment"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="image/*,.pdf,.doc,.docx,.txt,.csv,.ppt,.pptx"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={sendingMsg || isReadingFile}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] text-[hsl(var(--muted-foreground))] hover:text-emerald-600 hover:border-emerald-500/50 hover:bg-emerald-500/10 transition cursor-pointer"
                  title="Attach Image or Document (PDF, notes, screenshots)"
                >
                  <Paperclip size={16} />
                </button>
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder={selectedFile ? "Add a caption (optional)…" : "Message your study buddy…"}
                  className="flex-1 rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={sendingMsg || (!chatInput.trim() && !selectedFile)}
                  className="rounded-xl bg-[hsl(var(--primary))] px-4 py-2.5 text-xs font-semibold text-[hsl(var(--primary-foreground))] hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
                >
                  <Send size={15} />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Image Lightbox Modal */}
        {previewModalUrl && (
          <div
            onClick={() => setPreviewModalUrl(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <div
              onClick={e => e.stopPropagation()}
              className="relative max-h-[90vh] max-w-[90vw] overflow-hidden rounded-2xl bg-slate-900 p-2 shadow-2xl"
            >
              <div className="flex items-center justify-between px-3 py-2 text-white">
                <span className="truncate text-xs font-medium max-w-sm">{previewModalUrl.name}</span>
                <div className="flex items-center gap-2">
                  <a
                    href={previewModalUrl.url}
                    download={previewModalUrl.name}
                    className="rounded-lg bg-white/10 px-2.5 py-1.5 text-white hover:bg-white/20 transition flex items-center gap-1 text-xs"
                    title="Download Image"
                  >
                    <Download size={14} /> Download
                  </a>
                  <button
                    onClick={() => setPreviewModalUrl(null)}
                    className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20 transition cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
              <img
                src={previewModalUrl.url}
                alt={previewModalUrl.name}
                className="max-h-[80vh] w-auto max-w-full rounded-xl object-contain mx-auto"
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // VIEW: GROUP HUB (CREATE / JOIN ROOMS)
  // ==========================================
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[.2em] text-[hsl(var(--muted-foreground))]">
            Social Accountability
          </p>
          <h1 className="font-display text-4xl tracking-tight md:text-5xl">Peer Study Squads</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">
            Study together via invite links. Synchronize focus timers, cheer each other on, and break isolation without toxic comparisons.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[hsl(var(--primary))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--primary-foreground))] hover:opacity-90 transition cursor-pointer shadow-sm"
          >
            <Plus size={16} /> Create Study Squad
          </button>
        </div>
      </div>

      {/* Join Room by Code Bar */}
      <div className="rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[hsl(var(--accent)/.25)] text-[hsl(var(--accent-foreground))]">
              <Link2 size={24} />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">Join a Peer's Study Room</h3>
              <p className="text-xs text-slate-700 dark:text-slate-200 font-medium">
                Have a room code like <strong className="text-emerald-700 dark:text-emerald-300">PEER-1234</strong> from a friend? Paste it below to jump in.
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              value={joinCodeInput}
              onChange={e => setJoinCodeInput(e.target.value.toUpperCase())}
              placeholder="e.g. PEER-4821"
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs uppercase font-mono tracking-wider text-slate-900 dark:text-white font-bold focus:border-emerald-600 focus:outline-hidden"
            />
            <button
              onClick={() => handleJoinByCode()}
              disabled={isJoining || !joinCodeInput.trim()}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50 transition cursor-pointer shadow-xs"
            >
              {isJoining ? 'Joining…' : 'Join Squad'}
            </button>
          </div>
        </div>
      </div>

      {/* Active Squads List */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl">Active Study Squads</h2>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{groups.length} available</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm font-semibold text-slate-700 dark:text-slate-300">
            Loading study rooms…
          </div>
        ) : groups.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[hsl(var(--border))] p-10 text-center text-slate-700 dark:text-slate-300">
            <Users className="mx-auto mb-3 opacity-60 text-slate-600 dark:text-slate-400" size={36} />
            <h3 className="font-display text-xl text-slate-900 dark:text-white font-bold">No active squads right now</h3>
            <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">Create the first study room and invite your friends to start co-studying!</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[hsl(var(--primary))] px-4 py-2 text-xs font-semibold text-[hsl(var(--primary-foreground))]"
            >
              <Plus size={14} /> Create Room
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {groups.map(g => (
              <div
                key={g.id}
                className="flex flex-col justify-between rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm transition hover:border-[hsl(var(--ring))] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--ring))]">
                      {g.code}
                    </span>
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {g.memberCount || 1} peer(s)
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl">{g.name}</h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 font-medium">{g.topic}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[hsl(var(--border))] pt-4">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    ⏱️ {g.targetMinutes}m Sprint
                  </span>
                  <button
                    onClick={() => handleJoinByCode(g.code)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[hsl(var(--secondary))] px-3.5 py-2 text-xs font-semibold text-[hsl(var(--foreground))] transition hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--accent-foreground))] cursor-pointer"
                  >
                    Enter Squad <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Psychology Behind Peer Co-Studying */}
      <div className="rounded-3xl border border-white/70 dark:border-white/10 ring-1 ring-black/5 dark:ring-white/5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl p-6 md:p-8 shadow-md shadow-emerald-950/3 dark:shadow-black/30">
        <div className="flex items-center gap-2.5">
          <Sparkles size={20} className="text-emerald-600 dark:text-emerald-400" />
          <h3 className="font-display text-xl text-slate-900 dark:text-white font-bold">The Science of "Body Doubling"</h3>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200 font-medium">
          In cognitive psychology, <strong className="font-bold text-slate-900 dark:text-white">Body Doubling</strong> refers to working on tasks in the presence of another focused human. Studies show that having a study peer activates mirror neurons and reduces the perceived emotional friction of initiating hard tasks, cutting procrastination by over 60%.
        </p>
      </div>

      {/* Create Squad Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl">Create Study Squad</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              >
                ✕
              </button>
            </div>
            <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
              Start a shared study space and invite your classmates via link.
            </p>

            <form onSubmit={handleCreateGroup} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold">Squad Name</label>
                <input
                  required
                  value={newGroupName}
                  onChange={e => setNewGroupName(e.target.value)}
                  placeholder="e.g. Calculus Final Sprint"
                  className="mt-1.5 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Focus Topic / Subject</label>
                <input
                  value={newGroupTopic}
                  onChange={e => setNewGroupTopic(e.target.value)}
                  placeholder="e.g. Chapter 4 Integrals & Practice Sets"
                  className="mt-1.5 w-full rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Focus Block Duration</label>
                <div className="mt-1.5 flex gap-2">
                  {[15, 25, 45, 60].map(mins => (
                    <button
                      type="button"
                      key={mins}
                      onClick={() => setNewGroupMinutes(mins)}
                      className={`flex-1 rounded-xl border py-2 text-xs font-semibold transition cursor-pointer ${
                        newGroupMinutes === mins
                          ? 'border-[hsl(var(--ring))] bg-[hsl(var(--secondary))]'
                          : 'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-[hsl(var(--border))] px-4 py-2.5 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newGroupName.trim()}
                  className="rounded-xl bg-[hsl(var(--primary))] px-5 py-2.5 text-xs font-semibold text-[hsl(var(--primary-foreground))] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  Launch Room & Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function PeerPage() {
  const { request, refresh, user } = useData();
  return (
    <AppShell>
      <PeerCollaboration request={request} refresh={refresh} currentUser={user} />
    </AppShell>
  );
}
