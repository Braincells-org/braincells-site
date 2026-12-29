import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Copy,
  Loader2,
  Lock,
  Save,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Cluster01Workspace } from '@/components/Cluster01Workspace';
import { LessonFeedbackBar } from '@/components/LessonFeedbackBar';
import { LocalSubNav } from '@/components/LocalSubNav';
import { Badge, Textarea } from '@/components/ui/primitives';
import { APPLE_SPRING } from '@/components/SmoothScrollProvider';
import { COURSES, TOTAL_LESSONS_COUNT } from '@/content/courses';
import { useApp } from '@/contexts/AppContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

type ProgressMap = Record<string, Record<string, boolean>>;

export function CoursesPage() {
  const { isAuthenticated, authLoading, profile } = useApp();
  const [progress, setProgress] = useState<ProgressMap>({});
  const [loadingProgress, setLoadingProgress] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !isSupabaseConfigured || !supabase || !profile.id) {
      setProgress({});
      return;
    }
    let active = true;
    setLoadingProgress(true);
    supabase
      .from('course_progress')
      .select('course_slug, lesson_slug, completed')
      .eq('user_id', profile.id)
      .then(({ data }) => {
        if (!active) return;
        const map: ProgressMap = {};
        for (const row of data ?? []) {
          if (!row.completed) continue;
          if (!map[row.course_slug]) map[row.course_slug] = {};
          map[row.course_slug][row.lesson_slug] = true;
        }
        setProgress(map);
        setLoadingProgress(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, profile.id]);

  const completedTotal = useMemo(() => {
    let n = 0;
    for (const c of COURSES) {
      const done = progress[c.slug] ?? {};
      n += c.lessons.filter((l) => done[l.slug]).length;
    }
    return n;
  }, [progress]);

  const overallPct =
    TOTAL_LESSONS_COUNT > 0 ? Math.round((completedTotal / TOTAL_LESSONS_COUNT) * 100) : 0;

  const continueCourse = COURSES.find((c) => {
    const done = progress[c.slug] ?? {};
    const count = c.lessons.filter((l) => done[l.slug]).length;
    return count > 0 && count < c.lessons.length;
  });

  return (
    <div className="min-h-[calc(100vh-3rem)] bg-white">
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-12 sm:px-6 md:pt-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="bc-eyebrow">Courses</p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-[#09090B]">
              Learn how BrainCells builds.
            </h1>
            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#52525B]">
              Practical engineering guides covering Kestrel-126M, Postgres Row-Level Security, production checkout verification, and shipping your own portfolio.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                to="/certificates"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#FAFAFA]"
              >
                <Award className="h-3.5 w-3.5 text-[#09090B]" />
                Certificate Generator
              </Link>
              <Link
                to="/verify-certificate"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#FAFAFA] hover:text-[#09090B]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
                Verify a certificate
              </Link>
            </div>
          </div>

          {!authLoading && isAuthenticated ? (
            <div className="w-full shrink-0 rounded-[16px] border border-[#E4E4E7] bg-[#FAFAFA] p-4 md:w-[260px]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono uppercase tracking-wider text-[#71717A]">
                  Your progress
                </span>
                <span className="font-mono font-semibold tabular-nums text-[#09090B]">
                  {loadingProgress ? '…' : `${completedTotal} / ${TOTAL_LESSONS_COUNT}`}
                </span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
                <div
                  className="h-full rounded-full bg-[#059669] transition-all duration-300"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-[#71717A]">Synced to your BrainCells ID.</p>
            </div>
          ) : (
            !authLoading && (
              <div className="flex w-full shrink-0 flex-col gap-2.5 rounded-[16px] border border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:flex-row sm:items-center sm:justify-between md:w-auto md:flex-col md:items-start">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#09090B]">
                  <Lock className="h-3.5 w-3.5 text-[#71717A]" />
                  Sign in to save progress & notes
                </span>
                <Link
                  to="/login?next=/courses"
                  className="inline-flex h-9 items-center justify-center rounded-full bg-[#09090B] px-4 text-xs font-medium text-white transition-colors hover:bg-[#18181B]"
                >
                  Log in
                </Link>
              </div>
            )
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 md:pb-32">
        {isAuthenticated && continueCourse && (
          <div className="mb-6 flex flex-col justify-between gap-3 rounded-[18px] border border-[#E4E4E7] bg-[#FAFAFA] p-5 sm:flex-row sm:items-center">
            <div>
              <p className="bc-eyebrow">Continue where you left off</p>
              <p className="mt-1 font-display text-base font-semibold text-[#09090B]">
                {continueCourse.title}
              </p>
            </div>
            <Link
              to={`/courses/${continueCourse.slug}`}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-[#18181B]"
            >
              Resume <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {COURSES.map((course) => {
            const doneMap = progress[course.slug] ?? {};
            const doneCount = course.lessons.filter((l) => doneMap[l.slug]).length;
            const total = course.lessons.length;
            const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

            return (
              <div
                key={course.slug}
                className="flex flex-col rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-3 transition-colors hover:border-[#D4D4D8]"
              >
                <div className="flex h-full flex-col justify-between rounded-[12px] border border-[#E4E4E7] bg-white p-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="font-mono text-[11px] font-medium uppercase tracking-[0.14em]"
                        style={{ color: course.accent }}
                      >
                        {course.eyebrow}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Badge className="inline-flex items-center gap-1 font-mono text-[10px]">
                          <Clock className="h-2.5 w-2.5" />
                          {course.duration}
                        </Badge>
                        <Badge>{course.level}</Badge>
                      </div>
                    </div>
                    <h2 className="mt-4 font-display text-xl font-semibold tracking-[-0.025em] text-[#09090B]">
                      {course.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
                      {course.description}
                    </p>
                  </div>

                  <div className="mt-6 space-y-4 border-t border-[#E4E4E7] pt-4">
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#71717A]">
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5" />
                        {total} lessons
                      </span>
                      {isAuthenticated && (
                        <span className={doneCount === total ? 'font-semibold text-[#059669]' : ''}>
                          {doneCount}/{total} done
                        </span>
                      )}
                    </div>

                    {isAuthenticated && (
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
                        <div
                          className="h-full rounded-full bg-[#059669] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}

                    <Link
                      to={`/courses/${course.slug}`}
                      className="bc-link-arrow inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#09090B] text-xs font-medium text-white transition-colors hover:bg-[#18181B]"
                    >
                      <span>{doneCount > 0 ? 'Continue course' : 'Open course'}</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const course = COURSES.find((c) => c.slug === slug);

  if (course?.isStudioCluster) {
    return <Cluster01Workspace />;
  }

  return <StandardCourseDetailPage />;
}

function StandardCourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, profile } = useApp();

  const course = COURSES.find((c) => c.slug === slug);

  const requestedLesson = searchParams.get('lesson');
  const lessonIndex = course
    ? Math.max(
        0,
        course.lessons.findIndex((l) => l.slug === requestedLesson)
      )
    : 0;
  const activeLesson = course?.lessons[lessonIndex];

  const [completedSlugs, setCompletedSlugs] = useState<Set<string>>(new Set());
  const [toggling, setToggling] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);

  const [noteText, setNoteText] = useState('');
  const [noteStatus, setNoteStatus] = useState<'idle' | 'loading' | 'saving' | 'saved' | 'error'>(
    'idle'
  );
  const [noteError, setNoteError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [codeView, setCodeView] = useState<'after' | 'before'>('after');
  const [debugOpen, setDebugOpen] = useState(false);
  const [debugSearch, setDebugSearch] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const noteLoadedRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCodeView('after');
    setDebugOpen(false);
    setDebugSearch('');
  }, [activeLesson?.slug]);

  // Arrow-key navigation between lessons (disabled when typing in inputs/textareas)
  useEffect(() => {
    if (!course) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight' && lessonIndex < course.lessons.length - 1) {
        const next = new URLSearchParams(searchParams);
        next.set('lesson', course.lessons[lessonIndex + 1].slug);
        setSearchParams(next, { replace: true });
      } else if (e.key === 'ArrowLeft' && lessonIndex > 0) {
        const next = new URLSearchParams(searchParams);
        next.set('lesson', course.lessons[lessonIndex - 1].slug);
        setSearchParams(next, { replace: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [course, lessonIndex, searchParams, setSearchParams]);

  // Load real progress for this course
  useEffect(() => {
    if (!course || !isAuthenticated || !isSupabaseConfigured || !supabase || !profile.id) {
      setCompletedSlugs(new Set());
      return;
    }
    let active = true;
    supabase
      .from('course_progress')
      .select('lesson_slug, completed')
      .eq('user_id', profile.id)
      .eq('course_slug', course.slug)
      .then(({ data }) => {
        if (!active) return;
        const next = new Set<string>();
        for (const row of data ?? []) {
          if (row.completed) next.add(row.lesson_slug);
        }
        setCompletedSlugs(next);
      });
    return () => {
      active = false;
    };
  }, [course, isAuthenticated, profile.id]);

  // Load saved note for active lesson
  useEffect(() => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    noteLoadedRef.current = false;
    setNoteError(null);
    setProgressError(null);

    if (
      !course ||
      !activeLesson ||
      !isAuthenticated ||
      !isSupabaseConfigured ||
      !supabase ||
      !profile.id
    ) {
      setNoteText('');
      setNoteStatus('idle');
      return;
    }

    let active = true;
    setNoteStatus('loading');
    supabase
      .from('course_notes')
      .select('note_text')
      .eq('user_id', profile.id)
      .eq('course_slug', course.slug)
      .eq('lesson_slug', activeLesson.slug)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setNoteError('Could not load saved notes.');
          setNoteStatus('error');
          return;
        }
        setNoteText(data?.note_text ?? '');
        setNoteStatus('idle');
        noteLoadedRef.current = true;
      });

    return () => {
      active = false;
    };
  }, [course, activeLesson, isAuthenticated, profile.id]);

  const persistNote = useCallback(
    async (text: string) => {
      if (!course || !activeLesson || !isAuthenticated || !supabase || !profile.id) return;
      setNoteStatus('saving');
      setNoteError(null);
      const { error } = await supabase.from('course_notes').upsert(
        {
          user_id: profile.id,
          course_slug: course.slug,
          lesson_slug: activeLesson.slug,
          note_text: text,
        },
        { onConflict: 'user_id,course_slug,lesson_slug' }
      );
      if (error) {
        setNoteStatus('error');
        setNoteError('Could not save note. Please retry.');
        return;
      }
      setNoteStatus('saved');
    },
    [course, activeLesson, isAuthenticated, profile.id]
  );

  // Debounced auto-save when typing notes
  const handleNoteChange = (nextVal: string) => {
    setNoteText(nextVal);
    if (!isAuthenticated || !noteLoadedRef.current) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      void persistNote(nextVal);
    }, 900);
  };

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  if (!course || !activeLesson) {
    return (
      <div className="mx-auto max-w-xl px-4 py-28 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#09090B]">Course not found</h1>
        <Link
          to="/courses"
          className="mt-6 inline-flex h-10 items-center gap-1.5 rounded-full bg-[#09090B] px-5 text-xs font-medium text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All courses
        </Link>
      </div>
    );
  }

  const isCompleted = completedSlugs.has(activeLesson.slug);
  const doneCount = course.lessons.filter((l) => completedSlugs.has(l.slug)).length;
  const pct = Math.round((doneCount / course.lessons.length) * 100);
  const prevLesson = lessonIndex > 0 ? course.lessons[lessonIndex - 1] : null;
  const nextLesson =
    lessonIndex < course.lessons.length - 1 ? course.lessons[lessonIndex + 1] : null;

  const selectLesson = (lessonSlug: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('lesson', lessonSlug);
    setSearchParams(next, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleComplete = async () => {
    if (!isAuthenticated || !supabase || !profile.id) return;
    setProgressError(null);
    setToggling(true);

    const nextDone = !isCompleted;
    setCompletedSlugs((prev) => {
      const copy = new Set(prev);
      if (nextDone) copy.add(activeLesson.slug);
      else copy.delete(activeLesson.slug);
      return copy;
    });

    let errMessage: string | null = null;
    if (nextDone) {
      const { error } = await supabase.from('course_progress').upsert(
        {
          user_id: profile.id,
          course_slug: course.slug,
          lesson_slug: activeLesson.slug,
          completed: true,
        },
        { onConflict: 'user_id,course_slug,lesson_slug' }
      );
      if (error) errMessage = 'Could not save progress. Please try again.';
    } else {
      const { error } = await supabase
        .from('course_progress')
        .delete()
        .eq('user_id', profile.id)
        .eq('course_slug', course.slug)
        .eq('lesson_slug', activeLesson.slug);
      if (error) errMessage = 'Could not update progress. Please try again.';
    }

    if (errMessage) {
      setProgressError(errMessage);
      setCompletedSlugs((prev) => {
        const copy = new Set(prev);
        if (nextDone) copy.delete(activeLesson.slug);
        else copy.add(activeLesson.slug);
        return copy;
      });
    }
    setToggling(false);
  };

  const loginReturnUrl = `/login?next=${encodeURIComponent(
    `/courses/${course.slug}?lesson=${activeLesson.slug}`
  )}`;

  return (
    <div className="min-h-[calc(100vh-3rem)] bg-white">
      <LocalSubNav
        title={course.title}
        accentColor={course.accent}
        links={[{ label: 'All courses', href: '/courses' }]}
        cta={
          isAuthenticated
            ? { label: `${doneCount}/${course.lessons.length} done`, to: '/courses', variant: 'outline' }
            : { label: 'Log in to save', to: loginReturnUrl, variant: 'outline' }
        }
      />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
        {/* Syllabus Sidebar */}
        <aside className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <div className="rounded-[20px] border border-[#E4E4E7] bg-[#FAFAFA] p-4">
            <div className="flex items-center justify-between gap-2 px-1">
              <Link
                to="/courses"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> All courses
              </Link>
              <span className="font-mono text-[11px] tabular-nums text-[#71717A]">
                {isAuthenticated ? `${pct}%` : `${course.lessons.length} lessons`}
              </span>
            </div>

            {isAuthenticated && (
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
                <div
                  className="h-full rounded-full bg-[#059669] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}

            <ul className="mt-4 space-y-1">
              {course.lessons.map((lesson, i) => {
                const active = lesson.slug === activeLesson.slug;
                const done = completedSlugs.has(lesson.slug);
                return (
                  <li key={lesson.slug}>
                    <button
                      type="button"
                      onClick={() => selectLesson(lesson.slug)}
                      className={cn(
                        'relative flex w-full items-start gap-2.5 rounded-[12px] px-3 py-2.5 text-left text-xs transition-colors',
                        active
                          ? 'font-medium text-[#09090B]'
                          : 'text-[#52525B] hover:text-[#09090B]'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="course-lesson-pill"
                          transition={APPLE_SPRING}
                          className="absolute inset-0 -z-10 rounded-[12px] border border-[#E4E4E7] bg-white"
                        />
                      )}
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                      ) : (
                        <Circle
                          className={cn(
                            'mt-0.5 h-4 w-4 shrink-0',
                            active ? 'text-[#2563EB]' : 'text-[#D4D4D8]'
                          )}
                        />
                      )}
                      <span className="leading-snug">
                        <span className="mr-1.5 font-mono text-[10px] text-[#71717A]">
                          0{i + 1}
                        </span>
                        {lesson.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Active Lesson Content */}
        <article className="min-w-0 space-y-8 lg:col-span-8">
          <header>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="bc-eyebrow" style={{ color: course.accent }}>
                Lesson 0{lessonIndex + 1} · {course.title}
              </p>
              <Badge className="inline-flex items-center gap-1 font-mono text-[10px]">
                <Clock className="h-2.5 w-2.5" />
                {course.duration}
              </Badge>
              {activeLesson.freePreview && (
                <Badge variant="emerald">Free preview</Badge>
              )}
              <span className="font-mono text-[10px] text-[#71717A]">
                Step {lessonIndex + 1} / {course.lessons.length} · ← / → keys
              </span>
            </div>
            <h1 className="mt-3 font-display text-[clamp(1.75rem,4vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#09090B]">
              {activeLesson.title}
            </h1>
            <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[#52525B]">
              {activeLesson.summary}
            </p>
          </header>

          <div className="space-y-4 text-[15px] leading-[1.7] text-[#18181B]">
            {activeLesson.paragraphs.map((para) => (
              <p key={para} className="max-w-[65ch]">
                {para}
              </p>
            ))}
          </div>

          {activeLesson.code && (
            <div className="overflow-hidden rounded-[16px] border border-[#27272A] bg-[#09090B]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] px-4 py-2.5">
                <span className="font-mono text-[11px] text-[#A1A1AA]">
                  {codeView === 'before' && activeLesson.code.beforeLabel
                    ? activeLesson.code.beforeLabel
                    : activeLesson.code.label}
                </span>
                <div className="flex items-center gap-2">
                  {activeLesson.code.beforeSnippet && (
                    <div className="inline-flex rounded-full border border-[#3F3F46] bg-[#18181B] p-0.5 font-mono text-[10px]">
                      <button
                        type="button"
                        onClick={() => setCodeView('before')}
                        className={cn(
                          'rounded-full px-2.5 py-0.5 transition-colors',
                          codeView === 'before' ? 'bg-white text-[#09090B]' : 'text-[#A1A1AA]'
                        )}
                      >
                        Before
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeView('after')}
                        className={cn(
                          'rounded-full px-2.5 py-0.5 transition-colors',
                          codeView === 'after' ? 'bg-white text-[#09090B]' : 'text-[#A1A1AA]'
                        )}
                      >
                        After
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const textToCopy =
                        codeView === 'before' && activeLesson.code?.beforeSnippet
                          ? activeLesson.code.beforeSnippet
                          : activeLesson.code!.snippet;
                      navigator.clipboard.writeText(textToCopy).catch(() => {});
                      setCopiedCode(true);
                      window.setTimeout(() => setCopiedCode(false), 1200);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#3F3F46] bg-[#18181B] px-2.5 py-1 font-mono text-[10px] text-white transition-colors hover:bg-[#27272A]"
                  >
                    {copiedCode ? (
                      <Check className="h-3 w-3 text-[#34D399]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedCode ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#F4F4F5]">
                <code>
                  {codeView === 'before' && activeLesson.code.beforeSnippet
                    ? activeLesson.code.beforeSnippet
                    : activeLesson.code.snippet}
                </code>
              </pre>
            </div>
          )}

          {/* Searchable "If this breaks" Drawer + Copy Debug Prompt */}
          {activeLesson.commonErrors && activeLesson.commonErrors.length > 0 && (
            <div className="overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
              <button
                type="button"
                onClick={() => setDebugOpen((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-3.5 text-left text-xs font-semibold text-[#09090B]"
              >
                <span>If this breaks — troubleshooting</span>
                <ChevronDown
                  className={cn('h-4 w-4 text-[#71717A] transition-transform', debugOpen && 'rotate-180')}
                />
              </button>
              {debugOpen && (
                <div className="space-y-3 border-t border-[#E4E4E7] p-5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]" />
                    <input
                      value={debugSearch}
                      onChange={(e) => setDebugSearch(e.target.value)}
                      placeholder="Filter errors..."
                      className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] pl-8 pr-3 text-xs"
                    />
                  </div>
                  {activeLesson.commonErrors
                    .filter((e) =>
                      `${e.error} ${e.fix}`.toLowerCase().includes(debugSearch.trim().toLowerCase())
                    )
                    .map((errItem) => (
                      <div key={errItem.error} className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 text-xs">
                        <p className="font-mono font-semibold text-[#09090B]">{errItem.error}</p>
                        <p className="mt-1 text-[#52525B]">{errItem.fix}</p>
                        <button
                          type="button"
                          onClick={() => {
                            const prompt = `Help me debug "${errItem.error}" while following BrainCells course "${course.title}" — lesson "${activeLesson.title}". Context: ${errItem.fix}`;
                            navigator.clipboard.writeText(prompt).catch(() => {});
                            setCopiedPrompt(true);
                            window.setTimeout(() => setCopiedPrompt(false), 1400);
                          }}
                          className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] font-medium text-[#2563EB] hover:underline"
                        >
                          <Copy className="h-3 w-3" />
                          {copiedPrompt ? 'Prompt copied' : 'Copy debug prompt'}
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* Key Takeaways */}
          <section className="rounded-[16px] border border-[#E4E4E7] bg-[#FAFAFA] p-5 sm:p-6">
            <p className="bc-eyebrow">Key takeaways</p>
            <ul className="mt-3 space-y-2.5 text-sm text-[#18181B]">
              {activeLesson.keyTakeaways.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: course.accent }}
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Completion & Lesson Navigation */}
          <div className="space-y-3 border-y border-[#E4E4E7] py-5">
            {progressError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-[10px] border border-[#DC2626]/30 bg-[#DC2626]/6 px-3 py-2 text-xs text-[#991B1B]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                <span>{progressError}</span>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {isAuthenticated ? (
                <button
                  type="button"
                  disabled={toggling}
                  onClick={() => void toggleComplete()}
                  className={cn(
                    'inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-xs font-medium transition-all active:scale-[0.98]',
                    isCompleted
                      ? 'border border-[#059669]/30 bg-[#059669]/10 text-[#059669] hover:bg-[#059669]/15'
                      : 'bg-[#09090B] text-white hover:bg-[#18181B]'
                  )}
                >
                  {toggling ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : isCompleted ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Circle className="h-4 w-4" />
                  )}
                  <span>{isCompleted ? 'Completed' : 'Mark lesson complete'}</span>
                </button>
              ) : (
                <Link
                  to={loginReturnUrl}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#09090B] px-6 text-xs font-medium text-white hover:bg-[#18181B]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Sign in to save progress
                </Link>
              )}

              <div className="flex items-center gap-2">
                {prevLesson && (
                  <button
                    type="button"
                    onClick={() => selectLesson(prevLesson.slug)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA] sm:flex-none"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                )}
                {nextLesson && (
                  <button
                    type="button"
                    onClick={() => selectLesson(nextLesson.slug)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA] sm:flex-none"
                  >
                    Next <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {isAuthenticated && doneCount >= course.lessons.length && (
              <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-[14px] border border-[#059669]/30 bg-[#059669]/6 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5 text-xs text-[#09090B]">
                  <Award className="h-4 w-4 shrink-0 text-[#059669]" />
                  <span>All {course.lessons.length} lessons complete. Your verified certificate is ready.</span>
                </div>
                <Link
                  to="/certificates"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-medium text-white hover:bg-[#18181B]"
                >
                  Generate certificate
                </Link>
              </div>
            )}
          </div>

          {/* Personal Lesson Notes (Saved to Supabase) */}
          <section className="rounded-[20px] border border-[#E4E4E7] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-[#09090B]">
                  Personal notes
                </h2>
                <p className="mt-0.5 text-xs text-[#71717A]">
                  Private notes for this lesson, tied to your BrainCells ID.
                </p>
              </div>
              {isAuthenticated && (
                <span className="font-mono text-[11px] text-[#71717A]">
                  {noteStatus === 'loading'
                    ? 'Loading…'
                    : noteStatus === 'saving'
                    ? 'Saving…'
                    : noteStatus === 'saved'
                    ? 'Saved to account'
                    : noteStatus === 'error'
                    ? 'Save failed'
                    : 'Auto-saves'}
                </span>
              )}
            </div>

            {isAuthenticated ? (
              <div className="mt-4 space-y-3">
                <Textarea
                  value={noteText}
                  onChange={(e) => handleNoteChange(e.target.value)}
                  disabled={noteStatus === 'loading'}
                  maxLength={8000}
                  rows={5}
                  placeholder="Write your notes, questions, or implementation ideas for this lesson…"
                  className="rounded-[12px] bg-[#FAFAFA] focus:bg-white"
                />
                {noteError && <p className="text-xs text-[#DC2626]">{noteError}</p>}
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] text-[#A1A1AA]">
                    {noteText.length} / 8000
                  </span>
                  <button
                    type="button"
                    disabled={noteStatus === 'saving' || noteStatus === 'loading'}
                    onClick={() => {
                      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
                      void persistNote(noteText);
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#FAFAFA] disabled:opacity-50"
                  >
                    {noteStatus === 'saving' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    Save note
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-[14px] border border-dashed border-[#E4E4E7] bg-[#FAFAFA] p-5 sm:flex-row sm:items-center">
                <p className="text-xs leading-relaxed text-[#52525B]">
                  Sign in with your BrainCells ID to save private notes across devices.
                </p>
                <Link
                  to={loginReturnUrl}
                  className="inline-flex h-9 shrink-0 items-center rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                >
                  Log in
                </Link>
              </div>
            )}
          </section>

          <LessonFeedbackBar
            courseSlug={course.slug}
            lessonSlug={activeLesson.slug}
            lessonTitle={activeLesson.title}
          />
        </article>
      </div>
    </div>
  );
}
