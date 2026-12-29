import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  Printer,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  CertificateTemplate,
  buildLinkedInAddUrl,
  buildReadmeBadgeMarkdown,
  downloadCertificatePng,
  formatIssuedDate,
  getCertificateVerifyUrl,
  type CertificateRecord,
} from '@/components/CertificateTemplate';
import { Badge, Input, Label } from '@/components/ui/primitives';
import { COURSES } from '@/content/courses';
import { useApp } from '@/contexts/AppContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export function VerifyCertificatePage() {
  const { code: routeCode } = useParams<{ code?: string }>();
  const navigate = useNavigate();

  const [query, setQuery] = useState(routeCode ?? '');
  const [loading, setLoading] = useState(Boolean(routeCode));
  const [searched, setSearched] = useState(Boolean(routeCode));
  const [result, setResult] = useState<CertificateRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const clean = (routeCode ?? '').trim().toUpperCase();
    setQuery(clean);
    if (!clean) {
      setResult(null);
      setSearched(false);
      setLoading(false);
      setError(null);
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError('Verification service is not configured on this deployment.');
      setLoading(false);
      setSearched(true);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    setSearched(true);

    supabase
      .rpc('verify_certificate', { p_code: clean })
      .then(({ data, error: rpcErr }) => {
        if (!active) return;
        if (rpcErr) {
          setError('Could not verify certificate right now. Please try again.');
          setResult(null);
        } else {
          const row = Array.isArray(data) ? data[0] : data;
          setResult(row ? (row as CertificateRecord) : null);
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [routeCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim().toUpperCase();
    if (!clean) return;
    navigate(`/verify-certificate/${encodeURIComponent(clean)}`);
  };

  return (
    <div className="min-h-[calc(100vh-3rem)] bg-[#FAFAFA] py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="bc-no-print mx-auto max-w-2xl text-center">
          <p className="bc-eyebrow">Credential Verification</p>
          <h1 className="mt-3 font-display text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#09090B]">
            Verify a BrainCells certificate.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base">
            Enter the certificate ID printed under the credential to confirm its authenticity directly against the BrainCells registry.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="BC-2026-XXXXXXXX"
                className="h-11 rounded-full bg-white pl-10 font-mono text-xs uppercase tracking-wider"
                aria-label="Certificate ID"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#09090B] px-6 text-xs font-medium text-white transition-colors hover:bg-[#18181B]"
            >
              Verify ID
            </button>
          </form>
        </div>

        <div className="mt-12">
          {loading && (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-[#52525B]">
              <Loader2 className="h-4 w-4 animate-spin text-[#09090B]" />
              Checking certificate registry…
            </div>
          )}

          {!loading && error && (
            <div className="mx-auto flex max-w-xl items-center gap-2.5 rounded-[16px] border border-[#DC2626]/30 bg-white p-5 text-xs text-[#991B1B]">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
              <span>{error}</span>
            </div>
          )}

          {!loading && !error && searched && !result && (
            <div className="mx-auto max-w-xl rounded-[20px] border border-[#E4E4E7] bg-white p-8 text-center">
              <XCircle className="mx-auto h-8 w-8 text-[#DC2626]" />
              <h2 className="mt-3 font-display text-lg font-semibold text-[#09090B]">
                Certificate not found
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
                No issued BrainCells credential matches{' '}
                <span className="font-mono font-medium text-[#09090B]">{routeCode}</span>. Check the ID printed beneath the certificate and try again.
              </p>
            </div>
          )}

          {!loading && !error && result && (
            <div className="space-y-8">
              <div className="bc-no-print mx-auto flex max-w-[920px] flex-col justify-between gap-4 rounded-[16px] border border-[#059669]/30 bg-white p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
                  <div>
                    <p className="font-display text-sm font-semibold text-[#09090B]">
                      Authentic BrainCells Credential
                    </p>
                    <p className="mt-0.5 text-xs text-[#52525B]">
                      Awarded to <strong className="text-[#09090B]">{result.recipient_name}</strong> for completing{' '}
                      <strong className="text-[#09090B]">{result.course_title}</strong> ({result.course_duration}) on{' '}
                      {formatIssuedDate(result.issued_at)}.
                    </p>
                  </div>
                </div>
                <Badge className="shrink-0 border-[#059669]/30 bg-[#059669]/10 text-[#059669]">
                  Verified
                </Badge>
              </div>

              <CertificateTemplate cert={result} />

              {(result.live_url || result.repo_url) && (
                <div className="bc-no-print mx-auto flex max-w-[920px] flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#E4E4E7] bg-white p-4 text-xs">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
                    Linked Capstone Project
                  </span>
                  <div className="flex flex-wrap items-center gap-4">
                    {result.live_url && (
                      <a
                        href={result.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline"
                      >
                        Live site <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {result.repo_url && (
                      <a
                        href={result.repo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#09090B] hover:underline"
                      >
                        Repository <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="bc-no-print flex flex-wrap items-center justify-center gap-3">
                <a
                  href={buildLinkedInAddUrl(result)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                >
                  Add to LinkedIn <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                >
                  <Printer className="h-3.5 w-3.5" /> Print / Save PDF
                </button>
                <Link
                  to="/courses"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-[#18181B]"
                >
                  Explore courses
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CertificatesPage() {
  const { isAuthenticated, authLoading, profile } = useApp();

  const [certs, setCerts] = useState<CertificateRecord[]>([]);
  const [doneByCourse, setDoneByCourse] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null);

  const [recipientName, setRecipientName] = useState(profile.displayName || '');
  const [claimingSlug, setClaimingSlug] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [copiedBadge, setCopiedBadge] = useState<string | null>(null);
  const [downloadingCode, setDownloadingCode] = useState<string | null>(null);

  useEffect(() => {
    if (!recipientName && profile.displayName) {
      setRecipientName(profile.displayName);
    }
  }, [profile.displayName, recipientName]);

  useEffect(() => {
    if (!isAuthenticated || !isSupabaseConfigured || !supabase || !profile.id) {
      setCerts([]);
      setDoneByCourse({});
      setSelectedCert(null);
      return;
    }

    let active = true;
    setLoading(true);
    Promise.all([
      supabase
        .from('certificates')
        .select('certificate_code, recipient_name, course_slug, course_title, course_duration, issued_at')
        .eq('user_id', profile.id)
        .order('issued_at', { ascending: false }),
      supabase
        .from('course_progress')
        .select('course_slug, lesson_slug, completed')
        .eq('user_id', profile.id),
    ]).then(([certRes, progRes]) => {
      if (!active) return;
      const list = (certRes.data ?? []) as CertificateRecord[];
      setCerts(list);
      setSelectedCert((prev) => prev ?? list[0] ?? null);

      const seen: Record<string, Set<string>> = {};
      for (const r of progRes.data ?? []) {
        if (!r.completed) continue;
        if (!seen[r.course_slug]) seen[r.course_slug] = new Set();
        seen[r.course_slug].add(r.lesson_slug);
      }
      const counts: Record<string, number> = {};
      for (const [slug, set] of Object.entries(seen)) counts[slug] = set.size;
      setDoneByCourse(counts);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated, profile.id]);

  const handleClaim = async (courseSlug: string) => {
    if (!supabase) return;
    setClaimError(null);
    const trimmed = recipientName.trim();
    if (trimmed.length < 2) {
      setClaimError('Enter your full name as it should appear on the certificate.');
      return;
    }

    setClaimingSlug(courseSlug);
    const { data, error } = await supabase.rpc('issue_certificate', {
      p_course_slug: courseSlug,
      p_recipient_name: trimmed,
    });
    setClaimingSlug(null);

    if (error) {
      setClaimError(error.message || 'Could not generate certificate.');
      return;
    }

    const row = (Array.isArray(data) ? data[0] : data) as CertificateRecord | undefined;
    if (row) {
      setCerts((prev) => [row, ...prev.filter((c) => c.certificate_code !== row.certificate_code)]);
      setSelectedCert(row);
    }
  };

  const handleCopyVerifyLink = (code: string) => {
    navigator.clipboard.writeText(getCertificateVerifyUrl(code)).catch(() => {});
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 1500);
  };

  const handleCopyBadge = (cert: CertificateRecord) => {
    navigator.clipboard.writeText(buildReadmeBadgeMarkdown(cert)).catch(() => {});
    setCopiedBadge(cert.certificate_code);
    window.setTimeout(() => setCopiedBadge(null), 1500);
  };

  const handleDownload = async (cert: CertificateRecord) => {
    setDownloadingCode(cert.certificate_code);
    try {
      await downloadCertificatePng(cert);
    } catch {
      setClaimError('Could not render PNG image. Use Print / Save PDF instead.');
    } finally {
      setDownloadingCode(null);
    }
  };

  const issuedSlugs = new Set(certs.map((c) => c.course_slug));

  return (
    <div className="min-h-[calc(100vh-3rem)] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="bc-no-print flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#71717A] hover:text-[#09090B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to courses
            </Link>
            <h1 className="mt-3 font-display text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#09090B]">
              Certificate Generator
            </h1>
            <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-[#52525B]">
              Complete all lessons in any course to generate a signed BrainCells certificate with a permanent public verification link.
            </p>
          </div>
          <Link
            to="/verify-certificate"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
            Verify a certificate
          </Link>
        </div>

        {!authLoading && !isAuthenticated && (
          <div className="bc-no-print mt-10 flex flex-col items-start justify-between gap-4 rounded-[20px] border border-[#E4E4E7] bg-[#FAFAFA] p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#71717A]" />
              <div>
                <p className="font-display text-sm font-semibold text-[#09090B]">
                  Sign in to generate your certificates
                </p>
                <p className="mt-0.5 text-xs text-[#52525B]">
                  Certificates are issued strictly after server-verified course completion on your BrainCells ID.
                </p>
              </div>
            </div>
            <Link
              to="/login?next=/certificates"
              className="inline-flex h-10 shrink-0 items-center rounded-full bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-[#18181B]"
            >
              Log in
            </Link>
          </div>
        )}

        {isAuthenticated && loading && (
          <div className="flex items-center gap-2 py-12 text-xs text-[#52525B]">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading your credentials…
          </div>
        )}

        {isAuthenticated && !loading && (
          <div className="mt-10 space-y-12">
            {claimError && (
              <div className="bc-no-print flex items-center gap-2 rounded-[12px] border border-[#DC2626]/30 bg-[#DC2626]/6 px-4 py-3 text-xs text-[#991B1B]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{claimError}</span>
              </div>
            )}

            {/* Selected Certificate Preview & Actions */}
            {selectedCert && (
              <section className="rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:p-8">
                <div className="bc-no-print mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-[#09090B]" />
                    <span className="font-display text-sm font-semibold text-[#09090B]">
                      {selectedCert.course_title}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyVerifyLink(selectedCert.certificate_code)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                    >
                      {copiedCode === selectedCert.certificate_code ? (
                        <Check className="h-3.5 w-3.5 text-[#059669]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedCode === selectedCert.certificate_code ? 'Copied link' : 'Copy verify link'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyBadge(selectedCert)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                    >
                      {copiedBadge === selectedCert.certificate_code ? (
                        <Check className="h-3.5 w-3.5 text-[#059669]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedBadge === selectedCert.certificate_code ? 'Copied badge' : 'README badge'}
                    </button>
                    <a
                      href={buildLinkedInAddUrl(selectedCert)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Add to LinkedIn
                    </a>
                    <Link
                      to={`/verify-certificate/${encodeURIComponent(selectedCert.certificate_code)}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Verify page
                    </Link>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                    >
                      <Printer className="h-3.5 w-3.5" /> Print / PDF
                    </button>
                    <button
                      type="button"
                      disabled={downloadingCode === selectedCert.certificate_code}
                      onClick={() => void handleDownload(selectedCert)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-medium text-white hover:bg-[#18181B] disabled:opacity-60"
                    >
                      {downloadingCode === selectedCert.certificate_code ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      Download PNG
                    </button>
                  </div>
                </div>

                <CertificateTemplate cert={selectedCert} />
              </section>
            )}

            {/* Course Eligibility & Claim Controls */}
            <section className="bc-no-print space-y-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#09090B]">
                    Your courses & credentials
                  </h2>
                  <p className="mt-0.5 text-xs text-[#52525B]">
                    Enter the exact name to print when claiming a completed course certificate.
                  </p>
                </div>
                <div className="w-full sm:w-64">
                  <Label htmlFor="cert-name" className="text-[11px] font-medium text-[#52525B]">
                    Name on certificate
                  </Label>
                  <Input
                    id="cert-name"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1 h-9 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {COURSES.map((course) => {
                  const done = doneByCourse[course.slug] ?? 0;
                  const total = course.lessons.length;
                  const complete = done >= total;
                  const issued = certs.find((c) => c.course_slug === course.slug);
                  const pct = Math.round((done / total) * 100);

                  return (
                    <div
                      key={course.slug}
                      className="flex flex-col justify-between rounded-[16px] border border-[#E4E4E7] bg-white p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                            {course.duration}
                          </span>
                          {issued ? (
                            <Badge className="border-[#059669]/30 bg-[#059669]/10 text-[#059669]">
                              Issued
                            </Badge>
                          ) : complete ? (
                            <Badge className="border-[#2563EB]/30 bg-[#2563EB]/10 text-[#2563EB]">
                              Ready to claim
                            </Badge>
                          ) : (
                            <Badge>
                              {done}/{total} done
                            </Badge>
                          )}
                        </div>
                        <h3 className="mt-2 font-display text-base font-semibold text-[#09090B]">
                          {course.title}
                        </h3>
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
                          <div
                            className="h-full rounded-full bg-[#059669] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 pt-2">
                        {issued ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCert(issued);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-4 text-xs font-medium text-[#09090B] hover:bg-white"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                            View certificate ({issued.certificate_code})
                          </button>
                        ) : complete && !issuedSlugs.has(course.slug) ? (
                          <button
                            type="button"
                            disabled={claimingSlug === course.slug}
                            onClick={() => void handleClaim(course.slug)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-medium text-white hover:bg-[#18181B] disabled:opacity-60"
                          >
                            {claimingSlug === course.slug ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Award className="h-3.5 w-3.5" />
                            )}
                            Generate certificate
                          </button>
                        ) : (
                          <Link
                            to={`/courses/${course.slug}`}
                            className="inline-flex h-9 items-center rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                          >
                            Continue course
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
