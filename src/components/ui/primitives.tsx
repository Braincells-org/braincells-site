import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider',
  {
    variants: {
      variant: {
        default: 'border-[#E4E4E7] bg-[#FAFAFA] text-[#18181B]',
        obsidian: 'border-[#09090B] bg-[#09090B] text-white',
        blue: 'border-[#2563EB]/25 bg-[#2563EB]/8 text-[#2563EB]',
        emerald: 'border-[#059669]/25 bg-[#059669]/8 text-[#059669]',
        amber: 'border-[#D97706]/25 bg-[#D97706]/8 text-[#D97706]',
        crimson: 'border-[#DC2626]/25 bg-[#DC2626]/8 text-[#DC2626]',
        indigo: 'border-[#6366F1]/25 bg-[#6366F1]/8 text-[#6366F1]',
        teal: 'border-[#0D9488]/25 bg-[#0D9488]/8 text-[#0D9488]',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'flex h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-sm text-[#09090B] placeholder:text-[#71717A] focus-visible:border-[#2563EB] focus-visible:outline-none',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'flex min-h-[88px] w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#09090B] placeholder:text-[#71717A] focus-visible:border-[#2563EB] focus-visible:outline-none',
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn('text-xs font-medium text-[#18181B]', className)} {...props} />;
}

export function Switch({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn('relative inline-flex h-5 w-9 items-center rounded-full transition-colors', checked ? 'bg-[#09090B]' : 'bg-[#E4E4E7]')}
    >
      <span className={cn('h-4 w-4 rounded-full bg-white transition-transform', checked ? 'translate-x-4' : 'translate-x-0.5')} />
    </button>
  );
}
