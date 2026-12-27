import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

const RAW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect x="4" y="4" width="92" height="92" rx="26" fill="#09090B"/><g transform="translate(8 6) scale(0.84)"><path d="M42 78C42 66 47 59 50 55C45 50 38 46 31 46M49 54C56 46 61 36 62 28M52 55C59 52 67 55 72 60M49 54C46 47 41 42 36 39M54 50C61 45 68 42 74 43M39 78C38 69 34 65 27 65C17 65 13 55 16 46C18 40 23 36 29 35C31 24 41 18 52 20C57 21 61 25 60 33M66 28C74 28 80 35 79 44C86 48 87 60 80 67C74 73 64 73 56 72C52 72 48 75 46 79" stroke="#FFFFFF" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="54" r="7" fill="#FFFFFF"/><circle cx="30" cy="46" r="5.2" fill="#FFFFFF"/><circle cx="36" cy="37" r="4.8" fill="#FFFFFF"/><circle cx="62" cy="25" r="5.2" fill="#FFFFFF"/><circle cx="74" cy="61" r="5.2" fill="#FFFFFF"/></g></svg>`;

const NODES = [
  { cx: 50, cy: 54, r: 7 },
  { cx: 30, cy: 46, r: 5.2 },
  { cx: 36, cy: 37, r: 4.8 },
  { cx: 62, cy: 25, r: 5.2 },
  { cx: 74, cy: 61, r: 5.2 },
];

export function BrainCellsLogo({
  size = 24,
  variant = 'dark-badge',
  enableMenu = false,
  className,
}: {
  size?: number;
  variant?: 'dark-badge' | 'light-mark';
  enableMenu?: boolean;
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();
  const navigate = useNavigate();

  useEffect(() => {
    if (!menuPos) return;
    const close = () => setMenuPos(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [menuPos]);

  return (
    <span
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onContextMenu={(e) => {
        if (!enableMenu) return;
        e.preventDefault();
        setMenuPos({ x: e.clientX, y: e.clientY });
      }}
      className={cn('relative inline-flex items-center', className)}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-label="BrainCells">
        {variant === 'dark-badge' && <rect x="4" y="4" width="92" height="92" rx="26" fill="#09090B" />}
        <g transform={variant === 'dark-badge' ? 'translate(8 6) scale(0.84)' : undefined}>
          <path d="M42 78C42 66 47 59 50 55C45 50 38 46 31 46M49 54C56 46 61 36 62 28M52 55C59 52 67 55 72 60M49 54C46 47 41 42 36 39M54 50C61 45 68 42 74 43" stroke="#FFFFFF" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M39 78C38 69 34 65 27 65C17 65 13 55 16 46C18 40 23 36 29 35C31 24 41 18 52 20C57 21 61 25 60 33M66 28C74 28 80 35 79 44C86 48 87 60 80 67C74 73 64 73 56 72C52 72 48 75 46 79" stroke="#FFFFFF" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" />
          {NODES.map((n, i) => (
            <motion.circle
              key={i}
              cx={n.cx}
              cy={n.cy}
              r={n.r}
              fill={hovered && !reduce ? '#93C5FD' : '#FFFFFF'}
              animate={hovered && !reduce ? { scale: [1, 1.35, 1] } : { scale: 1 }}
              transition={{ duration: 0.4, delay: hovered ? i * 0.055 : 0 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            />
          ))}
        </g>
      </svg>

      <AnimatePresence>
        {menuPos && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 4 }}
            transition={{ type: 'spring', stiffness: 400, damping: 34, mass: 0.9 }}
            style={{ position: 'fixed', left: menuPos.x, top: menuPos.y, zIndex: 99 }}
            className="w-40 rounded-[14px] border border-[#E4E4E7] bg-white/95 p-1.5 shadow-xl backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(RAW_SVG).catch(() => {});
                setCopied(true);
                setTimeout(() => { setCopied(false); setMenuPos(null); }, 700);
              }}
              className="flex w-full items-center gap-2 rounded-[9px] px-2.5 py-1.5 text-xs text-[#09090B] hover:bg-[#FAFAFA]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#059669]" /> : <Copy className="h-3.5 w-3.5 text-[#71717A]" />}
              {copied ? 'Copied SVG' : 'Copy SVG'}
            </button>
            <button
              type="button"
              onClick={() => { setMenuPos(null); navigate('/brand'); }}
              className="flex w-full items-center gap-2 rounded-[9px] px-2.5 py-1.5 text-xs text-[#09090B] hover:bg-[#FAFAFA]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#71717A]" />
              Brand Kit
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
