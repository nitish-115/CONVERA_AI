import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, User } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { TextField } from '@/components/ui/TextField';
import { PasswordField } from '@/components/ui/PasswordField';
import { FormError } from '@/components/ui/FormFeedback';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { useAuth } from '@/context/AuthContext';
import { isValidEmail, isStrongEnough, passwordsMatch } from '@/lib/validation';

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Field-level validation errors
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const validateName = (v: string) => (!v.trim() ? 'Name is required.' : null);
  const validateEmail = (v: string) => {
    if (!v.trim()) return 'Email is required.';
    if (!isValidEmail(v)) return 'Enter a valid email address.';
    return null;
  };
  const validatePassword = (v: string) => {
    if (!v) return 'Password is required.';
    if (v.length < 12) return 'Must be at least 12 characters.';
    if (!isStrongEnough(v)) return 'Include lowercase, uppercase and a number.';
    return null;
  };
  const validateConfirm = (v: string) => {
    if (!v) return 'Please confirm your password.';
    if (!passwordsMatch(password, v)) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Run all field validations
    const nErr = validateName(name);
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    const cErr = validateConfirm(confirm);
    setNameError(nErr);
    setEmailError(eErr);
    setPasswordError(pErr);
    setConfirmError(cErr);
    if (nErr || eErr || pErr || cErr) return;

    setLoading(true);
    const { error } = await signUp(name.trim(), email.trim(), password);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      navigate('/app');
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start coordinating AI agents on your research questions."
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormError message={error} />

        <TextField
          label="Full name"
          icon={<User size={16} />}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError(null);
          }}
          onBlur={(e) => setNameError(validateName(e.target.value))}
          error={nameError}
          placeholder="Ada Lovelace"
          autoComplete="name"
          required
        />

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
          showStrength
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (passwordError) setPasswordError(null);
          }}
          onBlur={(e) => setPasswordError(validatePassword(e.target.value))}
          error={passwordError}
          placeholder="••••••••"
          autoComplete="new-password"
          required
        />

        <PasswordField
          label="Confirm password"
          matchAgainst={password}
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            if (confirmError) setConfirmError(null);
          }}
          onBlur={(e) => setConfirmError(validateConfirm(e.target.value))}
          error={confirmError}
          placeholder="••••••••"
          autoComplete="new-password"
          required
        />

        <p className="text-center text-xs text-muted-500">
          By creating an account you agree to the <Link to="/terms" className="text-primary">Terms</Link> and <Link to="/privacy" className="text-primary">Privacy</Link> notice.
        </p>

        <SubmitButton loading={loading} loadingLabel="Creating account…">
          Create Account
        </SubmitButton>

        <p className="text-center text-sm text-muted-400">
          Already have an account?{' '}
          <Link to="/login" className="text-sm text-primary transition-colors hover:primary">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
