import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Loader2,
  Menu,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { ThemeToggle } from '../components/ThemeToggle';
import { PhoneOtpModal } from '../components/PhoneOtpModal';
import { AgnesMascot, type AgnesState } from '../components/agnes';
import { ScrollProgressBar } from '../components/ui/MotionPrimitives';
import { DotMatrixHero } from '../components/landing/DotMatrixHero';
import type { EcosystemRoleId } from '../components/landing/Ecosystem3DSculpture';
import { RoleExplorerSection } from '../components/landing/RoleExplorerSection';
import { CapabilitiesAndAttendanceSim } from '../components/landing/CapabilitiesAndAttendanceSim';
import { CashPaymentSimulation } from '../components/landing/CashPaymentSimulation';
import { OperationsDashboardSim } from '../components/landing/OperationsDashboardSim';
import { HomeAgnesGuideDrawer } from '../components/landing/HomeAgnesGuideDrawer';
import { MeetAgnesSection } from '../components/landing/MeetAgnesSection';
import {
  AgnesContextualGuide,
  type AgnesContextualTopic,
} from '../components/landing/AgnesContextualGuide';

// Lazy-load Three.js interactive 3D stages so initial paint stays crisp and Three.js splits cleanly
const Ecosystem3DSculpture = lazy(() =>
  import('../components/landing/Ecosystem3DSculpture').then((m) => ({
    default: m.Ecosystem3DSculpture,
  })),
);

interface LandingPageProps {
  onReplayIntro: () => void;
}

const NAV_LINKS = [
  { href: '#ecosystem', label: 'Platform' },
  { href: '#capabilities', label: 'Features' },
  { href: '#cash-experience', label: 'How It Works' },
  { href: '#meet-agnes', label: 'Meet Agnes' },
] as const;

function StageLoadingFallback({ label }: { label: string }) {
  return (
    <div className="w-full h-[360px] sm:h-[420px] rounded-2xl border border-indigo-200/70 dark:border-white/[0.08] bg-white/85 dark:bg-[#0A0B11] flex flex-col items-center justify-center gap-3 text-slate-600 dark:text-zinc-400">
      <Loader2 className="w-6 h-6 animate-spin text-violet-600 dark:text-red-500" />
      <span className="font-mono text-xs uppercase tracking-wider">{label}</span>
    </div>
  );
}

