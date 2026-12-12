import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  ExternalLink,
  KeyRound,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { AgnesMascot, type AgnesState } from '../agnes';
import { useTheme } from '../../hooks/useTheme';
import type { AgnesContextualTopic } from './AgnesContextualGuide';

export interface TourStop {
  id: string;
  stepLabel: string;
  title: string;
  sectionId: string;
  mood: AgnesState;
  explanation: string;
  keyTakeaway: string;
}

export const AGNES_TOUR_STOPS: TourStop[] = [
  {
    id: 'intro',
    stepLabel: '01 / 06',
    title: 'Dot-Matrix Feature Universe',
    sectionId: 'hero',
    mood: 'greeting',
    explanation:
      'Brithak Bandhu unifies Workforce Management, Attendance, Wages & Payments, Operations, and Intelligence under one connected ledger.',
    keyTakeaway: 'Hover any feature group in the hero to morph the particle constellation and jump directly to its live simulation.',
  },
  {
    id: 'ecosystem',
    stepLabel: '02 / 06',
    title: 'Connected 3-Planet Ecosystem',
    sectionId: 'ecosystem',
    mood: 'idle',
    explanation:
      'Builders, Contractors, and Workers orbit a shared Verification Ledger Core — connecting shifts, cash handovers, and receipts without leaking private data.',
    keyTakeaway: 'Hover or click each orbiting pixel-art planet to inspect how verified signals flow across sites.',
  },
  {
    id: 'roles',
    stepLabel: '03 / 06',
    title: 'Purpose-Built Role Workspaces',
    sectionId: 'roles',
    mood: 'listening',
    explanation:
      'Builders and Contractors work in a high-contrast dark console, while Workers and Labourers receive a sunlit daylight portal built for outdoor readability.',
    keyTakeaway: 'Toggle the Daylight Preview mode inside the Worker & Labourer role explorer.',
  },
  {
    id: 'attendance',
    stepLabel: '04 / 06',
    title: 'Shift-Bound Attendance OTP Lock',
    sectionId: 'capabilities',
    mood: 'thinking',
    explanation:
      'Once a worker verifies a shift with a single-use 6-digit SMS Attendance OTP, the shift and agreed daily wage lock against silent retroactive edits.',
    keyTakeaway: 'Run the Attendance Journey sandbox to watch simulated geofencing, 6-digit OTP verification, and shift locking.',
  },
  {
    id: 'cash',
    stepLabel: '05 / 06',
    title: '6-Digit Cash Handover + 2-Hour Window',
    sectionId: 'cash-experience',
    mood: 'warning',
    explanation:
      'Workers generate a 6-digit code in person during cash handover. Verifying the code confirms handover only — the payer must explicitly click Confirm, starting a 2-hour reversal window before permanent lock.',
    keyTakeaway: 'Try both reversing within 2 hours and fast-forwarding +2 hours in Simulation C.',
  },
  {
    id: 'agnes-live',
    stepLabel: '06 / 06',
    title: 'Meet Live Agnes AI Inside Your Workspace',
    sectionId: 'meet-agnes',
    mood: 'success',
    explanation:
      'Once you sign in with Google or Phone OTP, Agnes connects to our server-side Gemini backend scoped strictly to your authorized role records — providing neutral guidance and discrepancy scans.',
    keyTakeaway: 'Agnes never fabricates approvals or overrides human decisions — every scan logs to an append-only audit trail.',
  },
];

interface TopicGuide {
  id: string;
  label: string;
  summary: string;
  sectionId: string;
  mood: AgnesState;
}

