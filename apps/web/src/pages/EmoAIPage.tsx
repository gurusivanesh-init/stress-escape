import { useEffect, useState } from 'react';
import { ArrowRight, Brain, ChevronDown, ChevronUp, ShieldCheck, Trash2 } from 'lucide-react';
import { useLocation } from 'wouter';
import { AppShell } from '@/components/layout/AppShell';
import { Sprouty } from '@/components/sprouty';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeading } from '@/components/ui/PageHeading';
import { useData } from '@/context/DataContext';

interface EmoAIMsg {
  role: 'user' | 'assistant';
  content: string;
  emotion?: string;
  strategy?: string;
  explanation?: string;
  suggestedAction?: {
    label: string;
    actionType: string;
    link: string;
  };
}

function HumanizedMessageContent({ content, role }: { content: string; role: 'user' | 'assistant' }) {
  const [expanded, setExpanded] = useState(false);

  if (role === 'user') {
    return <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>;
  }

  let paragraphs = content
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length <= 1 && content.length > 180) {
    const rawSentences = content.match(/[^.!?]+[.!?]+(\s+|$)/g) || [content];
    const chunks: string[] = [];
    let cur = '';
    for (const sent of rawSentences) {
      if ((cur + sent).length > 140 && cur.length > 0) {
        chunks.push(cur.trim());
        cur = sent;
      } else {
        cur += sent;
      }
    }
    if (cur.trim()) chunks.push(cur.trim());
    if (chunks.length > 1) paragraphs = chunks;
  }

  const isTooLong = paragraphs.length > 2;
  const visibleParagraphs = isTooLong && !expanded ? [paragraphs[0], paragraphs[paragraphs.length - 1]] : paragraphs;

  return (
    <div className="space-y-2.5">
      {visibleParagraphs.map((para, idx) => {
        const isInteractivePractice =
          /(inhale|exhale|box breath|4 seconds|4s|physiological sigh|grounding exercise)/i.test(para) && para.length < 320;

        if (isInteractivePractice) {
          return (
            <div
              key={idx}
              className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs leading-relaxed text-emerald-950 dark:text-emerald-200 shadow-2xs"
            >
              <div className="flex items-center gap-1.5 font-mono-app text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
                <span>🌱 Sprouty's Practice</span>
              </div>
              <p className="leading-relaxed font-medium">{para}</p>
            </div>
          );
        }

        return (
          <p key={idx} className="text-sm leading-relaxed text-[hsl(var(--foreground))]">
            {para}
          </p>
        );
      })}

      {isTooLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer pt-0.5"
        >
          {expanded ? '▲ Collapse to short summary' : `▼ Read more details (${paragraphs.length - 2} more thoughts)`}
        </button>
      )}
    </div>
  );
}

