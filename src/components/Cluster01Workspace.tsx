import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Copy,
  ExternalLink,
  FileCode2,
  Folder,
  FolderTree,
  Globe,
  Loader2,
  Lock,
  Send,
} from 'lucide-react';
import { APPLE_SPRING } from '@/components/SmoothScrollProvider';
import { Input, Label, Textarea } from '@/components/ui/primitives';
import { CLUSTER_01_COURSE } from '@/data/course.js';
import { useApp } from '@/contexts/AppContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

type CheckMap = Record<string, boolean>;

function StudioCodeBlock({ filename, code }: { filename: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="overflow-hidden rounded-[12px] border border-[#27272A] bg-[#09090B]">
      <div className="flex items-center justify-between border-b border-[#27272A] px-4 py-2.5">
        <span className="font-mono text-[11px] text-[#A1A1AA]">{filename}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-full border border-[#3F3F46] bg-[#18181B] px-2.5 py-1 font-mono text-[10px] text-white transition-colors hover:bg-[#27272A]"
        >
          {copied ? (
            <Check className="h-3 w-3 text-[#34D399]" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#F4F4F5]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function Cluster01Workspace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, profile } = useApp();
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const modules = CLUSTER_01_COURSE.modules;
  const requested = searchParams.get('lesson');
  const activeIndex = Math.max(
    0,
    modules.findIndex((m) => m.slug === requested)
  );
  const activeModule = modules[activeIndex];

  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());
  const [checks, setChecks] = useState<CheckMap>({});
  const [officeOpen, setOfficeOpen] = useState(true);
  const [selectedNode, setSelectedNode] = useState(CLUSTER_01_COURSE.officeMap[1].path);
  const [trapOpen, setTrapOpen] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [savingModule, setSavingModule] = useState(false);

  // Finale states
  const [liveUrl, setLiveUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [submittingLink, setSubmittingLink] = useState(false);
  const [submissionSaved, setSubmissionSaved] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [certCode, setCertCode] = useState<string | null>(null);

  useEffect(() => {
    setTrapOpen(false);
  }, [activeModule.slug]);

  // Hydrate saved progress, checkpoints, submission & existing certificate from Supabase
  useEffect(() => {
    if (!isAuthenticated || !isSupabaseConfigured || !supabase || !profile.id) {
      setCompletedModules(new Set());
      setCertCode(null);
      return;
    }

    let active = true;
    Promise.all([
      supabase
        .from('course_progress')
        .select('lesson_slug, completed')
        .eq('user_id', profile.id)
        .eq('course_slug', CLUSTER_01_COURSE.slug),
      supabase
        .from('course_checkpoints')
        .select('module_slug, checkpoint_id, checked')
        .eq('user_id', profile.id)
        .eq('course_slug', CLUSTER_01_COURSE.slug),
      supabase
        .from('portfolio_submissions')
        .select('live_url, repo_url, notes')
        .eq('user_id', profile.id)
        .eq('course_slug', CLUSTER_01_COURSE.slug)
        .maybeSingle(),
      supabase
        .from('certificates')
        .select('certificate_code')
        .eq('user_id', profile.id)
        .eq('course_slug', CLUSTER_01_COURSE.slug)
        .maybeSingle(),
    ]).then(([progRes, chkRes, subRes, certRes]) => {
      if (!active) return;

      const done = new Set<string>();
      for (const r of progRes.data ?? []) {
        if (r.completed) done.add(r.lesson_slug);
      }
      setCompletedModules(done);

      const nextChecks: CheckMap = {};
      for (const c of chkRes.data ?? []) {
        nextChecks[`${c.module_slug}:${c.checkpoint_id}`] = Boolean(c.checked);
      }
      setChecks(nextChecks);

      if (subRes.data) {
        setLiveUrl(subRes.data.live_url ?? '');
        setRepoUrl(subRes.data.repo_url ?? '');
        setSubmissionNotes(subRes.data.notes ?? '');
        setSubmissionSaved(true);
      }
      setCertCode(certRes.data?.certificate_code ?? null);
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated, profile.id]);

  const completedCount = useMemo(
    () => modules.filter((m) => completedModules.has(m.slug)).length,
    [completedModules, modules]
  );
  const progressPct = Math.round((completedCount / modules.length) * 100);
  const allComplete = completedCount === modules.length;

  const activeOfficeInfo =
    CLUSTER_01_COURSE.officeMap.find((n) => n.path === selectedNode) ??
    CLUSTER_01_COURSE.officeMap[0];

  const selectModule = (slug: string, scrollInto = false) => {
    const next = new URLSearchParams(searchParams);
    next.set('lesson', slug);
    setSearchParams(next, { replace: true });
    if (scrollInto && workspaceRef.current) {
      workspaceRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const setModuleCompletion = async (moduleSlug: string, done: boolean) => {
    setCompletedModules((prev) => {
      const copy = new Set(prev);
      if (done) copy.add(moduleSlug);
      else copy.delete(moduleSlug);
      return copy;
    });

    if (!isAuthenticated || !supabase || !profile.id) return;
    setSavingModule(true);
    setSyncError(null);

    if (done) {
      const { error } = await supabase.from('course_progress').upsert(
        {
          user_id: profile.id,
          course_slug: CLUSTER_01_COURSE.slug,
          lesson_slug: moduleSlug,
          completed: true,
        },
        { onConflict: 'user_id,course_slug,lesson_slug' }
      );
      if (error) setSyncError('Could not save module status. Please try again.');
    } else {
      const { error } = await supabase
        .from('course_progress')
        .delete()
        .eq('user_id', profile.id)
        .eq('course_slug', CLUSTER_01_COURSE.slug)
        .eq('lesson_slug', moduleSlug);
      if (error) setSyncError('Could not update module status. Please try again.');
    }
    setSavingModule(false);
  };

  const toggleCheckpoint = async (
    moduleSlug: string,
    checkpointId: string,
    moduleCheckpoints?: { id: string }[]
  ) => {
    const key = `${moduleSlug}:${checkpointId}`;
    const nextVal = !checks[key];
    const updatedMap = { ...checks, [key]: nextVal };
    setChecks(updatedMap);

    if (isAuthenticated && supabase && profile.id) {
      setSyncError(null);
      const { error } = await supabase.from('course_checkpoints').upsert(
        {
          user_id: profile.id,
          course_slug: CLUSTER_01_COURSE.slug,
          module_slug: moduleSlug,
          checkpoint_id: checkpointId,
          checked: nextVal,
        },
        { onConflict: 'user_id,course_slug,module_slug,checkpoint_id' }
      );
      if (error) {
        setSyncError('Could not save checkpoint. Please retry.');
        return;
      }

      if (moduleCheckpoints) {
        const allChecked = moduleCheckpoints.every(
          (cp) => updatedMap[`${moduleSlug}:${cp.id}`]
        );
        if (allChecked && !completedModules.has(moduleSlug)) {
          await setModuleCompletion(moduleSlug, true);
        }
      }
    }
  };

  const handleSubmitPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError(null);
    setSubmissionSaved(false);

    const trimmedLive = liveUrl.trim();
    const trimmedRepo = repoUrl.trim();
    if (!/^https?:\/\/.+/.test(trimmedLive)) {
      setSubmissionError('Enter a valid live URL starting with https://');
      return;
    }
    if (trimmedRepo && !/^https?:\/\/.+/.test(trimmedRepo)) {
      setSubmissionError('GitHub repo URL must start with https://');
      return;
    }

    if (!isAuthenticated || !supabase || !profile.id) {
      setSubmissionError('Sign in to save your live portfolio submission.');
      return;
    }

    setSubmittingLink(true);
    const { error } = await supabase.from('portfolio_submissions').upsert(
      {
        user_id: profile.id,
        course_slug: CLUSTER_01_COURSE.slug,
        live_url: trimmedLive,
        repo_url: trimmedRepo || null,
        notes: submissionNotes.trim(),
      },
      { onConflict: 'user_id,course_slug' }
    );
    setSubmittingLink(false);

    if (error) {
      setSubmissionError(error.message || 'Could not submit link. Please try again.');
      return;
    }
    setSubmissionSaved(true);
  };

  const loginReturnUrl = `/login?next=${encodeURIComponent(
    `/courses/${CLUSTER_01_COURSE.slug}?lesson=${activeModule.slug}`
  )}`;

  const prevModule = activeIndex > 0 ? modules[activeIndex - 1] : null;
  const nextModule = activeIndex < modules.length - 1 ? modules[activeIndex + 1] : null;

  return (
    <div className="min-h-[calc(100vh-3rem)] bg-white pb-24">
      {/* Studio Cluster Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 md:pt-14">
        <div className="relative overflow-hidden rounded-[24px] border border-[#27272A] bg-[#09090B] p-6 text-white sm:p-10 md:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-1 rounded-full border border-[#27272A] bg-[#18181B] px-3 py-1 font-mono text-[10px] text-[#A1A1AA] transition-colors hover:text-white"
                >
                  <ArrowLeft className="h-3 w-3" /> Courses
                </Link>
                <span className="rounded-full border border-[#3F3F46] bg-[#18181B] px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-white">
                  {CLUSTER_01_COURSE.badge}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#A1A1AA]">
                  <Clock className="h-3 w-3" /> {CLUSTER_01_COURSE.duration}
                </span>
              </div>

              <h1 className="mt-5 font-display text-[clamp(1.9rem,4.5vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white">
                {CLUSTER_01_COURSE.headline}
              </h1>
              <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                {CLUSTER_01_COURSE.subheadline}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => selectModule(modules[0].slug, true)}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-xs font-medium text-[#09090B] transition-transform hover:bg-[#E4E4E7] active:scale-[0.97]"
                >
                  {completedCount > 0 ? 'Continue Workspace' : 'Start Module 01'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {!isAuthenticated && (
                  <Link
                    to={loginReturnUrl}
                    className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#3F3F46] bg-[#18181B] px-5 text-xs font-medium text-white hover:bg-[#27272A]"
                  >
                    <Lock className="h-3.5 w-3.5 text-[#A1A1AA]" />
                    Sign in to save & certify
                  </Link>
                )}
              </div>
            </div>

            <div className="rounded-[16px] border border-[#27272A] bg-[#18181B]/80 p-5 lg:col-span-4">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="uppercase tracking-[0.16em] text-[#A1A1AA]">Progress</span>
                <span className="font-semibold tabular-nums text-white">
                  {completedCount} / {modules.length} modules
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#27272A]">
                <div
                  className="h-full rounded-full bg-[#059669] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="mt-3 font-mono text-[10px] leading-relaxed text-[#A1A1AA]">
                {isAuthenticated
                  ? 'Synced to your BrainCells ID. Finish all 4 modules to unlock the Finale Card & certificate.'
                  : 'Preview mode. Sign in to save checkpoints across devices and claim a verified certificate.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Workspace */}
      <div
        ref={workspaceRef}
        className="mx-auto mt-10 max-w-6xl scroll-mt-20 px-4 sm:px-6"
      >
        {/* Top Module Stepper */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((mod) => {
            const active = mod.slug === activeModule.slug;
            const done = completedModules.has(mod.slug);
            return (
              <button
                key={mod.slug}
                type="button"
                onClick={() => selectModule(mod.slug)}
                className={cn(
                  'relative flex items-start justify-between gap-3 rounded-[14px] border p-4 text-left transition-colors',
                  active
                    ? 'border-[#09090B] bg-[#09090B] text-white'
                    : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#09090B] hover:border-[#D4D4D8] hover:bg-white'
                )}
              >
                <div>
                  <span
                    className={cn(
                      'font-mono text-[10px] uppercase tracking-[0.16em]',
                      active ? 'text-[#A1A1AA]' : 'text-[#71717A]'
                    )}
                  >
                    {mod.number}. {mod.department}
                  </span>
                  <p className="mt-1 font-display text-sm font-semibold leading-snug">
                    {mod.title}
                  </p>
                </div>
                {done ? (
                  <CheckCircle2
                    className={cn(
                      'mt-0.5 h-4 w-4 shrink-0',
                      active ? 'text-[#34D399]' : 'text-[#059669]'
                    )}
                  />
                ) : (
                  <Circle
                    className={cn(
                      'mt-0.5 h-4 w-4 shrink-0',
                      active ? 'text-[#52525B]' : 'text-[#D4D4D8]'
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Workspace Grid: Lesson Pane + Collapsible Office Map */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Active Module Pane */}
          <div className="min-w-0 space-y-8 lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.article
                key={activeModule.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={APPLE_SPRING}
                className="space-y-7"
              >
                <header>
                  <p className="bc-eyebrow">
                    Module {activeModule.number} · {activeModule.department} Dept.
                  </p>
                  <h2 className="mt-2 font-display text-[clamp(1.65rem,3.5vw,2.25rem)] font-semibold tracking-[-0.03em] text-[#09090B]">
                    {activeModule.title}
                  </h2>
                  <p className="mt-2.5 max-w-[60ch] text-sm leading-relaxed text-[#52525B] sm:text-base">
                    {activeModule.summary}
                  </p>
                </header>

                {/* Step-by-step instructions */}
                <section className="rounded-[18px] border border-[#E4E4E7] bg-[#FAFAFA] p-5 sm:p-6">
                  <p className="bc-eyebrow">Step-by-step</p>
                  <ol className="mt-4 space-y-3">
                    {activeModule.steps.map((step, i) => (
                      <li key={step} className="flex items-start gap-3 text-sm text-[#18181B]">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#D4D4D8] bg-white font-mono text-[10px] font-semibold text-[#09090B]">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                {/* Code blocks */}
                <section className="space-y-4">
                  {activeModule.codeBlocks.map((block) => (
                    <StudioCodeBlock
                      key={block.filename + block.language}
                      filename={block.filename}
                      code={block.code}
                    />
                  ))}
                </section>

                {/* Expandable Common Trap warning */}
                <div className="overflow-hidden rounded-[16px] border border-[#D97706]/30 bg-[#FFFBEB]">
                  <button
                    type="button"
                    onClick={() => setTrapOpen((v) => !v)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <span className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#92400E] sm:text-sm">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#D97706]" />
                      {activeModule.trap.title}
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-[#B45309] transition-transform',
                        trapOpen && 'rotate-180'
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {trapOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-[#D97706]/20 px-5 py-4 text-xs leading-relaxed text-[#78350F] sm:text-sm">
                          {activeModule.trap.explanation}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Interactive Checkpoint Checklist */}
                <section className="rounded-[18px] border border-[#E4E4E7] bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="bc-eyebrow">Checkpoint</p>
                      <p className="mt-1 text-xs text-[#52525B]">
                        {isAuthenticated
                          ? 'Check every item to sync progress and complete this module.'
                          : 'Preview the checklist below — sign in to persist completion & earn your certificate.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingModule}
                      onClick={() =>
                        void setModuleCompletion(
                          activeModule.slug,
                          !completedModules.has(activeModule.slug)
                        )
                      }
                      className={cn(
                        'inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors',
                        completedModules.has(activeModule.slug)
                          ? 'border border-[#059669]/30 bg-[#059669]/10 text-[#059669]'
                          : 'bg-[#09090B] text-white hover:bg-[#18181B]'
                      )}
                    >
                      {savingModule ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : completedModules.has(activeModule.slug) ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                      {completedModules.has(activeModule.slug)
                        ? 'Module complete'
                        : 'Mark module complete'}
                    </button>
                  </div>

                  {syncError && (
                    <p className="mt-3 text-xs text-[#DC2626]">{syncError}</p>
                  )}

                  <ul className="mt-4 divide-y divide-[#E4E4E7] rounded-[12px] border border-[#E4E4E7]">
                    {activeModule.checkpoints.map((cp) => {
                      const checked = Boolean(checks[`${activeModule.slug}:${cp.id}`]);
                      return (
                        <li key={cp.id}>
                          <button
                            type="button"
                            onClick={() =>
                              void toggleCheckpoint(
                                activeModule.slug,
                                cp.id,
                                activeModule.checkpoints
                              )
                            }
                            className="flex w-full items-center gap-3 px-4 py-3 text-left text-xs transition-colors hover:bg-[#FAFAFA] sm:text-sm"
                          >
                            <span
                              className={cn(
                                'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                                checked
                                  ? 'border-[#059669] bg-[#059669] text-white'
                                  : 'border-[#D4D4D8] bg-white'
                              )}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                            <span
                              className={cn(
                                checked ? 'text-[#71717A] line-through' : 'text-[#18181B]'
                              )}
                            >
                              {cp.label}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                {/* Prev / Next Navigation */}
                <div className="flex items-center justify-between gap-3 border-t border-[#E4E4E7] pt-5">
                  {prevModule ? (
                    <button
                      type="button"
                      onClick={() => selectModule(prevModule.slug, true)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> {prevModule.number}. {prevModule.department}
                    </button>
                  ) : (
                    <span />
                  )}
                  {nextModule && (
                    <button
                      type="button"
                      onClick={() => selectModule(nextModule.slug, true)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-[#18181B]"
                    >
                      Next: {nextModule.number}. {nextModule.department} <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* Right Rail: Collapsible Office Map */}
          <aside className="lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
            <div className="overflow-hidden rounded-[18px] border border-[#27272A] bg-[#09090B] text-white">
              <button
                type="button"
                onClick={() => setOfficeOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2 px-4 py-3.5 text-left"
              >
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white">
                  <FolderTree className="h-3.5 w-3.5 text-[#A1A1AA]" />
                  Office Map
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-[#A1A1AA] transition-transform',
                    officeOpen && 'rotate-180'
                  )}
                />
              </button>

              <AnimatePresence initial={false}>
                {officeOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden border-t border-[#27272A]"
                  >
                    <div className="space-y-1 p-3">
                      {CLUSTER_01_COURSE.officeMap.map((node) => {
                        const active = node.path === selectedNode;
                        return (
                          <button
                            key={node.path}
                            type="button"
                            onClick={() => setSelectedNode(node.path)}
                            className={cn(
                              'flex w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left font-mono text-[11px] transition-colors',
                              active
                                ? 'bg-[#18181B] text-white ring-1 ring-[#3F3F46]'
                                : 'text-[#A1A1AA] hover:bg-[#18181B]/60 hover:text-white'
                            )}
                          >
                            <span className="inline-flex items-center gap-2">
                              {node.type === 'folder' ? (
                                <Folder className="h-3.5 w-3.5 text-[#D97706]" />
                              ) : (
                                <FileCode2 className="h-3.5 w-3.5 text-[#60A5FA]" />
                              )}
                              {node.path}
                            </span>
                            {active && <ChevronRight className="h-3 w-3 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="border-t border-[#27272A] bg-[#18181B] p-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60A5FA]">
                        {activeOfficeInfo.team}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#D4D4D8]">
                        {activeOfficeInfo.role}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </aside>
        </div>

        {/* Finale Card (Unlocked After Module 04 Complete) */}
        <section className="mt-14">
          {!allComplete ? (
            <div className="flex flex-col items-start justify-between gap-4 rounded-[20px] border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#71717A]" />
                <div>
                  <p className="bc-eyebrow">Finale Card · Locked</p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#09090B]">
                    Finish all 4 modules to unlock Shipping Finale & Certificate
                  </h3>
                  <p className="mt-1 text-xs text-[#52525B]">
                    Complete {modules.length - completedCount} more{' '}
                    {modules.length - completedCount === 1 ? 'module' : 'modules'} to reveal the GitHub README template, Pre-Launch QA checklist, live-link submission, and verified BrainCells certificate.
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#E4E4E7] bg-white px-4 py-1.5 font-mono text-[11px] font-medium tabular-nums text-[#09090B]">
                {completedCount} / {modules.length}
              </span>
            </div>
          ) : (
            <div className="space-y-8 rounded-[24px] border border-[#09090B] bg-white p-6 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#059669]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Cluster 01 Complete · Unlocked
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">
                    Finale: Polish, Submit & Claim Your Certificate
                  </h3>
                </div>
                <Link
                  to={certCode ? `/verify-certificate/${encodeURIComponent(certCode)}` : '/certificates'}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-[#18181B]"
                >
                  <Award className="h-4 w-4" />
                  {certCode ? 'View Verified Certificate' : 'Generate Certificate'}
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div className="space-y-4">
                  <p className="bc-eyebrow">GitHub README Template</p>
                  <StudioCodeBlock
                    filename="README.md"
                    code={CLUSTER_01_COURSE.finale.readmeTemplate}
                  />
                </div>

                <div className="space-y-6">
                  <div>
                    <p className="bc-eyebrow">Pre-launch QA Checklist</p>
                    <ul className="mt-3 divide-y divide-[#E4E4E7] rounded-[12px] border border-[#E4E4E7]">
                      {CLUSTER_01_COURSE.finale.qaChecklist.map((item) => {
                        const checked = Boolean(checks[`finale-qa:${item.id}`]);
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => void toggleCheckpoint('finale-qa', item.id)}
                              className="flex w-full items-center gap-3 px-4 py-3 text-left text-xs transition-colors hover:bg-[#FAFAFA]"
                            >
                              <span
                                className={cn(
                                  'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                                  checked
                                    ? 'border-[#059669] bg-[#059669] text-white'
                                    : 'border-[#D4D4D8] bg-white'
                                )}
                              >
                                {checked && <Check className="h-3 w-3" />}
                              </span>
                              <span className={checked ? 'text-[#71717A] line-through' : 'text-[#18181B]'}>
                                {item.label}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Submit Live Link Form (Saved to Supabase portfolio_submissions) */}
                  <form
                    onSubmit={handleSubmitPortfolio}
                    className="space-y-3 rounded-[16px] border border-[#E4E4E7] bg-[#FAFAFA] p-5"
                  >
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-[#09090B]" />
                      <h4 className="font-display text-sm font-semibold text-[#09090B]">
                        Submit Live Link
                      </h4>
                    </div>
                    <div>
                      <Label htmlFor="live-url" className="text-[11px] text-[#52525B]">
                        Live portfolio URL
                      </Label>
                      <Input
                        id="live-url"
                        type="url"
                        required
                        value={liveUrl}
                        onChange={(e) => {
                          setLiveUrl(e.target.value);
                          setSubmissionSaved(false);
                        }}
                        placeholder="https://your-portfolio.pages.dev"
                        className="mt-1 h-9 rounded-lg bg-white text-xs"
                      />
                    </div>
                    <div>
                      <Label htmlFor="repo-url" className="text-[11px] text-[#52525B]">
                        GitHub repository URL (optional)
                      </Label>
                      <Input
                        id="repo-url"
                        type="url"
                        value={repoUrl}
                        onChange={(e) => {
                          setRepoUrl(e.target.value);
                          setSubmissionSaved(false);
                        }}
                        placeholder="https://github.com/your-handle/my-portfolio"
                        className="mt-1 h-9 rounded-lg bg-white text-xs"
                      />
                    </div>
                    <div>
                      <Label htmlFor="sub-notes" className="text-[11px] text-[#52525B]">
                        Notes (optional)
                      </Label>
                      <Textarea
                        id="sub-notes"
                        rows={2}
                        maxLength={1000}
                        value={submissionNotes}
                        onChange={(e) => {
                          setSubmissionNotes(e.target.value);
                          setSubmissionSaved(false);
                        }}
                        placeholder="What did you build or customize?"
                        className="mt-1 rounded-lg bg-white text-xs"
                      />
                    </div>
                    {submissionError && (
                      <p className="text-xs text-[#DC2626]">{submissionError}</p>
                    )}
                    {submissionSaved && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-[#059669]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Saved to BrainCells Showcase queue.
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {isAuthenticated ? (
                        <button
                          type="submit"
                          disabled={submittingLink}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-medium text-white hover:bg-[#18181B] disabled:opacity-60"
                        >
                          {submittingLink ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Send className="h-3.5 w-3.5" />
                          )}
                          {submissionSaved ? 'Update Live Link' : 'Submit Live Link'}
                        </button>
                      ) : (
                        <Link
                          to={loginReturnUrl}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-medium text-white"
                        >
                          <Lock className="h-3.5 w-3.5" /> Log in to submit
                        </Link>
                      )}
                      {liveUrl && /^https?:\/\/.+/.test(liveUrl.trim()) && (
                        <a
                          href={liveUrl.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] hover:underline"
                        >
                          Preview <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
