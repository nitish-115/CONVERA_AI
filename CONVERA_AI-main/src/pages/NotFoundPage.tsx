import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
      <div className="hero-orb hero-orb-a" />
      <div className="hero-orb hero-orb-b" />
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <div className="relative z-10 flex max-w-md flex-col items-center">
        <Logo size="lg" to="/" />
        <p className="eyebrow mt-10">Error · 404</p>
        <h1 className="serif mt-3 text-5xl leading-tight text-base-content sm:text-6xl">
          This agent <em>got lost</em>.
        </h1>
        <p className="mt-4 text-muted-500">
          Nothing lives at <code className="rounded bg-base-200 px-1.5 py-0.5 text-sm break-all">{pathname}</code>.
          The six agents searched and found no page here.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">Back to home</Link>
          <Link to="/login" className="btn-ghost"><ArrowLeft size={14} /> Sign in</Link>
        </div>
      </div>
    </div>
  );
}
