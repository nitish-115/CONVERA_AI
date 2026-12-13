import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Network,
  Globe,
  GraduationCap,
  Microscope,
  ShieldCheck,
  FileText,
  Check,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Circle,
  Database,
  ClipboardCheck,
  Layers,
  Target,
} from 'lucide-react';
import { AGENTS, RESEARCH_STAGES } from '@/data/agents';
import type { AgentActivity, AgentId, AgentState, ResearchStats, Source, Claim, KnowledgeGap } from '@/types';
import { MockResearchEventService, stageForProgress } from '@/services/mockResearchService';
import { cn } from '@/lib/utils';

const ICONS: Record<string, typeof Network> = {
  Network,
  Globe,
  GraduationCap,
  Microscope,
  ShieldCheck,
  FileText,
};

const ACCENT: Record<string, { ring: string; text: string; bg: string; border: string }> = {
  cyan: { ring: '#cfae7e', text: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/25' },
  azure: { ring: '#d9702a', text: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/25' },
  violet: { ring: '#CD1C18', text: 'text-violet-500', bg: 'bg-violet-500/10', border: 'border-violet-500/25' },
  success: { ring: '#34d399', text: 'text-success-500', bg: 'bg-success/10', border: 'border-success/30' },
};

const STATE_STYLES: Record<AgentState, { label: string; color: string }> = {
  waiting: { label: 'Waiting', color: 'text-muted-500' },
  working: { label: 'Working', color: 'text-purple-500' },
  communicating: { label: 'Communicating', color: 'text-violet-400' },
  completed: { label: 'Completed', color: 'text-success-500' },
  failed: { label: 'Failed', color: 'text-error-500' },
};

export function ResearchWorkspacePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const serviceRef = useRef<MockResearchEventService | null>(null);

  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('Initializing Agents');
  const [iteration, setIteration] = useState(1);
  const [agentStates, setAgentStates] = useState<Record<string, AgentState>>({
    planning: 'waiting',
    web_research: 'waiting',
    academic_research: 'waiting',
    analysis: 'waiting',
    verification: 'waiting',
    synthesis: 'waiting',
  });
  const [agentTasks, setAgentTasks] = useState<Record<string, string>>({});
  const [activities, setActivities] = useState<AgentActivity[]>([]);
  const [stats, setStats] = useState<ResearchStats>({
    sourcesFound: 0,
    claimsExtracted: 0,
    verifiedClaims: 0,
    evidenceCoverage: 0,
  });
  const [gaps, setGaps] = useState<KnowledgeGap[]>([]);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const service = new MockResearchEventService();
    serviceRef.current = service;

    const unsub = service.subscribe((event) => {
      switch (event.type) {
        case 'stage_changed':
          setProgress(event.progress);
          setStage(event.stage);
          break;
        case 'agent_started':
          setAgentStates((p) => ({ ...p, [event.agent]: 'working' }));
          break;
        case 'agent_progress':
          setAgentTasks((p) => ({ ...p, [event.agent]: event.message }));
          setAgentStates((p) => ({ ...p, [event.agent]: 'working' }));
          addActivity(event.agent, event.message, 'info');
          break;
        case 'agent_completed':
          setAgentStates((p) => ({ ...p, [event.agent]: 'completed' }));
          addActivity(event.agent, 'Task completed', 'success');
          break;
        case 'agent_failed':
          setAgentStates((p) => ({ ...p, [event.agent]: 'failed' }));
          addActivity(event.agent, event.error, 'error');
          break;
        case 'agent_communication':
          setAgentStates((p) => ({
            ...p,
            [event.from]: 'communicating',
            [event.to]: 'communicating',
          }));
          addActivity(event.from, `Sending plan to ${event.to.replace('_', ' ')}`, 'info');
          break;
        case 'source_found':
          setStats((p) => ({ ...p, sourcesFound: p.sourcesFound + 1 }));
          break;
        case 'claim_extracted':
          setStats((p) => ({ ...p, claimsExtracted: p.claimsExtracted + 1 }));
          break;
        case 'claim_verified':
          if (event.verified) {
            setStats((p) => ({ ...p, verifiedClaims: p.verifiedClaims + 1 }));
          }
          break;
        case 'knowledge_gap_detected':
          setGaps((p) => [...p, event.gap]);
          addActivity('verification', 'Knowledge gap detected', 'warning');
          break;
        case 'iteration_started':
          setIteration(event.iteration);
          setAgentStates({
            planning: 'waiting',
            web_research: 'waiting',
            academic_research: 'waiting',
            analysis: 'waiting',
            verification: 'waiting',
            synthesis: 'waiting',
          });
          addActivity('planning', `Starting research iteration ${event.iteration}`, 'info');
          break;
        case 'research_progress':
          setProgress(event.progress);
          break;
        case 'research_completed':
          setCompleted(true);
          setTimeout(() => navigate(`/app/research/${id}/results`), 1500);
          break;
        case 'report_ready':
          addActivity('synthesis', 'Report generated successfully', 'success');
          break;
      }
    });

    service.start();
    return () => {
      unsub();
      service.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const addActivity = (agent: AgentId, message: string, kind: AgentActivity['kind']) => {
    setActivities((p) =>
      [
        {
          id: Math.random().toString(36).slice(2),
          agent,
          state: 'working' as AgentState,
          message,
          timestamp: new Date().toISOString(),
          kind,
        },
        ...p,
      ].slice(0, 40),
    );
  };

  const currentStageIndex = RESEARCH_STAGES.findIndex((s) => s.label === stage);
  const stageLabel = stageForProgress(progress);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-purple-500">
            Live Research · ID {id}
          </p>
          <h1 className="mt-1 font-display text-xl font-bold text-base-content">
            {stage === 'Complete' ? 'Research Complete' : stageLabel}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <StatusPill iteration={iteration} />
          {completed && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="badge border border-success/30 bg-success/10 text-success-500"
            >
              <Check size={12} /> Done — redirecting…
            </motion.span>
          )}
        </div>
      </div>

      {/* Agent Network + Progress */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Network Visualization */}
        <div className="lg:col-span-3">
          <div className="glass-card relative flex items-center justify-center overflow-hidden p-6">
            <div className="absolute inset-0 bg-grid opacity-20" />
            <AgentOrbit agentStates={agentStates} />
          </div>
        </div>

        {/* Progress + Stats */}
        <div className="space-y-4 lg:col-span-2">
          <ProgressPanel progress={progress} stage={stageLabel} />
          <StatsGrid stats={stats} coverage={stats.evidenceCoverage} iteration={iteration} gaps={gaps.length} />
        </div>
      </div>

      {/* Agent Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AGENTS.map((agent) => (
          <AgentCard
            key={agent.id}
            name={agent.name}
            icon={ICONS[agent.icon]}
            accent={ACCENT[agent.accent]}
            state={agentStates[agent.id]}
            task={agentTasks[agent.id]}
          />
        ))}
      </div>

      {/* Timeline + Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Timeline currentStageIndex={currentStageIndex} progress={progress} />
        <ActivityFeed activities={activities} />
      </div>
    </div>
  );
}

// ─── Agent Orbit Visualization ───────────────────────────────────────────

function AgentOrbit({ agentStates }: { agentStates: Record<string, AgentState> }) {
  const size = 380;
  const center = size / 2;
  const coreR = 32;
  const orbitR = 130;
  const agentR = 26;

  const positions = AGENTS.map((_, i) => {
    const angle = (i / AGENTS.length) * Math.PI * 2 - Math.PI / 2;
    return {
      x: center + orbitR * Math.cos(angle),
      y: center + orbitR * Math.sin(angle),
    };
  });

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full">
        {/* Orbit rings */}
        <circle cx={center} cy={center} r={orbitR} fill="none" stroke="rgba(148,163,184,0.08)" />
        <motion.circle
          cx={center}
          cy={center}
          r={orbitR}
          fill="none"
          stroke="rgba(168,85,247,0.15)"
          strokeWidth="1"
          strokeDasharray="3 6"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: 'center' }}
        />

        {/* Connection lines */}
        {positions.map((pos, i) => {
          const state = agentStates[AGENTS[i].id];
          const active = state === 'working' || state === 'communicating';
          return (
            <g key={`line-${i}`}>
              <line
                x1={center}
                y1={center}
                x2={pos.x}
                y2={pos.y}
                stroke={active ? 'rgba(168,85,247,0.4)' : 'rgba(148,163,184,0.08)'}
                strokeWidth={active ? 1.5 : 0.5}
              />
              {active && (
                <motion.circle
                  r="2.5"
                  fill="#cfae7e"
                  animate={{ cx: [center, pos.x], cy: [center, pos.y], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
            </g>
          );
        })}

        {/* Core glow */}
        <circle cx={center} cy={center} r={coreR * 2.5} fill="rgba(168,85,247,0.08)" />
        <motion.circle
          cx={center}
          cy={center}
          r={coreR}
          style={{ fill: 'var(--color-base-100)', stroke: 'var(--color-primary)', transformOrigin: 'center' }}
          strokeWidth="2"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <motion.circle
          cx={center}
          cy={center}
          r={coreR * 0.5}
          fill="#cfae7e"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </svg>

      {/* Agent nodes as HTML for icons */}
      {positions.map((pos, i) => {
        const agent = AGENTS[i];
        const state = agentStates[agent.id];
        const accent = ACCENT[agent.accent];
        const Icon = ICONS[agent.icon];
        return (
          <div
            key={agent.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: pos.x, top: pos.y }}
          >
            <motion.div
              animate={
                state === 'working'
                  ? { scale: [1, 1.1, 1] }
                  : state === 'completed'
                    ? { scale: [1, 1.15, 1] }
                    : { scale: 1 }
              }
              transition={{ duration: 1.5, repeat: state === 'working' ? Infinity : 0 }}
              className={cn(
                'flex h-14 w-14 items-center justify-center rounded-full border-2 backdrop-blur-md',
                state === 'waiting' && 'border-white/60 bg-white/30',
                state === 'working' && cn(accent.border, accent.bg, 'shadow-glow'),
                state === 'communicating' && 'border-violet-500/25 bg-violet-500/10 shadow-glow',
                state === 'completed' && 'border-success/40 bg-success/10',
                state === 'failed' && 'border-error/40 bg-error/10',
              )}
            >
              {state === 'completed' ? (
                <Check size={20} className="text-success-500" />
              ) : state === 'failed' ? (
                <AlertTriangle size={20} className="text-error-500" />
              ) : state === 'working' ? (
                <Loader2 size={20} className={cn('animate-spin', accent.text)} />
              ) : (
                <Icon size={20} className={state === 'waiting' ? 'text-muted-500' : accent.text} />
              )}
            </motion.div>
            <div className="mt-1.5 w-24 -translate-x-1/2 text-center" style={{ marginLeft: 28 }}>
              <p className="text-[10px] font-medium leading-tight text-muted-500">
                {agent.name.replace(' Agent', '')}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Progress Panel ──────────────────────────────────────────────────────

function ProgressPanel({ progress, stage }: { progress: number; stage: string }) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-purple-500">Progress</p>
          <motion.p
            key={Math.round(progress)}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            className="font-display text-5xl font-bold text-base-content"
          >
            {progress}
            <span className="text-2xl text-muted-500">%</span>
          </motion.p>
        </div>
        <p className="mb-2 text-right text-sm text-muted-500">{stage}…</p>
      </div>

      {/* Glowing progress bar */}
      <div className="relative mt-4 h-4 overflow-hidden rounded-full bg-white/40">
        <motion.div
          className="relative h-full rounded-full bg-gradient-to-r from-purple-500 via-violet-400 to-fuchsia-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {/* Glowing leading edge */}
          {progress > 0 && progress < 100 && (
            <div className="absolute right-0 top-0 h-full w-8 rounded-full bg-white/40 blur-sm" />
          )}
          {/* Shimmer */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 2s linear infinite',
            }}
          />
        </motion.div>
      </div>
    </div>
  );
}

// ─── Stats Grid ──────────────────────────────────────────────────────────

function StatsGrid({
  stats,
  coverage,
  iteration,
  gaps,
}: {
  stats: ResearchStats;
  coverage: number;
  iteration: number;
  gaps: number;
}) {
  const items = [
    { label: 'Sources Found', value: stats.sourcesFound, icon: Database, color: 'text-purple-500' },
    { label: 'Claims Extracted', value: stats.claimsExtracted, icon: Layers, color: 'text-violet-400' },
    { label: 'Verified Claims', value: stats.verifiedClaims, icon: ClipboardCheck, color: 'text-success-500' },
    { label: 'Evidence Coverage', value: `${coverage}%`, icon: Target, color: 'text-violet-500' },
    { label: 'Iteration', value: iteration, icon: RefreshCw, color: 'text-purple-500' },
    { label: 'Knowledge Gaps', value: gaps, icon: AlertTriangle, color: 'text-warning-500' },
  ];
  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map((item) => (
        <div key={item.label} className="glass-card !p-3">
          <item.icon size={14} className={item.color} />
          <p className="mt-2 font-display text-xl font-bold text-base-content">{item.value}</p>
          <p className="text-[10px] leading-tight text-muted-500">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

// ─── Agent Card ──────────────────────────────────────────────────────────

function AgentCard({
  name,
  icon: Icon,
  accent,
  state,
  task,
}: {
  name: string;
  icon: typeof Network;
  accent: { ring: string; text: string; bg: string; border: string };
  state: AgentState;
  task?: string;
}) {
  const style = STATE_STYLES[state];
  return (
    <div
      className={cn(
        'glass-card p-4 transition-all',
        state === 'working' && 'shadow-glow',
        state === 'completed' && 'opacity-80',
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-xl border',
            state === 'waiting' ? 'border-white/60 bg-white/30' : cn(accent.border, accent.bg),
          )}
        >
          {state === 'completed' ? (
            <Check size={18} className="text-success-500" />
          ) : state === 'working' ? (
            <Loader2 size={18} className={cn('animate-spin', accent.text)} />
          ) : state === 'failed' ? (
            <AlertTriangle size={18} className="text-error-500" />
          ) : (
            <Icon size={18} className={state === 'waiting' ? 'text-muted-500' : accent.text} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-base-content">{name}</h3>
          <p className={cn('text-xs font-medium', style.color)}>{style.label}</p>
        </div>
        <StateIndicator state={state} />
      </div>
      <div className="mt-3 min-h-[2rem]">
        <AnimatePresence mode="wait">
          {task && (
            <motion.p
              key={task}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="text-xs leading-relaxed text-muted-500"
            >
              {task}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StateIndicator({ state }: { state: AgentState }) {
  if (state === 'completed') return <Check size={16} className="text-success-500" />;
  if (state === 'failed') return <AlertTriangle size={16} className="text-error-500" />;
  if (state === 'working') return <Loader2 size={16} className="animate-spin text-purple-500" />;
  return <Circle size={10} className="text-muted-400" />;
}

// ─── Timeline ────────────────────────────────────────────────────────────

function Timeline({ currentStageIndex, progress }: { currentStageIndex: number; progress: number }) {
  return (
    <div className="glass-card p-6">
      <h3 className="mb-5 text-sm font-semibold text-base-content">Research Timeline</h3>
      <div className="space-y-1">
        {RESEARCH_STAGES.map((s, i) => {
          const done = i < currentStageIndex || progress >= s.range[1];
          const current = i === currentStageIndex && progress < 100;
          return (
            <div key={s.key} className="flex items-center gap-3">
              <div className="flex flex-col items-center">
                <motion.div
                  animate={current ? { scale: [1, 1.15, 1] } : {}}
                  transition={{ duration: 1.5, repeat: current ? Infinity : 0 }}
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs',
                    done && 'border-success/40 bg-success/10 text-success-500',
                    current && 'border-purple-500/25 bg-purple-500/10 text-purple-500 shadow-glow',
                    !done && !current && 'border-white/60 bg-white/30 text-muted-400',
                  )}
                >
                  {done ? <Check size={12} /> : i + 1}
                </motion.div>
                {i < RESEARCH_STAGES.length - 1 && (
                  <div
                    className={cn('h-6 w-0.5', done ? 'bg-success/30' : 'bg-white/40')}
                  />
                )}
              </div>
              <span
                className={cn(
                  'text-sm',
                  done && 'text-base-content',
                  current && 'font-medium text-purple-500',
                  !done && !current && 'text-muted-500',
                )}
              >
                {s.label}
              </span>
              {current && (
                <span className="ml-auto font-mono text-xs text-purple-500">
                  {s.range[0]}–{s.range[1]}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Activity Feed ───────────────────────────────────────────────────────

function ActivityFeed({ activities }: { activities: AgentActivity[] }) {
  return (
    <div className="glass-card flex flex-col p-6">
      <h3 className="mb-4 text-sm font-semibold text-base-content">Live Agent Activity</h3>
      <div className="max-h-[340px] space-y-1 overflow-y-auto">
        <AnimatePresence initial={false}>
          {activities.map((act) => (
            <motion.div
              key={act.id}
              initial={{ opacity: 0, x: -12, height: 0 }}
              animate={{ opacity: 1, x: 0, height: 'auto' }}
              className="flex items-start gap-3 rounded-lg px-3 py-2 hover:bg-white/60"
            >
              <ActivityIcon kind={act.kind} />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-base-content">{act.message}</p>
                <p className="text-xs text-muted-400">
                  {AGENTS.find((a) => a.id === act.agent)?.name ?? act.agent}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {activities.length === 0 && (
          <div className="flex items-center gap-2 px-3 py-6 text-sm text-muted-500">
            <Circle size={8} className="animate-pulse text-purple-500" />
            Waiting for agents to initialize…
          </div>
        )}
      </div>
    </div>
  );
}

function ActivityIcon({ kind }: { kind: AgentActivity['kind'] }) {
  if (kind === 'success') return <Check size={14} className="mt-1 text-success-500" />;
  if (kind === 'warning') return <AlertTriangle size={14} className="mt-1 text-warning-500" />;
  if (kind === 'error') return <AlertTriangle size={14} className="mt-1 text-error-500" />;
  return <Circle size={8} className="mt-1.5 text-purple-500" />;
}

// ─── Status Pill ─────────────────────────────────────────────────────────

function StatusPill({ iteration }: { iteration: number }) {
  return (
    <span className="badge border border-purple-500/25 bg-purple-500/10 text-purple-500">
      <RefreshCw size={12} /> Iteration {iteration}
    </span>
  );
}
