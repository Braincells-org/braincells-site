import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function LocalSubNav({
  title,
  accentColor,
  links,
  cta,
}: {
  title: string;
  accentColor?: string;
  links: { label: string; href: string }[];
  cta?: { label: string; to: string; external?: boolean; variant?: 'outline' | 'solid' };
}) {
  const isOutline = (cta?.variant ?? 'outline') === 'outline';
  const ctaClass = cn(
    'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors active:scale-[0.97]',
    isOutline
      ? 'border border-[#E4E4E7] bg-white text-[#09090B] hover:border-[#D4D4D8] hover:bg-[#FAFAFA]'
      : 'bg-[#09090B] text-white hover:bg-[#18181B]'
  );

  return (
    <div className="sticky top-12 z-30 border-b border-[#E4E4E7]/80 bg-white/80 backdrop-blur-xl saturate-150">
      <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          {accentColor && (
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentColor }} />
          )}
          <span className="font-display text-sm font-semibold tracking-tight text-[#09090B]">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-5">
          <nav aria-label={`${title} section navigation`} className="hidden items-center gap-5 sm:flex">
            {links.map((l) =>
              l.href.startsWith('#') ? (
                <a
                  key={l.label}
                  href={l.href}
                  className="text-xs font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
                >
                  {l.label}
                </a>
              ) : (
                <Link
                  key={l.label}
                  to={l.href}
                  className="text-xs font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
                >
                  {l.label}
                </Link>
              )
            )}
          </nav>

          {cta && (
            cta.external ? (
              <a href={cta.to} target="_blank" rel="noopener noreferrer" className={ctaClass}>
                {cta.label}
              </a>
            ) : (
              <Link to={cta.to} className={ctaClass}>
                {cta.label}
              </Link>
            )
          )}
        </div>
      </div>
    </div>
  );
}
