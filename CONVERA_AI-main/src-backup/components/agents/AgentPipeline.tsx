import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Network, Globe, GraduationCap, Microscope, ShieldCheck, FileText, ArrowRight } from 'lucide-react';
import { AGENTS } from '@/data/agents';
import { cn } from '@/lib/utils';

const ICONS: Record<string, typeof Network> = { Network, Globe, GraduationCap, Microscope, ShieldCheck, FileText };

const HANDOFFS = [
  'Here is the plan: 5 sub-tasks, 2 source types.',
  'Sending 14 web sources to analysis.',
  'Adding 6 papers with citations.',
  'Passing 23 claims to verification.',
  'Two claims lack evidence. Asking planner to replan.',
  'All claims checked. Writing the report.',
];

/** Six agent nodes with a pulse that travels along the chain and a handoff message. */
export function AgentPipeline() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % AGENTS.length), 2000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="glass-card p-6 sm:p-8">
      <div className="relative grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {/* connector rail, desktop only */}
        <div className="pointer-events-none absolute left-[8%] right-[8%] top-7 hidden h-px bg-base-300 lg:block">
          <motion.div
            className="absolute -top-[3px] h-[7px] w-[7px] rounded-full bg-primary shadow-glow"
            animate={{ left: `${(active / (AGENTS.length - 1)) * 100}%` }}
            transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          />
        </div>
        {AGENTS.map((a, i) => {
          const Icon = ICONS[a.icon];
          const on = i === active;
          const done = i < active;
          return (
            <button
              key={a.id}
              onClick={() => setActive(i)}
              className="relative flex flex-col items-center gap-2 text-center focus:outline-none"
            >
              <motion.div
                animate={{ scale: on ? 1.12 : 1 }}
                className={cn(
                  'relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors',
                  on
                    ? 'border-primary bg-primary text-primary-content shadow-glow'
                    : done
                      ? 'border-primary/40 bg-primary/10 text-primary'
                      : 'border-base-300 bg-base-100 text-muted-500',
                )}
              >
                {on && (
                  <span className="absolute inset-0 animate-ping rounded-2xl border border-primary/50" />
                )}
                <Icon size={22} />
              </motion.div>
              <span className={cn('text-xs font-semibold', on ? 'text-base-content' : 'text-muted-500')}>
                {a.name.replace(' Agent', '')}
              </span>
              <span className="font-mono text-[10px] text-muted-400">0{i + 1}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex min-h-[3.25rem] items-center gap-3 rounded-xl border border-base-300 bg-base-100/60 px-4 py-3">
        <span className="flex shrink-0 items-center gap-1 font-mono text-[11px] uppercase text-primary">
          {AGENTS[active].name.replace(' Agent', '')} <ArrowRight size={12} />
          {AGENTS[(active + 1) % AGENTS.length].name.replace(' Agent', '')}
        </span>
        <motion.p
          key={active}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-base-content"
        >
          {HANDOFFS[active]}
        </motion.p>
      </div>
    </div>
  );
}