export function LandingPage({ onReplayIntro }: LandingPageProps) {
  const { signInWithGoogle, authError, clearAuthError, configStatus } = useAuth();
  const { theme } = useTheme();
  const prefersReduced = Boolean(useReducedMotion());

  const [signingIn, setSigningIn] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<EcosystemRoleId>('worker');
  const [agnesMood, setAgnesMood] = useState<AgnesState>('greeting');
  const [agnesDrawerOpen, setAgnesDrawerOpen] = useState(false);
  const [agnesInitialTopic, setAgnesInitialTopic] = useState<string | null>(null);
  const [agnesContextTopic, setAgnesContextTopic] = useState<AgnesContextualTopic | null>(null);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    clearAuthError();
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  const scrollToSection = useCallback(
    (sectionId: string) => {
      setMobileMenuOpen(false);
      const cleanId = sectionId.replace(/^#/, '');
      const el = document.getElementById(cleanId);
      el?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    },
    [prefersReduced],
  );

  const handleOpenAgnesTour = useCallback((topic?: string) => {
    setAgnesContextTopic(null);
    setAgnesInitialTopic(topic ?? null);
    setAgnesDrawerOpen(true);
  }, []);

  const handleOpenAgnesFromContext = useCallback((topic?: AgnesContextualTopic) => {
    setAgnesContextTopic(topic ?? null);
    setAgnesInitialTopic(topic?.drawerStopId ?? null);
    setAgnesDrawerOpen(true);
  }, []);

  const handleExploreRoleFromEcosystem = useCallback(
    (role: EcosystemRoleId) => {
      setActiveRole(role);
      scrollToSection('roles');
    },
    [scrollToSection],
  );

  // Close auth modal on Escape
  useEffect(() => {
    if (!authModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAuthModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModalOpen]);

  return (
    <div className="relative min-h-screen bg-[#FAF9FF] dark:bg-[#06060A] text-slate-900 dark:text-zinc-100 overflow-x-clip transition-colors duration-200">
      <ScrollProgressBar tone={theme} />

      {/* STICKY 3-ZONE TOP NAVIGATION */}
      <header className="sticky top-0 z-30 border-b border-indigo-200/60 dark:border-white/[0.08] bg-white/82 dark:bg-[#06060A]/90 backdrop-blur-xl shadow-[0_8px_30px_-20px_rgba(79,70,229,0.22)] dark:shadow-none transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#hero"
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0"
          >
            Brithak <span className="bb-crimson-text-gradient">Bandhu</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-zinc-300"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                className="hover:text-indigo-700 dark:hover:text-white transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  clearAuthError();
                  setAuthModalOpen(true);
                }}
                className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-700 dark:text-zinc-200 hover:text-indigo-950 dark:hover:text-white hover:bg-indigo-50/90 dark:hover:bg-white/[0.06] transition-colors cursor-pointer whitespace-nowrap"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAuthError();
                  setAuthModalOpen(true);
                }}
                className="px-4 py-2 rounded-lg bb-vibrant-cta text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Get Started
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg text-slate-600 dark:text-zinc-300 hover:text-indigo-950 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-indigo-200/60 dark:border-white/[0.08] bg-white/95 dark:bg-[#0B0C13] backdrop-blur-xl px-5 py-4 space-y-3">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.href);
                  }}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-zinc-200 hover:bg-indigo-50/80 dark:hover:bg-white/[0.06]"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="pt-3 border-t border-indigo-200/60 dark:border-white/[0.08] grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  clearAuthError();
                  setAuthModalOpen(true);
                }}
                className="py-2.5 rounded-xl border border-indigo-200 dark:border-white/15 bg-indigo-50/70 dark:bg-white/[0.04] text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  clearAuthError();
                  setAuthModalOpen(true);
                }}
                className="py-2.5 rounded-xl bb-vibrant-cta text-xs font-semibold text-white cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* SECTION 01 — CINEMATIC DOT-MATRIX FEATURE REVEAL */}
        <div data-agnes-topic="dot-matrix-hero">
          <DotMatrixHero
            onGetStarted={() => {
              clearAuthError();
              setAuthModalOpen(true);
            }}
            onPhoneOtp={() => {
              clearAuthError();
              setPhoneModalOpen(true);
            }}
            onJumpToSection={scrollToSection}
            onOpenAgnesTour={handleOpenAgnesTour}
            onReplayIntro={onReplayIntro}
            signingIn={signingIn}
          />
        </div>

        {/* SECTION 02 — THE ECOSYSTEM (THREE-PLANET VISUALISATION) */}
        <Suspense
          fallback={
            <section id="ecosystem" className="py-20 sm:py-28 max-w-7xl mx-auto px-5 sm:px-8">
              <StageLoadingFallback label="Initializing Connected Ecosystem..." />
            </section>
          }
        >
          <Ecosystem3DSculpture onExploreRole={handleExploreRoleFromEcosystem} />
        </Suspense>

        {/* SECTION 03 — EXPLORE THE ROLES (SIMULATION A) */}
        <div data-agnes-topic="roles-explorer">
          <RoleExplorerSection
            activeRole={activeRole}
            onChangeRole={setActiveRole}
            onSignIn={() => {
              clearAuthError();
              setAuthModalOpen(true);
            }}
            onJumpToSection={scrollToSection}
          />
        </div>

        {/* SECTION 04 — PLATFORM CAPABILITIES + ATTENDANCE JOURNEY (SIMULATION B) */}
        <div data-agnes-topic="attendance">
          <CapabilitiesAndAttendanceSim />
        </div>

        {/* SECTION 05 — CASH PAYMENT EXPERIENCE (SIMULATION C) */}
        <CashPaymentSimulation />

        {/* SECTION 06 — MEET AGNES (ISOLATED STUDIO REDESIGN) */}
        <MeetAgnesSection
          mood={agnesMood}
          onChangeMood={setAgnesMood}
          agnesConfigured={Boolean(configStatus?.agnesConfigured)}
          onLaunchTour={handleOpenAgnesTour}
          onSignInForLiveAgnes={() => {
            clearAuthError();
            setAuthModalOpen(true);
          }}
        />

        {/* SECTION 07 (LIVE OPERATIONS SIMULATION) & SECTION 08 (PLATFORM IMPACT & SECURITY) */}
        <div data-agnes-topic="operations-sim">
          <OperationsDashboardSim />
        </div>

        {/* SECTION 09 — FINAL EXPERIENCE */}
        <section
          id="final-cta"
          aria-labelledby="final-cta-heading"
          className="relative py-24 sm:py-32 border-t border-indigo-200/60 dark:border-white/[0.08] bg-[radial-gradient(56%_70%_at_22%_100%,rgba(6,182,212,0.18),transparent_65%),radial-gradient(54%_70%_at_78%_100%,rgba(168,85,247,0.18),transparent_65%),radial-gradient(48%_60%_at_50%_0%,rgba(251,146,60,0.12),rgba(250,249,255,1)_75%)] dark:bg-[radial-gradient(60%_70%_at_50%_100%,rgba(220,38,38,0.18),rgba(6,6,10,1)_72%)] transition-colors duration-200"
        >
          <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-8">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-indigo-700 dark:text-red-400 font-semibold">
              <span>09 · READY TO ENTER THE WORKSPACE</span>
            </div>

            <h2
              id="final-cta-heading"
              className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.035em] leading-[1.02] text-slate-950 dark:text-white"
            >
              BUILDING CONNECTIONS.
              <br />
              <span className="bb-crimson-text-gradient">EMPOWERING WORKFORCES.</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 max-w-2xl mx-auto leading-relaxed">
              Sign in once to open your role-scoped Builder, Contractor, or Worker workspace —
              complete with verified SMS attendance, payer-controlled cash handovers, Razorpay
              ledgers, and live Agnes AI.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  clearAuthError();
                  setAuthModalOpen(true);
                }}
                className="w-full sm:w-auto min-h-[52px] px-7 py-3.5 rounded-xl bb-vibrant-cta text-white text-sm font-bold tracking-wide inline-flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>EXPLORE BRITHAK BANDHU</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAuthError();
                  setPhoneModalOpen(true);
                }}
                className="w-full sm:w-auto min-h-[52px] px-6 py-3.5 rounded-xl bg-white/90 dark:bg-white/[0.05] hover:bg-indigo-50/90 dark:hover:bg-white/[0.1] border border-indigo-200/80 dark:border-white/15 text-slate-900 dark:text-zinc-100 text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_8px_24px_-12px_rgba(79,70,229,0.2)] dark:shadow-none transition-colors cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-violet-600 dark:text-red-400" />
                <span>Sign in with Phone OTP</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* QUIET FOOTER */}
      <footer className="relative z-10 border-t border-indigo-200/60 dark:border-white/[0.08] bg-gradient-to-r from-white via-[#FBF9FF] to-[#FFFDF9] dark:from-[#050508] dark:via-[#050508] dark:to-[#050508] py-10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-zinc-500">
          <div className="space-y-1">
            <div className="font-display text-sm font-bold text-slate-950 dark:text-white">
              Brithak <span className="bb-crimson-text-gradient">Bandhu</span>
            </div>
            <p>Verified attendance, transparent site wages, and accountable construction teams.</p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                className="hover:text-indigo-700 dark:hover:text-zinc-200 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#impact"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('impact');
              }}
              className="hover:text-indigo-700 dark:hover:text-zinc-200 transition-colors"
            >
              Security
            </a>
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex items-center gap-1.5 text-slate-600 dark:text-zinc-400 hover:text-indigo-700 dark:hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay intro</span>
            </button>
          </div>
        </div>
      </footer>

      {/* PROACTIVE CONTEXTUAL AGNES GUIDE (2.2s DWELL + FOCUS + MOBILE TAP) + GUIDED TOUR DRAWER */}
      <AgnesContextualGuide
        drawerOpen={agnesDrawerOpen}
        modalOpen={authModalOpen || phoneModalOpen}
        onOpenAssistant={handleOpenAgnesFromContext}
        onMoodSignal={setAgnesMood}
      />

      <HomeAgnesGuideDrawer
        open={agnesDrawerOpen}
        initialTopic={agnesInitialTopic}
        contextualTopic={agnesContextTopic}
        agnesConfigured={Boolean(configStatus?.agnesConfigured)}
        onClose={() => setAgnesDrawerOpen(false)}
        onJumpToSection={scrollToSection}
        onSignInGoogle={handleGoogleSignIn}
        onSignInPhone={() => {
          clearAuthError();
          setPhoneModalOpen(true);
        }}
        onMoodChange={setAgnesMood}
      />

      {/* CLEAN AUTH ENTRY MODAL (GOOGLE + PHONE OTP) */}
      {authModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[85] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
          >
            <div
              className="fixed inset-0 bg-indigo-950/35 dark:bg-black/75 backdrop-blur-xs"
              onClick={() => setAuthModalOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-full max-w-md rounded-2xl border border-indigo-200/80 dark:border-white/[0.12] bg-gradient-to-br from-white via-[#FBF9FF] to-[#FFF7FC] dark:from-[#0B0C13] dark:via-[#0B0C13] dark:to-[#0B0C13] p-6 sm:p-7 space-y-5 shadow-[0_28px_70px_-20px_rgba(79,70,229,0.32)] dark:shadow-2xl text-slate-900 dark:text-zinc-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AgnesMascot state="greeting" size="sm" theme={theme} />
                  <div>
                    <h3 id="auth-modal-title" className="font-display text-xl font-bold text-slate-950 dark:text-white">
                      Enter Brithak Bandhu
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      Builder, Contractor &amp; Worker unified sign-in
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(false)}
                  aria-label="Close sign in dialog"
                  className="p-1.5 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-indigo-950 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-white/[0.08] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-500/40 text-xs text-rose-800 dark:text-rose-200 flex items-start justify-between gap-2"
                >
                  <span>{authError}</span>
                  <button
                    type="button"
                    onClick={clearAuthError}
                    className="underline text-rose-700 dark:text-rose-300 shrink-0 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={signingIn}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bb-vibrant-cta disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {signingIn ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Connecting Google...</span>
                    </>
                  ) : (
                    <>
                      <span>Continue with Google</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthModalOpen(false);
                    clearAuthError();
                    setPhoneModalOpen(true);
                  }}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-indigo-50/80 dark:bg-white/[0.05] hover:bg-indigo-100/80 dark:hover:bg-white/[0.1] border border-indigo-200/80 dark:border-white/15 text-slate-900 dark:text-zinc-100 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Smartphone className="w-4 h-4 text-violet-600 dark:text-red-400" />
                  <span>Sign in with Phone OTP (SMS)</span>
                </button>
              </div>

              <div className="pt-3 border-t border-indigo-100 dark:border-white/[0.08] space-y-2 text-xs text-slate-500 dark:text-zinc-400">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-medium">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Role-isolated dashboards · Masked KYC · Live Agnes AI</span>
                </div>
                {configStatus && (
                  <p className="font-mono text-[11px] text-zinc-500">
                    Twilio:{' '}
                    <span
                      className={
                        configStatus.twilioVerifyConfigured ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                      }
                    >
                      {configStatus.twilioVerifyConfigured ? 'Ready' : 'Setup'}
                    </span>{' '}
                    · Razorpay:{' '}
                    <span
                      className={
                        configStatus.razorpayConfigured ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                      }
                    >
                      {configStatus.razorpayConfigured ? 'Ready' : 'Test/Setup'}
                    </span>{' '}
                    · Agnes AI:{' '}
                    <span
                      className={
                        configStatus.agnesConfigured ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                      }
                    >
                      {configStatus.agnesConfigured ? 'Active' : 'Key Required'}
                    </span>
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* EXISTING PHONE OTP MODAL (100% PRESERVED) */}
      <PhoneOtpModal open={phoneModalOpen} onClose={() => setPhoneModalOpen(false)} />
    </div>
  );
}
