import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'bc-theme';

export function useIsDark(): boolean {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setIsDark(root.classList.contains('dark'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

export function ThemeToggle({ className }: { className?: string }) {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
      window.localStorage.setItem(STORAGE_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
      window.localStorage.setItem(STORAGE_KEY, 'light');
    }
  }, [isDark]);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setIsDark((prev) => !prev)}
      className={cn(
        'relative flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-300',
        isDark
          ? 'border-[#3F3F46] bg-[#18181B]'
          : 'border-[#E4E4E7] bg-[#F4F4F5]',
        className
      )}
    >
      {/* Background icons */}
      <span className="pointer-events-none flex w-full items-center justify-between px-1.5">
        <Sun className={cn('h-3 w-3 transition-opacity', isDark ? 'text-[#71717A] opacity-60' : 'opacity-0')} />
        <Moon className={cn('h-3 w-3 transition-opacity', isDark ? 'opacity-0' : 'text-[#71717A] opacity-60')} />
      </span>

      {/* Sliding icon thumb */}
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 480, damping: 32 }}
        className={cn(
          'absolute top-0.5 flex h-5.5 w-5.5 items-center justify-center rounded-full shadow-xs',
          isDark
            ? 'left-[calc(100%-1.5rem)] bg-[#09090B] text-[#FBBF24] ring-1 ring-[#3F3F46]'
            : 'left-0.5 bg-white text-[#09090B] ring-1 ring-[#E4E4E7]'
        )}
      >
        <motion.span
          key={isDark ? 'moon' : 'sun'}
          initial={{ rotate: -60, scale: 0.6, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-center"
        >
          {isDark ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
        </motion.span>
      </motion.span>
    </button>
  );
}
