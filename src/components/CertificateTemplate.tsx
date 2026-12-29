import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { BrainCellsLogo } from '@/components/BrandLogo';

export interface CertificateRecord {
  certificate_code: string;
  recipient_name: string;
  course_slug: string;
  course_title: string;
  course_duration: string;
  issued_at: string;
  live_url?: string | null;
  repo_url?: string | null;
}

export function buildLinkedInAddUrl(cert: CertificateRecord): string {
  const issued = new Date(cert.issued_at);
  const year = Number.isNaN(issued.getTime()) ? new Date().getUTCFullYear() : issued.getUTCFullYear();
  const month = Number.isNaN(issued.getTime()) ? new Date().getUTCMonth() + 1 : issued.getUTCMonth() + 1;
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: `${cert.course_title} — BrainCells`,
    organizationName: 'BrainCells',
    issueYear: String(year),
    issueMonth: String(month),
    certUrl: getCertificateVerifyUrl(cert.certificate_code),
    certId: cert.certificate_code,
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

export function buildReadmeBadgeMarkdown(cert: CertificateRecord): string {
  const url = getCertificateVerifyUrl(cert.certificate_code);
  const label = encodeURIComponent(`BrainCells Verified-${cert.certificate_code}`);
  return `[![BrainCells Verified ${cert.certificate_code}](https://img.shields.io/badge/${label}-09090B?style=flat-square)](${url})`;
}

export function getVerifyBaseUrl(): string {
  const envUrl = import.meta.env.VITE_SITE_URL;
  if (typeof envUrl === 'string' && envUrl.startsWith('http')) {
    return envUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return 'https://braincells-org.pages.dev';
}

export function getCertificateVerifyUrl(code: string): string {
  return `${getVerifyBaseUrl()}/verify-certificate/${encodeURIComponent(code)}`;
}

export function formatIssuedDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

const LOGO_SVG_DATA_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect x="4" y="4" width="92" height="92" rx="26" fill="#09090B"/><g transform="translate(8 6) scale(0.84)"><path d="M42 78C42 66 47 59 50 55C45 50 38 46 31 46M49 54C56 46 61 36 62 28M52 55C59 52 67 55 72 60M49 54C46 47 41 42 36 39M54 50C61 45 68 42 74 43M39 78C38 69 34 65 27 65C17 65 13 55 16 46C18 40 23 36 29 35C31 24 41 18 52 20C57 21 61 25 60 33M66 28C74 28 80 35 79 44C86 48 87 60 80 67C74 73 64 73 56 72C52 72 48 75 46 79" stroke="#FFFFFF" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="54" r="7" fill="#FFFFFF"/><circle cx="30" cy="46" r="5.2" fill="#FFFFFF"/><circle cx="36" cy="37" r="4.8" fill="#FFFFFF"/><circle cx="62" cy="25" r="5.2" fill="#FFFFFF"/><circle cx="74" cy="61" r="5.2" fill="#FFFFFF"/></g></svg>`
)}`;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function downloadCertificatePng(cert: CertificateRecord): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const W = 2400;
  const H = 1700;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported in this browser.');

  // Background cardstock
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Subtle corner grid texture dots
  ctx.fillStyle = '#E4E4E7';
  for (let y = 120; y < H - 180; y += 72) {
    for (let x = 120; x < W - 120; x += 72) {
      if (x < 340 || x > W - 340 || y < 280 || y > H - 360) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  // Outer obsidian frame
  ctx.strokeStyle = '#09090B';
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, W - 112, H - 208);

  // Inner subtle hairline frame
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 2;
  ctx.strokeRect(86, 86, W - 172, H - 268);

  // Corner crosshairs
  ctx.strokeStyle = '#09090B';
  ctx.lineWidth = 3;
  const ticks = [
    [86, 86],
    [W - 86, 86],
    [86, H - 182],
    [W - 86, H - 182],
  ];
  for (const [tx, ty] of ticks) {
    ctx.beginPath();
    ctx.moveTo(tx - 16, ty);
    ctx.lineTo(tx + 16, ty);
    ctx.moveTo(tx, ty - 16);
    ctx.lineTo(tx, ty + 16);
    ctx.stroke();
  }

  // Top bar: logo + brand + certificate ID
  const [logoImg, sigImg] = await Promise.all([
    loadImage(LOGO_SVG_DATA_URL),
    loadImage('/brand/founder-signature.png'),
  ]);

  ctx.drawImage(logoImg, 150, 146, 84, 84);
  ctx.fillStyle = '#09090B';
  ctx.font = '700 44px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('BrainCells', 256, 180);
  ctx.fillStyle = '#71717A';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('INDEPENDENT SOFTWARE & AI LAB', 258, 218);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#059669';
  ctx.font = '600 21px "JetBrains Mono", monospace';
  ctx.fillText('VERIFIED CREDENTIAL', W - 150, 174);
  ctx.fillStyle = '#52525B';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText(`ID: ${cert.certificate_code}`, W - 150, 214);

  // Horizontal divider under header
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 286);
  ctx.lineTo(W - 150, 286);
  ctx.stroke();

  // Center certificate body
  ctx.textAlign = 'center';
  ctx.fillStyle = '#71717A';
  ctx.font = '500 26px "JetBrains Mono", monospace';
  ctx.fillText('CERTIFICATE OF COMPLETION', W / 2, 420);

  ctx.fillStyle = '#52525B';
  ctx.font = '400 34px "Inter", system-ui, sans-serif';
  ctx.fillText('This certifies that', W / 2, 515);

  // Recipient name (scaled to fit cleanly)
  let nameSize = 112;
  ctx.font = `700 ${nameSize}px "Plus Jakarta Sans", "Inter", system-ui, sans-serif`;
  while (ctx.measureText(cert.recipient_name).width > W - 380 && nameSize > 58) {
    nameSize -= 4;
    ctx.font = `700 ${nameSize}px "Plus Jakarta Sans", "Inter", system-ui, sans-serif`;
  }
  ctx.fillStyle = '#09090B';
  ctx.fillText(cert.recipient_name, W / 2, 640);

  // Subtle underline beneath name
  ctx.strokeStyle = '#09090B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 420, 718);
  ctx.lineTo(W / 2 + 420, 718);
  ctx.stroke();

  ctx.fillStyle = '#52525B';
  ctx.font = '400 32px "Inter", system-ui, sans-serif';
  ctx.fillText('has completed all required modules and checkpoints for', W / 2, 800);

  // Course title wrapped cleanly
  ctx.fillStyle = '#09090B';
  ctx.font = '700 58px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
  const titleLines = wrapCanvasText(ctx, cert.course_title, W - 460);
  let y = 895;
  for (const line of titleLines.slice(0, 2)) {
    ctx.fillText(line, W / 2, y);
    y += 72;
  }

  // Duration pill
  const pillLabel = `DURATION: ${cert.course_duration.toUpperCase()}`;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  const pillW = ctx.measureText(pillLabel).width + 64;
  const pillX = (W - pillW) / 2;
  const pillY = y + 18;
  ctx.fillStyle = '#FAFAFA';
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, 56, 28);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#18181B';
  ctx.textBaseline = 'middle';
  ctx.fillText(pillLabel, W / 2, pillY + 29);

  // Bottom signature row
  const rowY = 1320;
  // Left: Issue date
  ctx.textAlign = 'left';
  ctx.fillStyle = '#09090B';
  ctx.font = '600 32px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
  ctx.fillText(formatIssuedDate(cert.issued_at), 160, rowY - 12);
  ctx.strokeStyle = '#D4D4D8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, rowY + 28);
  ctx.lineTo(620, rowY + 28);
  ctx.stroke();
  ctx.fillStyle = '#71717A';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('DATE OF COMPLETION', 160, rowY + 62);

  // Center seal
  ctx.save();
  ctx.translate(W / 2, rowY - 8);
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#09090B';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#09090B';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('BRAINCELLS', 0, -8);
  ctx.fillStyle = '#059669';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('VERIFIED', 0, 18);
  ctx.restore();

  // Right: Founder signature + name
  const sigMaxW = 390;
  const sigAspect = sigImg.height / sigImg.width;
  const sigW = sigMaxW;
  const sigH = sigMaxW * sigAspect;
  const sigX = W - 160 - sigW;
  const sigY = rowY + 22 - sigH;
  ctx.drawImage(sigImg, sigX, sigY, sigW, sigH);

  ctx.strokeStyle = '#D4D4D8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W - 620, rowY + 28);
  ctx.lineTo(W - 160, rowY + 28);
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#09090B';
  ctx.font = '600 28px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
  ctx.fillText('Prakhar Verma', W - 160, rowY + 62);
  ctx.fillStyle = '#71717A';
  ctx.font = '500 19px "JetBrains Mono", monospace';
  ctx.fillText('CEO & FOUNDER, BRAINCELLS', W - 160, rowY + 94);

  // Printed verification link directly under the certificate frame
  const verifyUrl = getCertificateVerifyUrl(cert.certificate_code);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#71717A';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(`Verify this certificate online: ${verifyUrl}`, W / 2, H - 84);

  const link = document.createElement('a');
  link.download = `braincells-certificate-${cert.certificate_code}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function CertificateTemplate({
  cert,
  compact = false,
}: {
  cert: CertificateRecord;
  compact?: boolean;
}) {
  const verifyUrl = getCertificateVerifyUrl(cert.certificate_code);

  return (
    <div className="bc-certificate-print-wrap mx-auto w-full max-w-[920px]">
      {/* Main Certificate Card */}
      <div className="relative overflow-hidden border-[1.5px] border-[#09090B] bg-white p-3 sm:p-5">
        <div className="relative flex flex-col justify-between border border-[#E4E4E7] bg-white px-6 py-8 sm:px-12 sm:py-12">
          {/* Corner Crosshairs */}
          <span className="pointer-events-none absolute -top-2 -left-2 font-mono text-xs text-[#09090B]">+</span>
          <span className="pointer-events-none absolute -top-2 -right-2 font-mono text-xs text-[#09090B]">+</span>
          <span className="pointer-events-none absolute -bottom-2 -left-2 font-mono text-xs text-[#09090B]">+</span>
          <span className="pointer-events-none absolute -bottom-2 -right-2 font-mono text-xs text-[#09090B]">+</span>

          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-5 sm:pb-6">
            <div className="flex items-center gap-3">
              <BrainCellsLogo size={compact ? 28 : 34} variant="dark-badge" />
              <div className="text-left">
                <p className="font-display text-base font-semibold leading-none tracking-tight text-[#09090B] sm:text-lg">
                  BrainCells
                </p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-[#71717A] sm:text-[10px]">
                  Independent Software & AI Lab
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#059669]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Credential
              </span>
              <p className="mt-1 font-mono text-[11px] font-medium tabular-nums text-[#52525B]">
                ID: {cert.certificate_code}
              </p>
            </div>
          </div>

          {/* Body */}
          <div className={compact ? 'py-8 text-center' : 'py-10 text-center sm:py-14'}>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#71717A] sm:text-[11px]">
              Certificate of Completion
            </p>
            <p className="mt-4 text-xs text-[#52525B] sm:text-sm">This certifies that</p>

            <h2
              className={
                compact
                  ? 'mx-auto mt-3 max-w-xl border-b-[1.5px] border-[#09090B] pb-3 font-display text-2xl font-bold tracking-[-0.03em] text-[#09090B] sm:text-4xl'
                  : 'mx-auto mt-3 max-w-2xl border-b-[1.5px] border-[#09090B] pb-3 font-display text-3xl font-bold tracking-[-0.035em] text-[#09090B] sm:text-5xl'
              }
            >
              {cert.recipient_name}
            </h2>

            <p className="mt-5 text-xs text-[#52525B] sm:text-sm">
              has completed all required modules and checkpoints for
            </p>
            <h3
              className={
                compact
                  ? 'mx-auto mt-2.5 max-w-xl font-display text-lg font-semibold tracking-[-0.025em] text-[#09090B] sm:text-2xl'
                  : 'mx-auto mt-2.5 max-w-xl font-display text-xl font-semibold tracking-[-0.025em] text-[#09090B] sm:text-3xl'
              }
            >
              {cert.course_title}
            </h3>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#18181B]">
              <CheckCircle2 className="h-3 w-3 text-[#059669]" />
              Duration: {cert.course_duration}
            </div>
          </div>

          {/* Signature & Issue Row */}
          <div className="grid grid-cols-1 items-end gap-8 border-t border-[#E4E4E7] pt-6 sm:grid-cols-3 sm:gap-4">
            <div className="text-left">
              <p className="font-display text-sm font-semibold text-[#09090B]">
                {formatIssuedDate(cert.issued_at)}
              </p>
              <div className="mt-2 h-px w-full max-w-[190px] bg-[#D4D4D8]" />
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[#71717A]">
                Date of Completion
              </p>
            </div>

            <div className="hidden justify-center sm:flex">
              <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full border border-dashed border-[#09090B] text-center ring-4 ring-[#FAFAFA]">
                <span className="font-mono text-[7px] font-bold tracking-[0.14em] text-[#09090B]">
                  BRAINCELLS
                </span>
                <span className="font-mono text-[6px] font-semibold uppercase tracking-[0.14em] text-[#059669]">
                  Verified
                </span>
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end">
              <img
                src="/brand/founder-signature.png"
                alt="Signature of Prakhar Verma, CEO & Founder"
                className="mb-1 h-12 w-auto object-contain select-none sm:h-14"
                draggable={false}
              />
              <div className="h-px w-full max-w-[200px] bg-[#D4D4D8]" />
              <p className="mt-1.5 font-display text-xs font-semibold text-[#09090B]">
                Prakhar Verma
              </p>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#71717A]">
                CEO & Founder, BrainCells
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Link Printed Directly Under the Certificate */}
      <div className="mt-3 flex flex-col items-center justify-between gap-2 px-1 text-center font-mono text-[10px] text-[#52525B] sm:flex-row sm:text-left sm:text-[11px]">
        <span>Verify this certificate online:</span>
        <Link
          to={`/verify-certificate/${encodeURIComponent(cert.certificate_code)}`}
          className="break-all font-medium text-[#09090B] underline decoration-[#D4D4D8] underline-offset-4 transition-colors hover:text-[#2563EB] hover:decoration-[#2563EB]"
        >
          {verifyUrl}
        </Link>
      </div>
    </div>
  );
}
