import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, message, action, className }: EmptyStateProps) {
  return (
    <GlassCard className={cn('text-center py-12', className)}>
      <Icon size={32} className="mx-auto mb-3 text-muted-400" />
      <h3 className="font-display text-sm font-semibold text-base-content">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-500">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </GlassCard>
  );
}
