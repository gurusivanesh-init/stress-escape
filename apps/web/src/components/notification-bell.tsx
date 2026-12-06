import React, { useState, useEffect, useRef } from 'react';
import { Bell, Sparkles, MessageSquare, Users, Check, ExternalLink, X, Heart, Droplets, Wind, Target } from 'lucide-react';
import { useLocation } from 'wouter';

export interface SquadNotification {
  id: number;
  groupId: number;
  groupCode: string;
  groupName: string;
  userName: string;
  content: string;
  kind: 'chat' | 'nudge' | 'system';
  createdAt: string;
}

interface NotificationBellProps {
  request: <T>(path: string, init?: RequestInit) => Promise<T>;
}

export function NotificationBell({ request }: NotificationBellProps) {
  const [, setLocation] = useLocation();
  const [notifications, setNotifications] = useState<SquadNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const data = await request<{ notifications: SquadNotification[] }>('/api/notifications');
      if (Array.isArray(data.notifications)) {
        setNotifications(data.notifications);

        const lastRead = localStorage.getItem('stress_escape_last_read_notif') || '1970-01-01T00:00:00.000Z';
        const unread = data.notifications.filter(
          n => new Date(n.createdAt).getTime() > new Date(lastRead).getTime()
        ).length;
        setUnreadCount(unread);
      }
    } catch {
      // Ignore network polling hiccups
    }
  };

  useEffect(() => {
    void fetchNotifications();
    const interval = setInterval(() => {
      void fetchNotifications();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (!isOpen) {
      // Mark as read when opened
      localStorage.setItem('stress_escape_last_read_notif', new Date().toISOString());
      setUnreadCount(0);
    }
    setIsOpen(prev => !prev);
  };

  const handleNotificationClick = (notif: SquadNotification) => {
    setIsOpen(false);
    if (notif.groupCode) {
      setLocation(`/peer?code=${notif.groupCode}`);
    }
  };

  const handleMarkAllRead = () => {
    localStorage.setItem('stress_escape_last_read_notif', new Date().toISOString());
    setUnreadCount(0);
  };

  const formatRelativeTime = (dateStr: string) => {
    const diffSeconds = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000));
    if (diffSeconds < 60) return 'Just now';
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    return `${Math.floor(diffSeconds / 86400)}d ago`;
  };

  const getNotificationIcon = (notif: SquadNotification) => {
    if (notif.kind === 'nudge') {
      if (notif.content.includes('Hydration') || notif.content.includes('water')) {
        return <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-500/15 text-blue-500"><Droplets size={16} /></span>;
      }
      if (notif.content.includes('breath') || notif.content.includes('Pause')) {
        return <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-500/15 text-teal-500"><Wind size={16} /></span>;
      }
      if (notif.content.includes('focus') || notif.content.includes('session')) {
        return <span className="grid h-8 w-8 place-items-center rounded-xl bg-purple-500/15 text-purple-500"><Target size={16} /></span>;
      }
      return <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-500/15 text-amber-500"><Sparkles size={16} /></span>;
    }
    if (notif.kind === 'system') {
      return <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500/15 text-emerald-500"><Users size={16} /></span>;
    }
    return <span className="grid h-8 w-8 place-items-center rounded-xl bg-[hsl(var(--accent)/.2)] text-[hsl(var(--accent))]"><MessageSquare size={16} /></span>;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={handleToggle}
        className="relative rounded-xl p-2.5 text-[hsl(var(--muted-foreground))] transition hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] cursor-pointer"
        title="Squad Notifications"
        aria-label="Squad Stream Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-[hsl(var(--background))] animate-in zoom-in-50">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-3 px-1">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-[hsl(var(--ring))]" />
              <h4 className="font-display text-base font-semibold text-[hsl(var(--foreground))]">
                Squad Stream
              </h4>
              {unreadCount > 0 && (
                <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {notifications.length > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-[11px] font-medium text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] cursor-pointer"
                  title="Mark all as read"
                >
                  Mark read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1 text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="mt-2 max-h-[380px] overflow-y-auto space-y-2 py-1 pr-1">
            {notifications.length === 0 ? (
              <div className="py-10 text-center space-y-2 text-[hsl(var(--muted-foreground))]">
                <Users className="mx-auto text-[hsl(var(--muted-foreground)/.5)]" size={32} />
                <p className="text-xs font-medium">No squad notifications yet</p>
                <p className="text-[11px] opacity-75 max-w-[220px] mx-auto">
                  When peers cheer you on, send hydration nudges, or message in your squad, alerts appear here!
                </p>
              </div>
            ) : (
              notifications.map(notif => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className="flex items-start gap-3 rounded-2xl p-2.5 transition hover:bg-[hsl(var(--muted))] cursor-pointer group"
                >
                  {getNotificationIcon(notif)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-xs font-bold text-[hsl(var(--foreground))]">
                        {notif.userName}
                      </span>
                      <span className="text-[10px] text-[hsl(var(--muted-foreground))] shrink-0">
                        {formatRelativeTime(notif.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[hsl(var(--foreground)/.85)] line-clamp-2 leading-relaxed">
                      {notif.content}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="rounded-md bg-[hsl(var(--secondary))] px-1.5 py-0.5 font-mono text-[9px] font-medium text-[hsl(var(--muted-foreground))]">
                        {notif.groupCode}
                      </span>
                      <span className="text-[10px] text-[hsl(var(--accent))] opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-0.5">
                        Open squad <ExternalLink size={10} />
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-[hsl(var(--border))] pt-2.5 mt-2 text-center">
            <button
              onClick={() => {
                setIsOpen(false);
                setLocation('/peer');
              }}
              className="text-xs font-semibold text-[hsl(var(--accent))] hover:underline cursor-pointer"
            >
              Go to Peer Collab Hub →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
