import React, { useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProfileCardProps {
  /** 'light' for white pass (default, e.g., /products/cliance); 'pro' for Deep Obsidian Apple Card pass */
  variant?: 'light' | 'pro';
  name?: string;
  title?: string;
  handle?: string;
  /** Optional eyebrow pill label (e.g., 'UI/UX Designers') */
  categoryBadge?: string;
  /** Optional verified pill label (e.g., 'Cliance Verified') */
  verifiedBadge?: string;
  /** Optional geometric icon rendered inside a crisp small badge */
  icon?: React.ReactNode;
  /** Optional skill/metadata chips */
  tags?: string[];
  /** Optional clean avatar image/initials (used on /u/@handle & /dashboard/profile) */
  avatarUrl?: string;
  initials?: string;
  accentColor?: string;
  status?: string;
  statusColor?: string;
  contactText?: string;
  contactHref?: string;
  onContactClick?: () => void;
  className?: string;
}

const SPRING = { stiffness: 280, damping: 28, mass: 0.8 };

export default function ProfileCard({
  variant = 'light',
  name = 'BrainCells Member',
  title = 'Builder',
  handle = 'braincells',
  categoryBadge,
  verifiedBadge,
  icon,
  tags,
  avatarUrl,
  initials,
  accentColor = '#6366F1',
  status = 'Active',
  statusColor = '#059669',
  contactText = 'Open',
  contactHref,
  onContactClick,
  className,
}: ProfileCardProps) {
  const reduce = useReducedMotion();
  const [glare, setGlare] = useState({ x: 50, y: 30, active: false });
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, SPRING);
  const rotateY = useSpring(rawRy, SPRING);

  const isPro = variant === 'pro';
  const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rawRx.set((0.5 - py) * 12); // ±6deg
    rawRy.set((px - 0.5) * 12); // ±6deg
    setGlare({ x: px * 100, y: py * 100, active: true });
  };

  const onLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    setGlare((g) => ({ ...g, active: false }));
  };

  const ctaContent = (
    <>
      <span>{contactText}</span>
      <ArrowUpRight className="h-3.5 w-3.5" />
    </>
  );

  const ctaClass = cn(
    'inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium transition-transform active:scale-[0.97]',
    isPro
      ? 'bg-white text-[#09090B] hover:bg-[#FAFAFA]'
      : 'bg-[#09090B] text-white hover:bg-[#18181B]'
  );

  return (
    <div
      className={cn('w-full max-w-[380px] [perspective:1000px]', className)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <motion.div
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={cn(
          'relative flex h-full flex-col justify-between overflow-hidden rounded-[20px] border transition-colors duration-200 will-change-transform',
          isPro
            ? 'border-[#27272A] bg-[#09090B] text-white hover:border-[#3F3F46]'
            : 'border-[#E4E4E7] bg-white text-[#09090B] hover:border-[#D4D4D8]'
        )}
      >
        {/* Whisper-light specular sheen (no neon, no rainbow) */}
        {!reduce && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
            style={{
              opacity: glare.active ? (isPro ? 0.12 : 0.14) : 0,
              background: isPro
                ? `radial-gradient(280px circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.9), transparent 62%)`
                : `radial-gradient(260px circle at ${glare.x}% ${glare.y}%, ${accentColor}33, transparent 65%)`,
            }}
          />
        )}

        {/* Subtle top edge glint on Pro pass */}
        {isPro && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />
        )}

        {/* Top & Middle Content */}
        <div className="relative z-20 p-5">
          {/* Header badges / icon row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {icon ? (
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-[10px] border',
                    isPro ? 'border-[#27272A] bg-[#18181B] text-white' : 'border-[#E4E4E7] bg-[#FAFAFA]'
                  )}
                  style={!isPro ? { color: accentColor } : undefined}
                >
                  {icon}
                </span>
              ) : avatarUrl || initials ? (
                avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name}
                    className={cn(
                      'h-11 w-11 rounded-full border object-cover',
                      isPro ? 'border-[#27272A]' : 'border-[#E4E4E7]'
                    )}
                  />
                ) : (
                  <span
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-full border font-mono text-xs font-semibold',
                      isPro
                        ? 'border-[#27272A] bg-[#18181B] text-white'
                        : 'border-[#E4E4E7] bg-[#09090B] text-white'
                    )}
                  >
                    {initials}
                  </span>
                )
              ) : null}

              {categoryBadge && (
                <span
                  className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider"
                  style={
                    isPro
                      ? { borderColor: '#3F3F46', backgroundColor: '#18181B', color: '#E4E4E7' }
                      : {
                          borderColor: `${accentColor}38`,
                          backgroundColor: `${accentColor}12`,
                          color: accentColor,
                        }
                  }
                >
                  {categoryBadge}
                </span>
              )}
            </div>

            {verifiedBadge && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium',
                  isPro
                    ? 'border-[#059669]/40 bg-[#059669]/15 text-[#34D399]'
                    : 'border-[#059669]/25 bg-[#059669]/8 text-[#059669]'
                )}
              >
                <ShieldCheck className="h-3 w-3" />
                {verifiedBadge}
              </span>
            )}
          </div>

          {/* Identity Title & Description */}
          <div className="mt-5">
            <h3 className={cn('font-display text-xl font-semibold tracking-[-0.025em]', isPro ? 'text-white' : 'text-[#09090B]')}>
              {name}
            </h3>
            <p className={cn('mt-1.5 text-sm leading-relaxed', isPro ? 'text-[#A1A1AA]' : 'text-[#71717A]')}>
              {title}
            </p>
          </div>

          {/* Structured Skill / Capability Chips */}
          {tags && tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-[11px] font-medium',
                    isPro
                      ? 'border-[#27272A] bg-[#18181B] text-[#E4E4E7]'
                      : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#18181B]'
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Clean Footer Strip */}
        <div
          className={cn(
            'relative z-20 flex items-center justify-between gap-3 border-t px-5 py-3.5',
            isPro
              ? 'border-[#27272A] bg-[#111113]'
              : 'border-[#E4E4E7] bg-[#FAFAFA]'
          )}
        >
          <div className="min-w-0">
            <p className={cn('truncate font-mono text-xs font-medium', isPro ? 'text-white' : 'text-[#09090B]')}>
              {cleanHandle}
            </p>
            <p className={cn('mt-0.5 flex items-center gap-1.5 text-[11px]', isPro ? 'text-[#A1A1AA]' : 'text-[#71717A]')}>
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: statusColor }} />
              <span className="truncate">{status}</span>
            </p>
          </div>

          {contactHref ? (
            <a
              href={contactHref}
              target={contactHref.startsWith('http') ? '_blank' : undefined}
              rel={contactHref.startsWith('http') ? 'noopener noreferrer' : undefined}
              className={ctaClass}
            >
              {ctaContent}
            </a>
          ) : (
            <button type="button" onClick={onContactClick} className={ctaClass}>
              {ctaContent}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
