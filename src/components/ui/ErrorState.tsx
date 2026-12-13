import { AlertCircle, RefreshCw } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  message = 'Something went wrong while loading this data.',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <GlassCard className={cn('text-center py-12', className)}>
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-error/10">
        <AlertCircle size={24} className="text-error-500" />
      </div>
      <p className="text-sm text-muted-500">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-ghost mt-4">
          <RefreshCw size={14} /> Try again
        </button>
      )}
    </GlassCard>
  );
}
