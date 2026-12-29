import React from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { GithubLogo } from '@/components/vengeance/github-logo';
import StrokeText from '@/components/reactbits/StrokeText';
import { BrainCellsLogo } from '@/components/BrandLogo';
import { GITHUB_ORG_URL } from '@/lib/supabase';

const FOOTER_COLUMNS = [
  {
    title: 'Products',
    links: [
      ['Cliance', '/products/cliance'],
      ['Kestrel-126M', '/products/kestrel'],
      ['Nexora', '/products/nexora'],
      ['Owl', '/products/owl'],
      ['Pricing', '/pricing'],
    ],
  },
  {
    title: 'Lab',
    links: [
      ['Courses', '/courses'],
      ['Certificates', '/certificates'],
      ['Verify Credential', '/verify-certificate'],
      ['Research', '/research'],
      ['Docs', '/docs'],
      ['About', '/about'],
      ['Careers', '/#careers'],
      ['Brand Kit', '/brand'],
    ],
  },
  {
    title: 'Trust',
    links: [
      ['Security', '/security'],
      ['Status', '/status'],
      ['Support', '/support'],
      ['Contact', '/contact'],
      ['Privacy', '/legal/privacy'],
      ['Terms', '/legal/terms'],
      ['Refunds', '/legal/refunds'],
      ['Delivery', '/legal/delivery'],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-8 w-full overflow-hidden rounded-t-[32px] bg-[#09090B] text-[#FAFAFA]">
      {/* Top 12-Column Architectural Hairline Grid */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 border-b border-[#27272A] lg:grid-cols-12">
        {/* Left Brand Column */}
        <div className="flex flex-col justify-between gap-8 border-b border-[#27272A] p-8 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-12">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <BrainCellsLogo size={26} variant="light-mark" />
              <span className="font-display text-base font-semibold tracking-tight text-white">
                BrainCells
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A1A1AA]">
              Independent software and AI lab behind Cliance, Kestrel-126M, Nexora, and Owl.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/status"
              className="inline-flex items-center gap-2 rounded-full border border-[#27272A] bg-[#18181B]/70 px-3 py-1.5 font-mono text-[11px] text-[#D4D4D8] transition-colors duration-150 hover:border-[#3F3F46] hover:text-white"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
              All systems operational — Pre-launch
            </Link>
            <a
              href={GITHUB_ORG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#27272A] bg-[#18181B]/70 px-3 py-1.5 font-mono text-[11px] text-[#A1A1AA] transition-colors duration-150 hover:border-[#3F3F46] hover:text-white"
            >
              <GithubLogo size={14} />
              GitHub
            </a>
          </div>
        </div>

        {/* Right 3 Hairline-Divided Link Columns */}
        <div className="grid grid-cols-1 divide-y divide-[#27272A] sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-7">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="p-8 lg:p-12">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717A]">
                {col.title}
              </p>
              <ul className="mt-5 space-y-3">
                {col.links.map(([label, to]) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="text-sm text-[#A1A1AA] transition-colors duration-150 hover:text-white"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Middle Signature Band: Oversized Full-Width BRAINCELLS Wordmark */}
      <div className="flex w-full items-center justify-center overflow-hidden px-4 py-8 sm:py-12">
        <div className="w-full max-w-[1440px] text-center">
          <div className="hidden sm:flex justify-center">
            <StrokeText
              text="BRAINCELLS"
              strokeColor="#27272A"
              fillColor="#FFFFFF"
              fontSize={164}
              strokeWidth={1.6}
              letterSpacing={-6}
              drawDuration={1.4}
              fillDelay={0.3}
              trigger="scroll"
              hoverRedraw
            />
          </div>
          <p
            aria-hidden="true"
            className="sm:hidden font-display text-[clamp(2.8rem,15vw,4.5rem)] font-bold leading-none tracking-[-0.04em] text-white"
          >
            BRAINCELLS
          </p>
        </div>
      </div>

      {/* Bottom Utility Strip */}
      <div className="border-t border-[#27272A]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-8 py-5">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#71717A]">
            <span>© 2026 BrainCells</span>
            <span>·</span>
            <span>Built from scratch.</span>
          </div>

          <a
            href="https://braincells-internal.pages.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#27272A] bg-[#18181B]/70 px-3 py-1 font-mono text-[11px] text-[#A1A1AA] transition-colors duration-150 hover:border-[#3F3F46] hover:text-white"
          >
            <Lock className="h-[11px] w-[11px]" />
            Admin
          </a>
        </div>
      </div>
    </footer>
  );
}