export function EmoAIPage() {
  const { request, user } = useData();
  const [, setLocation] = useLocation();
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<EmoAIMsg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [openXai, setOpenXai] = useState<Record<number, boolean>>({});

  const starters = [
    "I'm feeling really lonely and disconnected today",
    "I'm overwhelmed by family expectations and feel like a disappointment",
    "I had a falling out with someone I care about and can't stop thinking about it",
    'I feel empty and unmotivated in life right now',
    'Why does emotional pain and heartbreak hurt so physically?',
    "I'm feeling anxious and just need someone safe to talk to",
  ];

  useEffect(() => {
    void (async () => {
      const data = await request<any>('/api/conversations');
      setConversationId(data.id);
      const normalized = (data.messages || []).map((m: { role: string; content: string }) => ({
        ...m,
        role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
      }));
      setMessages(normalized);
    })();
  }, []);

  const send = async (customText?: string) => {
    const text = (customText || input).trim();
    if (!text || sending) return;
    if (!customText) setInput('');
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setSending(true);
    try {
      const result = await request<any>('/api/conversations/messages', {
        method: 'POST',
        body: JSON.stringify({ conversationId, content: text }),
      });
      setConversationId(result.id);
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          content: result.content,
          emotion: result.emotion,
          strategy: result.strategy,
          explanation: result.explanation,
          suggestedAction: result.suggestedAction,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const toggleXai = (idx: number) => {
    setOpenXai((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <AppShell>
      <PageHeading
        eyebrow="Sprouty · Cognitive & Emotional AI"
        title="Sprouty AI Confidant"
        description="Your psychologically profound, emotionally attuned companion. Share your feelings, life experiences, personal thoughts, or curiosities—grounded in scientifically proven cognitive neuroscience and Explainable AI."
      />
      <Card className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">🌱 Sprouty Companion Chat</span>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
              Bite-sized & Human
            </span>
          </div>
          {messages.length > 0 && (
            <button
              onClick={async () => {
                await request('/api/conversations', { method: 'DELETE' });
                setMessages([]);
              }}
              className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] transition cursor-pointer flex items-center gap-1"
              title="Clear conversation and start fresh"
            >
              <Trash2 size={12} /> Clear Chat
            </button>
          )}
        </div>
        <div className="min-h-[460px] max-h-[580px] space-y-4 overflow-y-auto pr-1">
          {messages.length === 0 && (
            <div className="space-y-4 rounded-2xl bg-[hsl(var(--secondary)/.35)] p-6">
              <div className="flex items-center gap-4">
                <div className="shrink-0">
                  <Sprouty size="md" mood={sending ? 'focused' : 'happy'} interactive={true} />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold">Hey {user.preferredName || 'there'}, I'm Sprouty! 🌱</h3>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">
                    Your Empathetic AI Confidant · Grounded in Cognitive Neuroscience
                  </p>
                </div>
              </div>
              <p className="text-sm leading-6 text-[hsl(var(--foreground))]">
                You can talk to me about anything—your personal feelings, loneliness, relationships, family pressure,
                existential questions, daily life, or study hurdles. Tap a prompt below or tell me what's on your heart:
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {starters.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => void send(s)}
                    className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-left transition hover:border-[hsl(var(--ring))] hover:bg-[hsl(var(--secondary))] cursor-pointer"
                  >
                    💬 {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, i) => (
            <div key={i} className={`flex items-start gap-2.5 ${message.role === 'assistant' ? '' : 'justify-end'}`}>
              {message.role === 'assistant' && (
                <div className="shrink-0 mt-1">
                  <Sprouty
                    size="xs"
                    mood={
                      message.emotion === 'stress' || message.emotion === 'anxiety'
                        ? 'zen'
                        : message.emotion === 'joy' || message.emotion === 'gratitude'
                        ? 'cheering'
                        : 'happy'
                    }
                    interactive={false}
                  />
                </div>
              )}
              <div
                className={`space-y-2.5 max-w-[85%] rounded-2xl p-4 text-sm leading-6 ${
                  message.role === 'assistant'
                    ? 'bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] border border-[hsl(var(--border))]'
                    : 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-sm'
                }`}
              >
                {message.role === 'assistant' && message.emotion && (
                  <div className="flex flex-wrap items-center gap-1.5 pb-1">
                    <span className="rounded-full bg-[hsl(var(--accent)/.2)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[hsl(var(--accent-foreground))]">
                      🎯 Emotion: {message.emotion}
                    </span>
                    {message.strategy && (
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                        💡 {message.strategy}
                      </span>
                    )}
                  </div>
                )}

                <HumanizedMessageContent content={message.content} role={message.role} />

                {message.role === 'assistant' && message.explanation && (
                  <div className="mt-2 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-3 text-xs shadow-xs">
                    <button
                      onClick={() => toggleXai(i)}
                      className="flex w-full items-center justify-between font-semibold text-[hsl(var(--ring))] cursor-pointer hover:opacity-80 transition"
                    >
                      <span className="flex items-center gap-1.5">
                        <Brain size={14} className="text-[hsl(var(--accent))]" /> Explainable AI (XAI): Cognitive Science & Evidence
                      </span>
                      {openXai[i] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    {openXai[i] && (
                      <div className="mt-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))] border-t border-[hsl(var(--border))] pt-2 space-y-1">
                        <p>
                          🔬 <strong>Cognitive & Neurological Mechanism:</strong> {message.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {message.role === 'assistant' && message.suggestedAction && (
                  <div className="pt-1">
                    <button
                      onClick={() => setLocation(message.suggestedAction!.link)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[hsl(var(--primary))] px-3.5 py-1.5 text-xs font-semibold text-[hsl(var(--primary-foreground))] hover:opacity-90 transition cursor-pointer shadow-sm"
                    >
                      {message.suggestedAction.label} <ArrowRight size={13} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2.5">
              <div className="shrink-0">
                <Sprouty size="xs" mood="focused" interactive={false} />
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl bg-[hsl(var(--muted))] px-4 py-3 text-xs text-[hsl(var(--muted-foreground))]">
                <span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" />
                Sprouty is formulating an emotionally attuned response…
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void send();
            }}
            placeholder="Share your feelings, personal thoughts, what's happening, or ask anything…"
            className="min-w-0 flex-1 rounded-xl border border-[hsl(var(--input))] bg-[hsl(var(--background))] px-4 py-3 text-sm"
          />
          <Button onClick={() => void send()} disabled={sending || !input.trim()} className="cursor-pointer">
            {sending ? '…' : 'Send'}
          </Button>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-[hsl(var(--muted-foreground))]">
          <span className="flex items-center gap-2">
            <ShieldCheck size={14} /> Explainable AI (XAI) active · Privacy-first.
          </span>
          <Button
            variant="outline"
            onClick={async () => {
              await request('/api/conversations', { method: 'DELETE' });
              setConversationId(null);
              setMessages([]);
            }}
          >
            Clear chat
          </Button>
        </div>
      </Card>
    </AppShell>
  );
}
