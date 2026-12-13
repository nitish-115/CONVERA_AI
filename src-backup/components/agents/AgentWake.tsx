import { useEffect, useState } from 'react';
import { Network, Globe, GraduationCap, Microscope, ShieldCheck, FileText } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';

const WAKE = [
  { name: 'Planner', icon: Network, color: '#c79a52' },
  { name: 'Web Search', icon: Globe, color: '#d9702a' },
  { name: 'Academic', icon: GraduationCap, color: '#CD1C18' },
  { name: 'Analyst', icon: Microscope, color: '#a0522d' },
  { name: 'Verifier', icon: ShieldCheck, color: '#3f9d6a' },
  { name: 'Writer', icon: FileText, color: '#8a1c4a' },
];

/** Loading animation: the logo in the middle, the six agents switching on one by one. */
export function AgentWake({ size = 220, label }: { size?: number; label?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((v) => (v + 1) % (WAKE.length + 3)), 450);
    return () => clearInterval(t);
  }, []);
  const lit = Math.min(n, WAKE.length);
  const r = size * 0.38;
  const c = size / 2;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 h-full w-full">
          {WAKE.map((a, i) => {
            const ang = (i / WAKE.length) * Math.PI * 2 - Math.PI / 2;
            const x = c + r * Math.cos(ang);
            const y = c + r * Math.sin(ang);
            const on = i < lit;
            return (
              <line
                key={a.name}
                x1={c} y1={c} x2={x} y2={y}
                stroke={a.color}
                strokeWidth={2}
                strokeOpacity={on ? 0.8 : 0.1}
                style={{ transition: 'stroke-opacity .35s' }}
              />
            );
          })}
        </svg>
        {WAKE.map((a, i) => {
          const ang = (i / WAKE.length) * Math.PI * 2 - Math.PI / 2;
          const on = i < lit;
          return (
            <span
              key={a.name}
              className="absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl text-[#ffffff] transition-all duration-300"
              style={{
                left: c + r * Math.cos(ang),
                top: c + r * Math.sin(ang),
                background: a.color,
                opacity: on ? 1 : 0.25,
                transform: `translate(-50%,-50%) scale(${on ? 1 : 0.8})`,
                boxShadow: on ? `0 0 18px ${a.color}99` : 'none',
              }}
            >
              <a.icon size={17} />
            </span>
          );
        })}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <Logo size="lg" withText={false} />
        </div>
      </div>
      <p className="font-mono text-xs text-muted-500">
        {label ?? (lit >= WAKE.length ? 'All 6 agents online' : `Waking up ${WAKE[Math.min(lit, WAKE.length - 1)].name}…`)}
      </p>
    </div>
  );
}
