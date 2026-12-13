import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff, Lock, Check, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  /** Show a 5-segment strength meter below the field. */
  showStrength?: boolean;
  /** Show a match/mismatch indicator when confirming a password. */
  matchAgainst?: string;
  error?: string | null;
}

function scorePassword(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];
  const colors = [
    'bg-error-500',
    'bg-error-500',
    'bg-warning-500',
    'bg-purple-400',
    'bg-success-400',
    'bg-success-500',
  ];
  return { score, label: labels[score], color: colors[score] };
}

/**
 * Password input with visibility toggle, optional strength meter,
 * and optional confirmation match indicator. Used in Signup and Login.
 */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ label, showStrength = false, matchAgainst, error, className, id, value = '', ...props }, ref) => {
    const autoId = useId();
    const fieldId = id ?? autoId;
    const [visible, setVisible] = useState(false);

    const pwScore = scorePassword(value as string);
    const confirmValue = matchAgainst !== undefined ? (value as string) : '';
    const hasConfirm = matchAgainst !== undefined && (confirmValue as string).length > 0;
    const matches = hasConfirm && (confirmValue as string) === matchAgainst;
    const mismatches = hasConfirm && (confirmValue as string) !== matchAgainst;

    return (
      <div>
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-base-content">
          {label}
        </label>
        <div className="relative">
          <Lock
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-500"
          />
          <input
            ref={ref}
            id={fieldId}
            type={visible ? 'text' : 'password'}
            className={cn(
              'input-field px-10',
              (error || mismatches) &&
                'border-error/40 focus:border-error/50 focus:ring-error/30',
              className,
            )}
            aria-invalid={!!error || mismatches}
            value={value}
            {...props}
          />
          {/* Right-side: either match indicator or visibility toggle */}
          {hasConfirm ? (
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              {matches ? (
                <Check size={16} className="text-success-500" />
              ) : mismatches ? (
                <AlertCircle size={16} className="text-error-500" />
              ) : null}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-500 transition-colors hover:text-base-content"
              aria-label={visible ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              {visible ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>

        {/* Strength meter */}
        {showStrength && (value as string).length > 0 && (
          <div className="mt-2">
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={cn(
                    'h-1 flex-1 rounded-full',
                    i < pwScore.score ? pwScore.color : 'bg-white/40',
                  )}
                />
              ))}
            </div>
            <p className="mt-1 text-xs text-muted-500">{pwScore.label}</p>
          </div>
        )}

        {/* Match error */}
        {mismatches && <p className="mt-1.5 text-xs text-error-500">Passwords do not match</p>}

        {/* Generic error */}
        {error && !mismatches && (
          <p className="mt-1.5 text-xs text-error-500">{error}</p>
        )}
      </div>
    );
  },
);

PasswordField.displayName = 'PasswordField';
