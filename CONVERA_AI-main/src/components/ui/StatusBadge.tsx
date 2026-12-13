import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'cyan' | 'success' | 'warning' | 'error' | 'violet' | 'muted';

const tones: Record<Tone, string> = {
  cyan: 'bg-primary/10 text-primary border-primary/20',
  success: 'bg-success/10 text-success border-success/20',
  warning: 'bg-warning/10 text-warning border-warning/20',
  error: 'bg-error/10 text-error border-error/20',
  violet: 'bg-secondary/10 text-secondary border-secondary/20',
  muted: 'bg-base-300 text-muted-500 border-base-300',
};

export function StatusBadge({
  tone = 'muted',
  children,
  className,
  dot = false,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span className={cn('badge border', tones[tone], className)}>
      {dot && (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            tone === 'cyan' && 'bg-primary',
            tone === 'success' && 'bg-success',
            tone === 'warning' && 'bg-warning',
            tone === 'error' && 'bg-error',
            tone === 'violet' && 'bg-secondary',
            tone === 'muted' && 'bg-muted-500',
          )}
        />
      )}
      {children}
    </span>
  );
}

export function statusToTone(status: string): Tone {
  switch (status) {
    case 'running':
    case 'working':
    case 'communicating':
      return 'cyan';
    case 'completed':
    case 'verified':
      return 'success';
    case 'failed':
    case 'conflicting':
      return 'error';
    case 'paused':
    case 'partially_verified':
      return 'warning';
    default:
      return 'muted';
  }
}
