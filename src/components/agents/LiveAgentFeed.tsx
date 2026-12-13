import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Network, Globe, GraduationCap, Microscope, ShieldCheck, FileText, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const ICONS = { Network, Globe, GraduationCap, Microscope, ShieldCheck, FileText };

export const FEED = [
  { icon: 'Network', agent: 'Planning Agent', msg: 'Split the question into 5 sub-tasks', tag: 'plan' },
  { icon: 'Globe', agent: 'Web Research Agent', msg: 'Found 14 sources on solid-state batteries', tag: 'sources' },
  { icon: 'GraduationCap', agent: 'Academic Agent', msg: 'Retrieved 6 peer-reviewed papers', tag: 'papers' },
  { icon: 'Microscope', agent: 'Analysis Agent', msg: 'Extracted 23 claims, 4 conflict', tag: 'claims' },
  { icon: 'ShieldCheck', agent: 'Verification Agent', msg: 'Gap found in claims #3 and #7, replanning', tag: 'replan' },
  { icon: 'FileText', agent: 'Synthesis Agent', msg: 'Drafting report, confidence 0.91', tag: 'report' },
] as const;

/** A looping, animated log of agents handing work to each other. */
export function LiveAgentFeed({ className }: { className?: string }) {
  const [n, setN] = useState(3);
  useEffect(() => {
    const t = setInterval(() => setN((v) => v + 1), 2200);
    return () => clearInterval(t);
  }, []);

  const rows = Array.from({ length: 4 }, (_, k) => {
    const idx = n - k;
    return { key: idx, item: FEED[((idx % FEED.length) + FEED.length) % FEED.length], live: k === 0 };
  });

  return (
    <div className={cn('glass-card relative w-full max-w-sm p-4', className)}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-base-content">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
          </span>
          Live research run
        </div>
        <span className="font-mono text-[10px] text-muted-500">6 agents online</span>
      </div>
      <div className="space-y-2">
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map(({ key, item, live }) => {
            const Icon = ICONS[item.icon];
            return (
              <motion.div
                key={key}
                layout
                initial={{ opacity: 0, y: -16, scale: 0.97 }}
                animate={{ opacity: live ? 1 : 0.6, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                className="rounded-xl border border-base-300 bg-base-100/60 p-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 rounded-lg bg-primary/10 p-1.5 text-primary">
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-base-content">{item.agent}</p>
                      {live ? (
                        <span className="rounded-full bg-primary/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-primary">running</span>
                      ) : (
                        <Check size={12} className="text-success" />
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted-500">{item.msg}</p>
                    {live && (
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-base-300">
                        <motion.div
                          key={key}
                          className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 2.1, ease: 'linear' }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
