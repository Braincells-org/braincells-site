import React, { useState } from 'react';
import { CheckCircle2, Loader2, Mail, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Textarea } from '@/components/ui/primitives';
import { COMPANY } from '@/content/company';
import { useApp } from '@/contexts/AppContext';

export function LessonFeedbackBar({
  courseSlug,
  lessonSlug,
  lessonTitle,
}: {
  courseSlug: string;
  lessonSlug: string;
  lessonTitle: string;
}) {
  const { isAuthenticated, createTicket } = useApp();
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const mailtoHref = `mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(
    `Broken Step Report: ${courseSlug} / ${lessonTitle}`
  )}&body=${encodeURIComponent(
    `Course: ${courseSlug}\nLesson: ${lessonSlug} (${lessonTitle})\n\nIssue:\n${note || '[describe what broke]'}`
  )}`;

  const submitReport = async () => {
    if (!note.trim()) {
      setErr('Add a quick note about what broke or feels unclear.');
      return;
    }
    setBusy(true);
    setErr(null);
    const res = await createTicket(
      `Lesson issue: ${lessonTitle}`,
      'Courses',
      note.trim(),
      { course_slug: courseSlug, lesson_slug: lessonSlug, pathname: `/courses/${courseSlug}` }
    );
    setBusy(false);
    if (res.ok) {
      setSent(true);
      setNote('');
    } else {
      setErr(res.error || 'Could not submit report.');
    }
  };

  return (
    <div className="rounded-[16px] border border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xs font-semibold text-[#09090B]">
            Was this step clear?
          </p>
          <p className="text-[11px] text-[#71717A]">
            Report a broken step, typo, or outdated command.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setVote('up');
              setSent(false);
            }}
            aria-label="Step worked cleanly"
            className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors ${
              vote === 'up'
                ? 'border-[#059669]/40 bg-[#059669]/10 text-[#059669]'
                : 'border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B]'
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" /> Worked
          </button>
          <button
            type="button"
            onClick={() => {
              setVote('down');
              setSent(false);
            }}
            aria-label="Report a broken step"
            className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors ${
              vote === 'down'
                ? 'border-[#D97706]/40 bg-[#FFFBEB] text-[#92400E]'
                : 'border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B]'
            }`}
          >
            <ThumbsDown className="h-3.5 w-3.5" /> Report issue
          </button>
        </div>
      </div>

      {vote === 'up' && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#059669]">
          <CheckCircle2 className="h-3.5 w-3.5" /> Glad it worked cleanly.
        </p>
      )}

      {vote === 'down' && (
        <div className="mt-3 space-y-2.5 border-t border-[#E4E4E7] pt-3">
          <Textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Which command or step failed?"
            className="rounded-[10px] bg-white text-xs"
          />
          {err && <p className="text-[11px] text-[#DC2626]">{err}</p>}
          {sent ? (
            <p className="inline-flex items-center gap-1.5 text-xs text-[#059669]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Saved to your support tickets.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {isAuthenticated ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submitReport()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#09090B] px-3.5 text-[11px] font-medium text-white disabled:opacity-50"
                >
                  {busy && <Loader2 className="h-3 w-3 animate-spin" />}
                  Submit report
                </button>
              ) : (
                <a
                  href={mailtoHref}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#09090B] px-3.5 text-[11px] font-medium text-white"
                >
                  <Mail className="h-3 w-3" /> Email report
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
