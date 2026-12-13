import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Network, Globe, GraduationCap, Microscope, ShieldCheck, FileText } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { cn } from '@/lib/utils';

/**
 * Hero visual: a labelled multi-agent diagram. Every agent has its own icon,
 * colour and one-line job. A request goes round the ring one agent at a time,
 * packets travel along the lines, and a status bar says what is happening.
 */
const NODES = [
  { id: 'planning', name: 'Planner', role: 'Breaks the question into tasks', status: 'Splitting the question into 5 sub-tasks', icon: Network, color: '#c79a52', x: 50, y: 9 },
  { id: 'web', name: 'Web Search', role: 'Searches the open web', status: 'Reading 14 web sources', icon: Globe, color: '#d9702a', x: 82, y: 30 },
  { id: 'academic', name: 'Academic', role: 'Finds peer-reviewed papers', status: 'Pulling 6 papers with citations', icon: GraduationCap, color: '#CD1C18', x: 82, y: 72 },
  { id: 'analysis', name: 'Analyst', role: 'Extracts and compares claims', status: 'Extracting 23 claims', icon: Microscope, color: '#a0522d', x: 50, y: 92 },
  { id: 'verification', name: 'Verifier', role: 'Checks every claim', status: 'Cross-checking claims, 2 gaps found', icon: ShieldCheck, color: '#3f9d6a', x: 18, y: 72 },
  { id: 'synthesis', name: 'Writer', role: 'Writes the final report', status: 'Writing the report, confidence 0.91', icon: FileText, color: '#8a1c4a', x: 18, y: 30 },
] as const;

const CORE = { x: 50, y: 50 };

export function AgentHub({ className }: { className?: string }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % NODES.length), 2600);
    return () => clearInterval(t);
  }, []);

  const cur = NODES[active];
  const next = NODES[(active + 1) % NODES.length];

  return (
    <div className={cn('w-full max-w-[560px]', className)}>
      <div className="relative aspect-square w-full">
        {/* lines and packets */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none">
          {/* ring between agents */}
          <polygon
            points={NODES.map((n) => `${n.x},${n.y}`).join(' ')}
            stroke="var(--color-primary)"
            strokeOpacity="0.25"
            strokeWidth="0.35"
            strokeDasharray="1.2 1.2"
            className="hub-flow"
          />
          {/* spokes */}
          {NODES.map((n, i) => (
            <line
              key={n.id}
              x1={CORE.x} y1={CORE.y} x2={n.x} y2={n.y}
              stroke={n.color}
              strokeOpacity={i === active ? 1 : 0.5}
              strokeWidth={i === active ? 0.9 : 0.5}
              style={{ transition: 'all .4s' }}
            />
          ))}
          {/* packet: core -> active agent */}
          <circle key={`a${active}`} r="1.4" fill={cur.color}>
            <animateMotion dur="1.1s" fill="freeze" path={`M${CORE.x},${CORE.y} L${cur.x},${cur.y}`} />
          </circle>
          {/* packet: active agent -> next agent (the handoff) */}
          <circle key={`b${active}`} r="1.1" fill={next.color} opacity="0">
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.9;1" dur="1.3s" begin="1.2s" fill="freeze" />
            <animateMotion dur="1.3s" begin="1.2s" fill="freeze" path={`M${cur.x},${cur.y} L${next.x},${next.y}`} />
          </circle>
        </svg>

        {/* core */}
        <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${CORE.x}%`, top: `${CORE.y}%` }}>
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-primary/30 bg-base-100/80 shadow-glow backdrop-blur sm:h-32 sm:w-32">
            <span className="absolute inset-0 animate-ping rounded-full border border-primary/30" style={{ animationDuration: '3s' }} />
            <span className="absolute -inset-3 rounded-full border border-dashed border-primary/25 animate-spin-slower" />
            <Logo size="lg" withText={false} />
          </div>
          <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-widest text-primary">Convera core</p>
        </div>

        {/* agents */}
        {NODES.map((n, i) => {
          const on = i === active;
          return (
            <button
              key={n.id}
              onClick={() => setActive(i)}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-left focus:outline-none"
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
            >
              <motion.div
                animate={{ scale: on ? 1.08 : 1 }}
                className="agent-node flex items-center gap-2.5 rounded-2xl p-2 pr-4 sm:gap-3 sm:p-2.5 sm:pr-5"
                style={{
                  borderColor: on ? n.color : `${n.color}88`,
                  boxShadow: on ? `0 0 0 3px ${n.color}55, 0 12px 30px ${n.color}66` : `0 4px 14px ${n.color}30`,
                }}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#ffffff] shadow-md sm:h-11 sm:w-11"
                  style={{ background: n.color }}
                >
                  <n.icon size={20} strokeWidth={2.4} />
                </span>
                <span className="leading-tight whitespace-nowrap">
                  <span className="block text-xs font-bold text-base-content sm:text-[15px]">{n.name}</span>
                  <span className="hidden text-[11px] font-semibold text-base-content/70 sm:block">{n.role}</span>
                </span>
              </motion.div>
            </button>
          );
        })}
      </div>

      {/* what is happening now */}
      <div className="glass-card mt-2 flex items-center gap-3 px-4 py-3">
        <span className="flex h-2 w-2 shrink-0 animate-pulse rounded-full" style={{ background: cur.color }} />
        <AnimatePresence mode="wait">
          <motion.p
            key={active}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="min-w-0 flex-1 truncate text-xs text-base-content sm:text-sm"
          >
            <span className="font-semibold">{cur.name}:</span> {cur.status}
          </motion.p>
        </AnimatePresence>
        <span className="shrink-0 font-mono text-[10px] text-muted-500">{active + 1}/{NODES.length}</span>
      </div>
    </div>
  );
}
