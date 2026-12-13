import { motion } from 'framer-motion';
import {
  Network,
  Globe,
  GraduationCap,
  Microscope,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { AGENTS } from '@/data/agents';
import { cn } from '@/lib/utils';

const ICONS: Record<string, typeof Network> = {
  Network,
  Globe,
  GraduationCap,
  Microscope,
  ShieldCheck,
  FileText,
};

const ACCENT_COLORS: Record<string, { stroke: string; fill: string; text: string }> = {
  cyan: { stroke: '#cfae7e', fill: 'rgba(207,174,126,0.2)', text: 'text-purple-500' },
  azure: { stroke: '#d9702a', fill: 'rgba(217,112,42,0.15)', text: 'text-violet-400' },
  violet: { stroke: '#CD1C18', fill: 'rgba(205,28,24,0.12)', text: 'text-fuchsia-500' },
  success: { stroke: '#34d399', fill: 'rgba(52,211,153,0.15)', text: 'text-success-500' },
};

interface AgentNetworkProps {
  size?: number;
  animate?: boolean;
  className?: string;
}

/**
 * The signature CONVERA multi-agent visualization: a glowing central core
 * surrounded by six specialized agents connected by communication paths
 * with traveling particles.
 */
export function AgentNetwork({ size = 480, animate = true, className }: AgentNetworkProps) {
  const center = size / 2;
  const coreRadius = size * 0.09;
  const orbitRadius = size * 0.34;
  const agentRadius = size * 0.06;

  const positions = AGENTS.map((_, i) => {
    const angle = (i / AGENTS.length) * Math.PI * 2 - Math.PI / 2;
    return {
      x: center + orbitRadius * Math.cos(angle),
      y: center + orbitRadius * Math.sin(angle),
    };
  });

  return (
    <div className={cn('relative', className)} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full">
        <defs>
          <radialGradient id="core-glow">
            <stop offset="0%" stopColor="#cfae7e" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#CD1C18" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#CD1C18" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="line-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cfae7e" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#CD1C18" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* Orbit rings */}
        {[0.34, 0.22, 0.44].map((r, i) => (
          <circle
            key={i}
            cx={center}
            cy={center}
            r={size * r}
            fill="none"
            stroke="rgba(170,110,60,0.12)"
            strokeWidth="1"
          />
        ))}

        {/* Animated orbit rings */}
        {animate && (
          <>
            <motion.circle
              cx={center}
              cy={center}
              r={orbitRadius}
              fill="none"
              stroke="rgba(170,110,60,0.2)"
              strokeWidth="1.5"
              strokeDasharray="4 8"
              animate={{ rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: 'center' }}
            />
            <motion.circle
              cx={center}
              cy={center}
              r={size * 0.44}
              fill="none"
              stroke="rgba(205,28,24,0.08)"
              strokeWidth="1"
              strokeDasharray="2 10"
              animate={{ rotate: -360 }}
              transition={{ duration: 45, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: 'center' }}
            />
          </>
        )}

        {/* Connection lines core -> agents */}
        {positions.map((pos, i) => {
          const color = ACCENT_COLORS[AGENTS[i].accent];
          return (
            <g key={`line-${i}`}>
              <line
                x1={center}
                y1={center}
                x2={pos.x}
                y2={pos.y}
                stroke="url(#line-grad)"
                strokeWidth="1"
                opacity="0.5"
              />
              {animate && (
                <motion.circle
                  r="2.5"
                  fill={color.stroke}
                  animate={{
                    cx: [center, pos.x],
                    cy: [center, pos.y],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    delay: i * 0.4,
                    ease: 'easeInOut',
                  }}
                />
              )}
            </g>
          );
        })}

        {/* Inter-agent connections (hexagon edges) */}
        {positions.map((pos, i) => {
          const next = positions[(i + 1) % positions.length];
          return (
            <line
              key={`edge-${i}`}
              x1={pos.x}
              y1={pos.y}
              x2={next.x}
              y2={next.y}
              stroke="rgba(170,110,60,0.08)"
              strokeWidth="0.5"
            />
          );
        })}

        {/* Core glow */}
        <circle cx={center} cy={center} r={coreRadius * 3} fill="url(#core-glow)" />

        {/* Core */}
        <motion.circle
          cx={center}
          cy={center}
          r={coreRadius}
          style={{ fill: 'var(--color-base-100)', stroke: 'var(--color-primary)', transformOrigin: 'center' }}
          strokeWidth="2"
          animate={animate ? { scale: [1, 1.05, 1] } : undefined}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.circle
          cx={center}
          cy={center}
          r={coreRadius * 0.55}
          fill="#cfae7e"
          animate={animate ? { opacity: [0.6, 1, 0.6] } : undefined}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Agents */}
        {positions.map((pos, i) => {
          const agent = AGENTS[i];
          const color = ACCENT_COLORS[agent.accent];
          const Icon = ICONS[agent.icon];
          return (
            <g key={agent.id}>
              {/* glow */}
              <circle cx={pos.x} cy={pos.y} r={agentRadius * 2} fill={color.fill} />
              <motion.circle
                cx={pos.x}
                cy={pos.y}
                r={agentRadius}
                style={{ transformOrigin: `${pos.x}px ${pos.y}px`, fill: 'color-mix(in srgb, var(--color-base-100) 70%, transparent)' }}
                stroke={color.stroke}
                strokeWidth="1.5"
                animate={animate ? { scale: [1, 1.08, 1] } : undefined}
                transition={{ duration: 3, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
              />
            </g>
          );
        })}
      </svg>

      {/* Agent icons & labels via HTML overlay for crisp text */}
      {positions.map((pos, i) => {
        const agent = AGENTS[i];
        const color = ACCENT_COLORS[agent.accent];
        const Icon = ICONS[agent.icon];
        return (
          <div
            key={`label-${agent.id}`}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: pos.x, top: pos.y }}
          >
            <Icon size={size * 0.03} className={color.text} />
          </div>
        );
      })}

      {/* Center label */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
        style={{ left: center, top: center }}
      >
        <span className="font-display text-xs font-bold tracking-widest text-purple-300">
          CONVERA
        </span>
      </div>
    </div>
  );
}
