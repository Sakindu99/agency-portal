import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { BRAND } from '../../config/brand';
import ChatMessage from './ChatMessage';

const GUEST_STORAGE_KEY = 'agency-portal-guest-chat';

const STARTER_PROMPTS = [
  'I want a website for my barber shop',
  'How do we build a Food City online store?',
  'What tech stacks can you build with?',
  'What pages & timeline do I need?',
];

function inferProjectType(messages) {
  const combined = messages.map((m) => m.content).join(' ').toLowerCase();
  if (/food\s*city|supermarket|grocery|e-?commerce|online\s*store|shop|cart|product/.test(combined)) {
    return 'E-Commerce Store';
  }
  if (/portal|dashboard|admin\s*panel|saas/.test(combined)) {
    return 'Client Portal / Dashboard';
  }
  if (/booking|appointment|barber|salon|clinic|restaurant|web\s*app/.test(combined)) {
    return 'Custom Web Application';
  }
  if (/redesign|revamp|ui\/?ux/.test(combined)) {
    return 'UI/UX Redesign';
  }
  return 'Full-Stack Website';
}

export default function ChatWidget() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef(null);

  // Hide inside Team Admin workspace so admin tables remain uncluttered
  const isHiddenRoute = location.pathname.startsWith('/admin');

  // Load persisted history (MongoDB for logged-in clients, sessionStorage for public visitors)
  useEffect(() => {
    if (isHiddenRoute) return undefined;
    let active = true;

    if (isAuthenticated) {
      setLoadingHistory(true);
      api
        .get('/chat/history')
        .then((res) => {
          if (active) {
            setMessages(res.data?.data || []);
          }
        })
        .catch(() => {
          if (active) setMessages([]);
        })
        .finally(() => {
          if (active) setLoadingHistory(false);
        });
    } else {
      try {
        const saved = sessionStorage.getItem(GUEST_STORAGE_KEY);
        setMessages(saved ? JSON.parse(saved) : []);
      } catch {
        setMessages([]);
      }
    }

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id, isHiddenRoute]);

  // Save guest messages in sessionStorage
  useEffect(() => {
    if (!isAuthenticated && !isHiddenRoute) {
      try {
        sessionStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
      } catch {
        // Ignore storage errors
      }
    }
  }, [messages, isAuthenticated, isHiddenRoute]);

  // Auto-scroll to newest message
  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, open]);

  if (isHiddenRoute) return null;

  const sendMessage = async (textToSend) => {
    const trimmed = String(textToSend ?? input).trim();
    if (!trimmed || sending) return;

    setError('');
    setInput('');

    const userMsg = {
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const historySnapshot = messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await api.post('/chat/message', {
        message: trimmed,
        history: isAuthenticated ? undefined : historySnapshot,
      });

      const assistantMsg = res.data?.data || {
        role: 'assistant',
        content: 'Tell me more about the website you want to build!',
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not reach the Website AI right now. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleClearChat = async () => {
    setError('');
    setMessages([]);
    if (isAuthenticated) {
      try {
        await api.delete('/chat/history');
      } catch {
        // Ignore clear errors
      }
    } else {
      try {
        sessionStorage.removeItem(GUEST_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  };

  const handleSendPlanToStudio = () => {
    const userIdeas = messages
      .filter((m) => m.role === 'user')
      .map((m) => `- ${m.content}`)
      .join('\n');

    const lastAssistant = [...messages]
      .reverse()
      .find((m) => m.role === 'assistant' && !m.blockedOffTopic);

    const summary = [
      'Website Idea Discussed with AI Planner:',
      userIdeas,
      lastAssistant ? `\nSuggested Direction:\n${lastAssistant.content.slice(0, 900)}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setOpen(false);
    navigate('/contact', {
      state: {
        prefill: {
          name: user?.fullName || '',
          email: user?.email || '',
          projectType: inferProjectType(messages),
          message: summary.slice(0, 2800),
          fromChat: true,
        },
      },
    });
  };

  const hasValidPlanExchange = messages.some(
    (m) => m.role === 'assistant' && !m.blockedOffTopic
  );

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Chat Drawer */}
      {open && (
        <div className="mb-3 flex h-[540px] max-h-[80vh] w-[calc(100vw-2.5rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/15 dark:bg-surface-darkCard">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-gradient-to-r from-brand-600 to-indigo-600 px-4 py-3.5 text-white dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight">{BRAND.name} Website AI</h2>
                <p className="text-[11px] text-indigo-100">
                  Website ideas, features &amp; tech stacks only
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="Start new chat"
                  className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close website planner chat"
                className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div ref={scrollRef} className="flex-1 space-y-3.5 overflow-y-auto p-4">
            {loadingHistory ? (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                Loading your website chat...
              </div>
            ) : messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-brand-500/20 bg-brand-500/10 p-4 text-xs text-slate-700 dark:text-slate-200">
                  <div className="flex items-center gap-1.5 font-semibold text-brand-700 dark:text-brand-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Plan Your Website With Us
                  </div>
                  <p className="mt-1.5 leading-relaxed">
                    Tell me about your business—like a <strong>barber shop</strong>,{' '}
                    <strong>food city</strong>, <strong>restaurant</strong>, or{' '}
                    <strong>online store</strong>—and I&apos;ll suggest the best pages, features,
                    and tech stacks.
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Try asking:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-brand-500/40 hover:bg-brand-500/10 hover:text-brand-700 dark:border-white/10 dark:bg-surface-darkElevated dark:text-slate-300 dark:hover:text-brand-300"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => <ChatMessage key={msg._id || idx} message={msg} />)
            )}

            {sending && (
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500/15 text-brand-600 dark:text-brand-400">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="rounded-2xl rounded-tl-sm border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500 dark:border-white/10 dark:bg-surface-darkElevated dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    Thinking about your website plan
                    <span className="animate-pulse">...</span>
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
                {error}
              </div>
            )}
          </div>

          {/* 1-Click Send Plan to Studio CTA */}
          {hasValidPlanExchange && (
            <div className="border-t border-slate-200/80 bg-slate-50/90 px-3.5 py-2 dark:border-white/10 dark:bg-surface-dark/60">
              <button
                type="button"
                onClick={handleSendPlanToStudio}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-brand-500/30 bg-brand-500/10 px-3 py-2 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-500/20 dark:text-brand-300"
              >
                Send This Plan to Studio Team
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 p-3 dark:border-white/10"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your website idea or tech stack..."
              maxLength={1500}
              disabled={sending}
              className="input-field flex-1 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition-all hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Website AI Chatbot' : 'Open Website AI Chatbot'}
        className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-brand-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/30 transition-all hover:scale-[1.03] hover:from-brand-500 hover:to-indigo-500 active:scale-[0.98]"
      >
        {open ? (
          <>
            <X className="h-5 w-5" />
            <span className="hidden sm:inline">Close Chat</span>
          </>
        ) : (
          <>
            <span className="relative flex h-5 w-5 items-center justify-center">
              <MessageSquare className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-brand-600" />
            </span>
            <span>Website AI</span>
          </>
        )}
      </button>
    </div>
  );
}
