import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { OFFICE_TEAMS } from '@/content/siteContent';
import { cn } from '@/lib/utils';

export function OfficeMapSection({ compact = false }: { compact?: boolean }) {
  const [selectedId, setSelectedId] = useState(OFFICE_TEAMS[0].id);
  const active = OFFICE_TEAMS.find((t) => t.id === selectedId) ?? OFFICE_TEAMS[0];

  return (
    <section className={cn('mx-auto w-full max-w-6xl px-4 sm:px-6', compact ? 'py-8' : 'py-20 sm:py-28')}>
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="bc-eyebrow">Office Map</p>
          <h2 className="mt-2 font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#09090B]">
            Different teams. Different tasks. Same office.
          </h2>
        </div>
        <p className="max-w-[38ch] text-xs leading-relaxed text-[#52525B] sm:text-sm">
          Click any team node to see what it owns across Cliance, Kestrel-126M, Nexora, Owl, and our courses.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:p-6 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7">
          {OFFICE_TEAMS.map((node) => {
            const isActive = node.id === active.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedId(node.id)}
                className={cn(
                  'rounded-[14px] border p-4 text-left transition-colors',
                  isActive
                    ? 'border-[#09090B] bg-[#09090B] text-white'
                    : 'border-[#E4E4E7] bg-white text-[#09090B] hover:border-[#D4D4D8]'
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: isActive ? '#FFFFFF' : node.accent }}
                  />
                  <span className="font-display text-sm font-semibold">{node.team}</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {node.owns.map((item) => (
                    <span
                      key={item}
                      className={cn(
                        'rounded-full px-2 py-0.5 font-mono text-[10px]',
                        isActive
                          ? 'bg-white/12 text-[#E4E4E7]'
                          : 'border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B]'
                      )}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col justify-between rounded-[16px] border border-[#E4E4E7] bg-white p-6 lg:col-span-5">
          <div>
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: active.accent }}
            />
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
              Active Department
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.025em] text-[#09090B]">
              {active.team}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#52525B]">{active.summary}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {active.owns.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 font-mono text-[10px] text-[#18181B]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <Link
            to={active.href}
            className="mt-6 inline-flex h-10 w-fit items-center gap-1.5 rounded-full bg-[#09090B] px-5 text-xs font-medium text-white transition-colors hover:bg-[#18181B]"
          >
            Inspect {active.team} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
