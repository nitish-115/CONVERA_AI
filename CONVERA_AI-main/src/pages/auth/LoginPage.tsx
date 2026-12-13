import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { TextField } from '@/components/ui/TextField';
import { PasswordField } from '@/components/ui/PasswordField';
import { FormError } from '@/components/ui/FormFeedback';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { useAuth } from '@/context/AuthContext';
import { isValidEmail } from '@/lib/validation';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/app';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  const validateEmail = (value: string) => {
    if (!value.trim()) return 'Email is required.';
    if (!isValidEmail(value)) return 'Enter a valid email address.';
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const emailErr = validateEmail(email);
    setEmailError(emailErr);
    if (emailErr) return;
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    const { error } = await signIn(email.trim(), password, remember);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      navigate(from, { replace: true });
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue your research.">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormError message={error} />

        <TextField
          label="Email"
          type="email"
          icon={<Mail size={16} />}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError(null);
          }}
          onBlur={(e) => setEmailError(validateEmail(e.target.value))}
          error={emailError}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />

        <PasswordField
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
          required
        />

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-500">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-base-300 bg-base-100 text-primary focus:ring-primary/40"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sm text-primary transition-colors hover:primary">
            Forgot password?
          </Link>
        </div>

        <SubmitButton loading={loading} loadingLabel="Signing in…">
          Sign In
        </SubmitButton>

        <p className="text-center text-sm text-muted-400">
          Don't have an account?{' '}
          <Link to="/signup" className="text-sm text-primary transition-colors hover:primary">
            Create one
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
