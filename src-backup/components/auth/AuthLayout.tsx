import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { AgentNetwork } from '@/components/agents/AgentNetwork';
import { ArrowLeft } from 'lucide-react';

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Visual side */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden border-r border-base-300 bg-base-200 lg:flex">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute inset-0 bg-convera-radial" />
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <AgentNetwork size={440} />
        </motion.div>
        <div className="relative mt-8 max-w-sm text-center">
          <h2 className="font-display text-2xl font-bold text-base-content">
            Many Agents. <span className="text-gradient">One Intelligence.</span>
          </h2>
          <p className="mt-3 text-sm text-muted-500">
            Six specialized AI agents collaborate to research, analyze, verify,
            and synthesize — with full transparency.
          </p>
        </div>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between">
            <Logo size="md" to="/" />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-1.5 text-sm text-muted-500 transition-colors hover:text-base-content"
              >
                <ArrowLeft size={14} /> Home
              </button>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-display text-2xl font-bold text-base-content">{title}</h1>
            <p className="mt-2 text-sm text-muted-500">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
