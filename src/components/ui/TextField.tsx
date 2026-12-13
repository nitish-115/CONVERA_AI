import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: ReactNode;
  error?: string | null;
  hint?: string;
}

/**
 * Reusable labeled input with optional leading icon, error, and hint.
 * Used across all CONVERA auth forms.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, icon, error, hint, className, id, ...props }, ref) => {
    const autoId = useId();
    const fieldId = id ?? autoId;

    return (
      <div>
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-base-content">
          {label}
        </label>
        <div className="relative">
          {icon && (
            <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-400">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={fieldId}
            className={cn(
              'input-field',
              icon && 'pl-10',
              error && 'border-error/40 focus:border-error/50 focus:ring-error/30',
              className,
            )}
            aria-invalid={!!error}
            aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
            {...props}
          />
        </div>
        {error ? (
          <p id={`${fieldId}-error`} className="mt-1.5 text-xs text-error-500">
            {error}
          </p>
        ) : hint ? (
          <p id={`${fieldId}-hint`} className="mt-1.5 text-xs text-muted-500">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

TextField.displayName = 'TextField';