const CONTEXT_TOPICS: TopicGuide[] = [
  {
    id: 'cash',
    label: 'How does the 2-hour cash window work?',
    summary:
      'After the Builder or Contractor enters the worker’s in-person 6-digit code, the status moves to CODE_VERIFIED (not yet confirmed). Only when the payer clicks Confirm Cash Payment does the 2-hour reversal window start. After 2 hours, the payment locks permanently.',
    sectionId: 'cash-experience',
    mood: 'warning',
  },
  {
    id: 'attendance',
    label: 'Why do verified shifts lock?',
    summary:
      'Shift-bound 6-digit Attendance OTPs bind worker, project, and date together. Locking verified shifts protects both honest workers from wage cuts and accountable contractors from fabricated claims.',
    sectionId: 'capabilities',
    mood: 'thinking',
  },
  {
    id: 'privacy',
    label: 'How is worker KYC & contact data protected?',
    summary:
      'Firestore security rules store only masked last-4 digits for KYC verification and isolate email, phone, and payout details inside owner-scoped private vaults.',
    sectionId: 'impact',
    mood: 'success',
  },
  {
    id: 'ai',
    label: 'How do I chat with live Agnes AI?',
    summary:
      'Live streaming Agnes AI runs behind authenticated server endpoints so Agnes can inspect only your real, authorized project records with zero cross-user leakage. Sign in with Google or Phone OTP to open the live Agnes drawer.',
    sectionId: 'meet-agnes',
    mood: 'greeting',
  },
];

interface HomeAgnesGuideDrawerProps {
  open: boolean;
  initialTopic?: string | null;
  contextualTopic?: AgnesContextualTopic | null;
  agnesConfigured?: boolean;
  onClose: () => void;
  onJumpToSection: (sectionId: string) => void;
  onSignInGoogle: () => void;
  onSignInPhone: () => void;
  onMoodChange?: (mood: AgnesState) => void;
}

