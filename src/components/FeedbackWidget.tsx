import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Loader2, Mail, MessageSquare, X } from 'lucide-react';
import { Textarea } from '@/components/ui/primitives';
import { COMPANY } from '@/content/company';
import { useApp } from '@/contexts/AppContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export function FeedbackWidget() {
  const { isAuthenticated, profile } = useApp();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sent' | 'error'>('idle');
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const mailtoHref = `mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(
    `BrainCells Feedback (${location.pathname})`
  )}&body=${encodeURIComponent(`${note}\n\nRoute: ${location.pathname}`)}`;

  const submit = async () => {
    const trimmed = note.trim();
    if (!trimmed) return;
    if (!isAuthenticated || !isSupabaseConfigured || !supabase || !profile.id) return;
    setSending(true);
    setErrMsg(null);
    const { error } = await supabase.from('support_tickets').insert({
      user_id: profile.id,
      subject: `Feedback: ${location.pathname}`,
      category: 'Feedback',
      message: trimmed,
      metadata: { pathname: location.pathname, userAgent: navigator.userAgent.slice(0, 180) },
    });
    setSending(false);
    if (error) {
      // Fallback gracefully if metadata column isn't migrated yet
      const retry = await supabase.from('support_tickets').insert({
        user_id: profile.id,
        subject: `Feedback: ${location.pathname}`,
        category: 'Feedback',
        message: `${trimmed}\n\n[Route: ${location.pathname}]`,
      });
      if (retry.error) {
        setStatus('error');
        setErrMsg('Could not submit feedback right now. Use email instead.');
        return;
      }
    }
    setStatus('sent');
    setNote('');
  };

  return (
    <div className="bc-no-print fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className="mb-3 w-[300px] rounded-[18px] border border-[#E4E4E7] bg-white p-4 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-semibold text-[#09090B]">
                Send feedback
              </span>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setStatus('idle');
                  setErrMsg(null);
                }}
                aria-label="Close feedback"
                className="rounded p-1 text-[#71717A] hover:text-[#09090B]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1 font-mono text-[10px] text-[#71717A]">
              Attached route: {location.pathname}
            </p>
            <Textarea
              rows={3}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (status !== 'idle') setStatus('idle');
              }}
              placeholder="Spotted a bug or have a suggestion?"
              className="mt-2.5 rounded-[10px] text-xs"
            />
            {errMsg && <p className="mt-1.5 text-[11px] text-[#DC2626]">{errMsg}</p>}
            {status === 'sent' && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#059669]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Logged in your support tickets.
              </p>
            )}
            <div className="mt-3 flex items-center justify-end gap-2">
              {isAuthenticated && isSupabaseConfigured ? (
                <button
                  type="button"
                  disabled={sending || !note.trim()}
                  onClick={() => void submit()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#09090B] px-3.5 text-[11px] font-medium text-white disabled:opacity-50"
                >
                  {sending && <Loader2 className="h-3 w-3 animate-spin" />}
                  Submit ticket
                </button>
              ) : (
                <a
                  href={mailtoHref}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#09090B] px-3.5 text-[11px] font-medium text-white"
                >
                  <Mail className="h-3 w-3" /> Email feedback
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open feedback drawer"
        className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white/95 px-4 text-xs font-medium text-[#09090B] shadow-sm backdrop-blur-md transition-colors hover:border-[#09090B]"
      >
        <MessageSquare className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Feedback</span>
      </button>
    </div>
  );
}
