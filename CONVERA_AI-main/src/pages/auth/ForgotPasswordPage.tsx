import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { TextField } from '@/components/ui/TextField';
import { FormError, FormSuccess } from '@/components/ui/FormFeedback';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { useAuth } from '@/context/AuthContext';
import { isValidEmail } from '@/lib/validation';

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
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

    setLoading(true);
    const { error } = await resetPassword(email.trim());
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      setSent(true);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we'll send you a reset link."
    >
      {sent ? (
        <>
          <FormSuccess
            icon={<CheckCircle2 size={28} className="text-success-500" />}
            title="Check your inbox"
            message={`If an account exists for ${email}, you'll receive a password reset link shortly.`}
          />
          <div className="mt-6 text-center">
            <Link to="/login" className="btn-ghost inline-flex">
              <ArrowLeft size={14} /> Back to login
            </Link>
          </div>
        </>
      ) : (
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

          <SubmitButton loading={loading} loadingLabel="Sending…">
            <>
              Send Reset Link <ArrowRight size={16} />
            </>
          </SubmitButton>

          <p className="text-center text-sm text-muted-400">
            Remembered it?{' '}
            <Link to="/login" className="text-sm text-primary transition-colors hover:primary">
              Back to login
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