export function HomeAgnesGuideDrawer({
  open,
  initialTopic,
  contextualTopic = null,
  onClose,
  onJumpToSection,
  onSignInGoogle,
  onSignInPhone,
  onMoodChange,
}: HomeAgnesGuideDrawerProps) {
  const { theme } = useTheme();
  const [mode, setMode] = useState<'tour' | 'topics'>('tour');
  const [stopIdx, setStopIdx] = useState<number>(0);
  const [selectedTopicId, setSelectedTopicId] = useState<string>('cash');
  const [activeFollowUpIdx, setActiveFollowUpIdx] = useState<number>(0);

  useEffect(() => {
    if (!open) return;
    setActiveFollowUpIdx(0);
    const targetStopKey = contextualTopic?.drawerStopId ?? initialTopic;
    if (targetStopKey) {
      const matchedStop = AGNES_TOUR_STOPS.findIndex(
        (s) => s.id === targetStopKey || s.sectionId === targetStopKey,
      );
      if (matchedStop >= 0) {
        setMode('tour');
        setStopIdx(matchedStop);
      }
    }
  }, [open, initialTopic, contextualTopic]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const currentStop = AGNES_TOUR_STOPS[stopIdx] ?? AGNES_TOUR_STOPS[0];
  const currentTopic = CONTEXT_TOPICS.find((t) => t.id === selectedTopicId) ?? CONTEXT_TOPICS[0];

  const activeMood: AgnesState = mode === 'tour' ? currentStop.mood : currentTopic.mood;

  useEffect(() => {
    if (open) {
      onMoodChange?.(activeMood);
    }
  }, [open, activeMood, onMoodChange]);

  if (!open || typeof document === 'undefined') return null;

  const handleNavigateStop = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(AGNES_TOUR_STOPS.length - 1, nextIdx));
    setStopIdx(clamped);
    onJumpToSection(AGNES_TOUR_STOPS[clamped].sectionId);
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] flex justify-end" role="dialog" aria-modal="true" aria-label="Agnes Guided Platform Experience">
      <div
        className="fixed inset-0 bg-indigo-950/35 dark:bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-[430px] h-full bg-[#FAF9FF] dark:bg-[#0B0C13] border-l border-indigo-200/80 dark:border-white/[0.12] text-slate-900 dark:text-zinc-100 flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-indigo-100 dark:border-white/[0.08] bg-gradient-to-r from-cyan-50/90 via-indigo-50/85 to-fuchsia-50/75 dark:bg-none dark:bg-[#0F101A] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <AgnesMascot state={activeMood} size="sm" theme={theme} />
            <div className="min-w-0">
              <div className="font-display text-base font-bold text-slate-950 dark:text-white truncate">
                Agnes · Guided Experience
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-indigo-700 dark:text-zinc-400">
                Interactive Tour &amp; Platform Guide
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Agnes Guided Experience"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-950 hover:bg-indigo-100/70 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-5 pt-4 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-indigo-50/80 border border-indigo-200/80 dark:bg-[#07080D] dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => setMode('tour')}
              className={`py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'tour'
                  ? 'bb-vibrant-cta text-white'
                  : 'text-slate-600 hover:text-indigo-950 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>6-Stop Guided Tour</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('topics')}
              className={`py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'topics'
                  ? 'bb-vibrant-cta text-white'
                  : 'text-slate-600 hover:text-indigo-950 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Quick Answers</span>
            </button>
          </div>
        </div>

        {/* Independent Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {contextualTopic && (
            <div className="rounded-2xl border border-violet-300/80 bg-gradient-to-br from-cyan-50/75 via-indigo-50/75 to-fuchsia-50/75 dark:bg-none dark:border-red-500/30 dark:bg-red-600/[0.08] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-indigo-700 dark:text-red-300 font-semibold">
                <span>Contextual Follow-Up · {contextualTopic.label}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-800 dark:text-zinc-200 leading-relaxed">
                {contextualTopic.message}
              </p>
              {contextualTopic.followUps.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {contextualTopic.followUps.map((fu, idx) => (
                      <button
                        key={fu.question}
                        type="button"
                        onClick={() => setActiveFollowUpIdx(idx)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border text-left transition-all cursor-pointer ${
                          activeFollowUpIdx === idx
                            ? 'bb-vibrant-cta border-transparent text-white'
                            : 'bg-white/95 border-indigo-200 text-slate-700 hover:border-indigo-400 dark:bg-[#08090F] dark:border-white/10 dark:text-zinc-300 dark:hover:border-white/25'
                        }`}
                      >
                        {fu.question}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-xl bg-white/95 border border-indigo-100 dark:bg-[#08090F] dark:border-white/[0.08] p-3 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                    {contextualTopic.followUps[activeFollowUpIdx]?.answer}
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === 'tour' ? (
            <div className="space-y-4">
              {/* Progress Rail */}
              <div className="grid grid-cols-6 gap-1.5">
                {AGNES_TOUR_STOPS.map((stop, idx) => (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => handleNavigateStop(idx)}
                    aria-label={`Jump to tour stop ${idx + 1}: ${stop.title}`}
                    className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                      idx === stopIdx
                        ? 'bg-gradient-to-r from-cyan-500 via-indigo-600 to-pink-500 dark:bg-none dark:bg-red-500'
                        : idx < stopIdx
                          ? 'bg-emerald-500/80 dark:bg-emerald-500/70'
                          : 'bg-indigo-200/80 dark:bg-white/15'
                    }`}
                  />
                ))}
              </div>

              <div className="rounded-2xl border border-indigo-200/80 dark:border-white/[0.1] bg-white/95 dark:bg-[#08090F] p-5 space-y-4 shadow-xs dark:shadow-none">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-indigo-600 dark:text-red-400 font-semibold">
                    TOUR STOP {currentStop.stepLabel}
                  </span>
                  <span className="text-slate-500 dark:text-zinc-500 uppercase">#{currentStop.sectionId}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  {currentStop.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {currentStop.explanation}
                </p>
                <div className="rounded-xl bg-gradient-to-r from-cyan-50/75 via-indigo-50/65 to-violet-50/75 border border-indigo-200/70 dark:bg-none dark:bg-white/[0.03] dark:border-white/[0.08] p-3.5 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                  <span className="font-semibold text-indigo-950 dark:text-white">Try this: </span>
                  {currentStop.keyTakeaway}
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToSection(currentStop.sectionId)}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-xs font-semibold text-indigo-900 dark:bg-white/[0.06] dark:hover:bg-white/[0.11] dark:border-white/15 dark:text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Scroll to This Section</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleNavigateStop(stopIdx - 1)}
                  disabled={stopIdx === 0}
                  className="px-3.5 py-2 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 dark:border-white/15 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] disabled:opacity-40 text-xs font-semibold text-indigo-900 dark:text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateStop(stopIdx + 1)}
                  disabled={stopIdx === AGNES_TOUR_STOPS.length - 1}
                  className="bb-vibrant-cta px-4 py-2 rounded-xl disabled:opacity-40 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <span>Next Stop</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                {CONTEXT_TOPICS.map((topic) => {
                  const active = topic.id === selectedTopicId;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setSelectedTopicId(topic.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-cyan-50 via-indigo-50 to-violet-50 border-indigo-400 text-indigo-950 dark:bg-none dark:bg-red-600/15 dark:border-red-500/50 dark:text-white'
                          : 'bg-white/95 border-indigo-100 text-slate-700 hover:border-indigo-300 dark:bg-[#08090F] dark:border-white/[0.08] dark:text-zinc-300 dark:hover:border-white/20'
                      }`}
                    >
                      {topic.label}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-indigo-200/80 dark:border-white/[0.1] bg-white/95 dark:bg-[#08090F] p-4 space-y-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-indigo-600 dark:text-red-400 font-semibold">
                  Verified Platform Guide
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {currentTopic.summary}
                </p>
                <button
                  type="button"
                  onClick={() => onJumpToSection(currentTopic.sectionId)}
                  className="text-xs font-semibold text-indigo-600 hover:text-violet-700 dark:text-red-400 dark:hover:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Jump to interactive demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Honest Live Agnes Gemini AI Gateway */}
          <div className="rounded-2xl border border-indigo-200/85 dark:border-white/[0.1] bg-gradient-to-br from-white via-indigo-50/45 to-pink-50/40 dark:bg-none dark:bg-[#0E1019] p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-950 dark:text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Live Agnes AI (Authenticated Workspace)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
              This homepage guide is interactive documentation — never a fake chatbot. Sign in to
              open the real streaming Agnes AI drawer scoped strictly to your live site records.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSignInGoogle();
                }}
                className="bb-vibrant-cta px-3.5 py-2.5 rounded-xl text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Sign in with Google</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSignInPhone();
                }}
                className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-900 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] dark:border-white/15 dark:text-zinc-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5 text-violet-600 dark:text-red-400" />
                <span>Phone OTP Sign-In</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>,
    document.body,
  );
}

