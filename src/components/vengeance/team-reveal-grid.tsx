import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { TEAM_ROSTER, type TeamMember } from '@/content/siteData';
import { cn } from '@/lib/utils';

export type TeamRevealMember = TeamMember;

export interface TeamRevealGridProps
  extends Omit<React.ComponentPropsWithoutRef<'section'>, 'title'> {
  eyebrow?: string;
  title?: string;
  description?: string;
  members?: readonly TeamRevealMember[];
}

const REVEAL_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 28,
};

function PortraitFrame({ member, active }: { member: TeamRevealMember; active: boolean }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.div
      animate={{ scale: active ? 1.015 : 1 }}
      transition={REVEAL_SPRING}
      className={cn(
        'relative aspect-[16/10] w-full overflow-hidden rounded-[20px] border bg-[#F4F4F5] transition-colors duration-200',
        active ? 'border-[#2563EB]/30' : 'border-[#E4E4E7]'
      )}
    >
      {/* Photo slot when available */}
      {member.avatarUrl && !imgFailed ? (
        <img
          src={member.avatarUrl}
          alt={member.name}
          onError={() => setImgFailed(true)}
          className={cn(
            'absolute inset-0 h-full w-full object-cover object-[50%_20%] transition-all duration-300',
            active ? 'grayscale-0 scale-[1.03]' : 'grayscale opacity-85'
          )}
        />
      ) : (
        /* Clean monochrome silhouette bust with centered monogram */
        <div
          className={cn(
            'absolute inset-0 flex items-end justify-center overflow-hidden transition-colors duration-300',
            active ? 'bg-[#2563EB]/12' : 'bg-[#F4F4F5]'
          )}
        >
          <svg
            viewBox="0 0 320 200"
            className="h-full w-full"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
          >
            {/* Head */}
            <circle
              cx="160"
              cy="64"
              r="30"
              className="transition-colors duration-300"
              fill={active ? '#2563EB' : '#D4D4D8'}
            />
            {/* Shoulders / Bust */}
            <path
              d="M62 200C68 142 108 106 160 106C212 106 252 142 258 200H62Z"
              className="transition-colors duration-300"
              fill={active ? '#2563EB' : '#D4D4D8'}
            />
          </svg>
          {/* Centered monogram cleanly inside the bust */}
          <span
            className={cn(
              'pointer-events-none absolute left-1/2 top-[68%] -translate-x-1/2 -translate-y-1/2 font-display text-2xl font-bold tracking-tight transition-colors duration-300',
              active ? 'text-white' : 'text-[#52525B]'
            )}
          >
            {member.monogram}
          </span>
        </div>
      )}

      {/* Subtle Signal Blue highlight wash on hover */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 transition-opacity duration-300',
          active ? 'opacity-100' : 'opacity-0'
        )}
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(37, 99, 235, 0.22), transparent 65%)',
        }}
      />

      {/* Sharp dark bottom scrim revealing description + Portfolio link */}
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-[#09090B]/92 via-[#09090B]/70 to-transparent p-5 pt-14 text-left transition-all duration-300',
          active ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0 md:pointer-events-none'
        )}
      >
        <p className="text-xs leading-relaxed text-[#F4F4F5]">{member.expertise}</p>
        <span className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-white">
          Portfolio <ArrowUpRight className="h-3 w-3" />
        </span>
      </div>
    </motion.div>
  );
}

export function TeamRevealGrid({
  eyebrow = 'ORGANIZATION',
  title = 'Built by BrainCells',
  description = 'The leadership team behind Cliance, Kestrel-126M, Nexora, and Owl.',
  members = TEAM_ROSTER,
  className,
  ...props
}: TeamRevealGridProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section className={cn('mx-auto w-full max-w-6xl px-4 py-14 sm:px-6', className)} {...props}>
      <div className="mb-12 text-center">
        {eyebrow && (
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#71717A]">
            {eyebrow}
          </p>
        )}
        <h2 className="relative mt-3 inline-block font-display text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#09090B]">
          {title}
          <svg
            aria-hidden="true"
            viewBox="0 0 260 14"
            fill="none"
            className="mx-auto mt-2 block h-3 w-full max-w-[260px]"
          >
            <path
              d="M3 10.5C64 4.5 148 3 257 8.5"
              stroke="#DC2626"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </h2>
        {description && (
          <p className="mx-auto mt-3 max-w-[54ch] text-sm leading-relaxed text-[#71717A] sm:text-base">
            {description}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
        {members.map((member) => {
          const isActive = hoveredId === member.id;
          return (
            <a
              key={member.id}
              href={member.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setHoveredId(member.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(member.id)}
              onBlur={() => setHoveredId(null)}
              className="group block rounded-[22px] focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-4"
            >
              <PortraitFrame member={member} active={isActive} />

              {/* Name + Role centered cleanly below each frame */}
              <div className="mt-4 text-center">
                <h3 className="font-display text-base font-semibold tracking-[-0.015em] text-[#09090B]">
                  {member.name}
                </h3>
                <p
                  className={cn(
                    'mt-0.5 text-xs font-medium transition-colors duration-200',
                    isActive ? 'text-[#2563EB]' : 'text-[#71717A]'
                  )}
                >
                  {member.role}
                </p>

                {/* Mobile-only always-visible bio & portfolio cue */}
                <div className="mt-2 md:hidden">
                  <p className="text-xs leading-relaxed text-[#71717A]">{member.expertise}</p>
                  <span className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#2563EB]">
                    Portfolio <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export default TeamRevealGrid;
