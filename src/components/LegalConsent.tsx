import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { BrainCellsLogo } from '@/components/BrandLogo';
import LatticeLoader from '@/components/reactbits/LatticeLoader';
import { LEGAL_VERSIONS } from '@/content/company';
import { useApp } from '@/contexts/AppContext';
import { checkLegalAcceptance, recordLegalAcceptance } from '@/lib/legal';

export function LegalConsentCheckbox({
  id,
  checked,
  onChange,
  error,
  disabled = false,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string | null;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="flex cursor-pointer items-start gap-2.5 text-left text-xs leading-relaxed text-[#52525B]"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={Boolean(error)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#D4D4D8] accent-[#09090B]"
        />
        <span>
          I have read and agree to the{' '}
          <a
            href="/legal/terms"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="font-medium text-[#09090B] underline decoration-[#D4D4D8] underline-offset-2 hover:text-[#2563EB] hover:decoration-[#2563EB]"
          >
            Terms of Service
          </a>{' '}
          and{' '}
          <a
            href="/legal/privacy"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="font-medium text-[#09090B] underline decoration-[#D4D4D8] underline-offset-2 hover:text-[#2563EB] hover:decoration-[#2563EB]"
          >
            Privacy Policy
          </a>
          .
        </span>
      </label>
      {error && (
        <p role="alert" className="text-xs text-[#DC2626]">
          {error}
        </p>
      )}
    </div>
  );
}

export function LegalAcceptanceGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, profile, signOut } = useApp();
  const navigate = useNavigate();
  const [state, setState] = useState<'loading' | 'accepted' | 'required' | 'unavailable'>('loading');
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const runCheck = useCallback(async () => {
    if (!isAuthenticated) {
      setState('accepted');
      return;
    }
    setState('loading');
    setServiceError(null);
    const res = await checkLegalAcceptance();
    if (res.status === 'accepted') {
      setState('accepted');
    } else if (res.status === 'required') {
      setAgreed(false);
      setState('required');
    } else {
      setServiceError(res.error);
      setState('unavailable');
    }
  }, [isAuthenticated, profile.id]);

  useEffect(() => {
    void runCheck();
  }, [runCheck]);

  if (!isAuthenticated || state === 'accepted') {
    return <>{children}</>;
  }

  if (state === 'loading') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FAFAFA]">
        <LatticeLoader label="Checking policy acceptance…" showTimer={false} color="#09090B" />
      </div>
    );
  }

  const handleAccept = async () => {
    setValidationError(null);
    setServiceError(null);
    if (!agreed) {
      setValidationError('Please confirm that you agree to the Terms of Service and Privacy Policy.');
      return;
    }
    setSubmitting(true);
    const res = await recordLegalAcceptance('gate');
    setSubmitting(false);
    if (!res.ok) {
      setServiceError(res.error || 'Could not record your acceptance. Please try again.');
      return;
    }
    await runCheck();
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <div className="flex min-h-[calc(100vh-3rem)] items-center justify-center bg-[#FAFAFA] px-4 py-12 sm:py-16">
      <div className="w-full max-w-[440px] rounded-[24px] border border-[#E4E4E7] bg-white p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrainCellsLogo size={38} variant="dark-badge" />
          <h1 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">
            {state === 'unavailable' ? 'Policy verification unavailable' : 'Review updated policies'}
          </h1>
          <p className="mt-1.5 max-w-[36ch] text-xs leading-relaxed text-[#52525B]">
            {state === 'unavailable'
              ? serviceError || 'We could not verify your legal acceptance status right now.'
              : `Before continuing, please read and accept our Terms of Service (${LEGAL_VERSIONS.terms}) and Privacy Policy (${LEGAL_VERSIONS.privacy}).`}
          </p>
        </div>

        {state === 'required' ? (
          <div className="mt-6 space-y-5">
            {serviceError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[12px] border border-[#DC2626]/30 bg-[#DC2626]/6 p-3 text-xs text-[#991B1B]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                <span>{serviceError}</span>
              </div>
            )}

            <div className="rounded-[14px] border border-[#E4E4E7] bg-[#FAFAFA] p-4">
              <LegalConsentCheckbox
                id="gate-legal-consent"
                checked={agreed}
                disabled={submitting}
                error={validationError}
                onChange={(val) => {
                  setAgreed(val);
                  if (val) setValidationError(null);
                }}
              />
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleAccept()}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#09090B] text-sm font-medium text-white transition-all hover:bg-[#18181B] active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                <span>{submitting ? 'Saving acceptance…' : 'Accept & Continue'}</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSignOut()}
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white text-xs font-medium text-[#52525B] transition-colors hover:bg-[#FAFAFA] hover:text-[#09090B]"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => void runCheck()}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#09090B] text-sm font-medium text-white hover:bg-[#18181B]"
            >
              <RefreshCw className="h-4 w-4" /> Retry check
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white text-xs font-medium text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#09090B]"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