interface AgnesFirstVisitGreetingProps {
  onStartTour: () => void;
}

export function AgnesFirstVisitGreeting({ onStartTour }: AgnesFirstVisitGreetingProps) {
  const { theme } = useTheme();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = window.sessionStorage.getItem('bb_agnes_greeting_dismissed');
      if (!dismissed) {
        const timer = window.setTimeout(() => setVisible(true), 1600);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
    return undefined;
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      window.sessionStorage.setItem('bb_agnes_greeting_dismissed', '1');
    } catch {
      // ignore
    }
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Agnes welcome guide prompt"
      className="fixed bottom-5 right-5 z-40 w-[calc(100vw-2.5rem)] max-w-xs rounded-2xl border border-indigo-200/85 dark:border-white/[0.14] bg-white/95 dark:bg-[#0D0F18] backdrop-blur-md p-4 shadow-[0_20px_50px_rgba(79,70,229,0.22)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.65)] text-slate-900 dark:text-zinc-100"
    >
      <div className="flex items-start gap-3">
        <AgnesMascot state="greeting" size="sm" theme={theme} />
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-display text-sm font-bold text-slate-950 dark:text-white">
                Hi, I&apos;m Agnes
              </div>
              <div className="font-mono text-[10px] text-indigo-600 dark:text-red-400 uppercase tracking-wider font-semibold">
                Brithak Bandhu Guide
              </div>
            </div>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss Agnes greeting"
              className="p-1 rounded-md text-slate-400 hover:text-slate-900 hover:bg-indigo-50 dark:text-zinc-500 dark:hover:text-white dark:hover:bg-white/[0.07] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
            Want a quick 6-stop interactive tour of our Attendance OTP lock, 6-digit cash handover,
            and role workspaces?
          </p>
          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => {
                dismiss();
                onStartTour();
              }}
              className="bb-vibrant-cta px-3 py-1.5 rounded-lg text-white text-xs font-semibold cursor-pointer transition-all"
            >
              Start Guided Tour
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white cursor-pointer transition-colors"
            >
              Explore solo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
