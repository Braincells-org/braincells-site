import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LiquidNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  hasCurtain?: boolean;
}

interface LiquidGlassNavbarProps {
  items: LiquidNavItem[];
  onHoverItem?: (item: LiquidNavItem | null) => void;
  className?: string;
}

export function LiquidGlassNavbar({
  items,
  onHoverItem,
  className,
}: LiquidGlassNavbarProps) {
  const location = useLocation();
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number; inside: boolean }>({
    x: 0,
    y: 0,
    inside: false,
  });
  const [lens, setLens] = useState<{ left: number; width: number }>({ left: 4, width: 80 });
  const [hasMeasured, setHasMeasured] = useState(false);

  const activeIdx = Math.max(
    0,
    items.findIndex((item) =>
      item.to === '/'
        ? location.pathname === '/'
        : location.pathname.startsWith(item.to)
    )
  );

  const targetIdx = hoveredIdx ?? activeIdx;

  const measure = (index: number) => {
    const track = trackRef.current;
    const el = itemRefs.current[index];
    if (!track || !el) return;
    const trackRect = track.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setLens({
      left: elRect.left - trackRect.left,
      width: elRect.width,
    });
    setHasMeasured(true);
  };

  useLayoutEffect(() => {
    measure(targetIdx);
  }, [targetIdx, location.pathname]);

  useEffect(() => {
    const onResize = () => measure(targetIdx);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [targetIdx]);

  return (
    <nav
      aria-label="Main navigation"
      className={cn('relative flex items-center justify-center', className)}
    >
      {/* Floating Apple-style Liquid Glass Shell */}
      <div
        ref={trackRef}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setPointer({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            inside: true,
          });
        }}
        onMouseLeave={() => {
          setPointer((p) => ({ ...p, inside: false }));
          setHoveredIdx(null);
          onHoverItem?.(null);
        }}
        className="bc-liquid-glass relative flex h-9 items-center gap-0.5 overflow-hidden rounded-full px-1"
      >
        {/* Specular top rim highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-[0.5px] h-[1px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90 dark:via-white/45"
        />

        {/* Cursor-tracking meniscus light */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300"
          style={{
            opacity: pointer.inside ? 1 : 0,
            background: `radial-gradient(120px circle at ${pointer.x}px ${pointer.y}px, rgba(255,255,255,0.55), transparent 65%)`,
          }}
        />

        {/* Trailing liquid droplet echo (lags slightly for water-drop feel) */}
        {hasMeasured && (
          <motion.span
            aria-hidden="true"
            animate={{ left: lens.left, width: lens.width }}
            transition={{ type: 'spring', stiffness: 220, damping: 22, mass: 0.9 }}
            className="pointer-events-none absolute top-1 bottom-1 rounded-full bg-[#2563EB]/12 blur-[6px] dark:bg-[#60A5FA]/20"
          />
        )}

        {/* Primary gliding liquid glass lens */}
        {hasMeasured && (
          <motion.span
            aria-hidden="true"
            animate={{ left: lens.left, width: lens.width }}
            transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.75 }}
            className="bc-liquid-lens pointer-events-none absolute top-1 bottom-1 rounded-full"
          />
        )}

        {items.map((item, idx) => {
          const Icon = item.icon;
          const isActive = idx === activeIdx;
          const isTarget = idx === targetIdx;
          return (
            <Link
              key={item.to}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              to={item.to}
              aria-current={isActive ? 'page' : undefined}
              onMouseEnter={() => {
                setHoveredIdx(idx);
                onHoverItem?.(item);
              }}
              onFocus={() => {
                setHoveredIdx(idx);
                onHoverItem?.(item);
              }}
              onBlur={() => setHoveredIdx(null)}
              onClick={() => onHoverItem?.(null)}
              className={cn(
                'group relative z-10 inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[12.5px] font-medium transition-colors duration-200',
                isTarget ? 'text-[#09090B]' : 'text-[#52525B] hover:text-[#09090B]'
              )}
            >
              <Icon
                className={cn(
                  'h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-out group-hover:-translate-y-[0.5px] group-hover:scale-110',
                  isActive ? 'text-[#2563EB]' : 'opacity-75 group-hover:opacity-100'
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
