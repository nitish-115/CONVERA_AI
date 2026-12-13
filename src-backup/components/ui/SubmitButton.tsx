import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubmitButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading: boolean;
  children: ReactNode;
  loadingLabel?: string;
}

/** Full-width primary button with built-in loading spinner state. */
export function SubmitButton({
  loading,
  children,
  loadingLabel,
  className,
  disabled,
  ...props
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className={cn('btn-primary w-full', className)}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 size={16} className="animate-spin" /> {loadingLabel ?? 'Please wait…'}
        </>
      ) : (
        children
      )}
    </button>
  );
}
