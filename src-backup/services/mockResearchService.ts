import type { WsEvent, AgentId } from '@/types';
import { RESEARCH_STAGES } from '@/data/agents';

// ─────────────────────────────────────────────────────────────────────────
// MOCK EVENT SERVICE
//
// Emits structured WebSocket-style events that drive the live research
// workspace. This is a clearly-isolated demo service — the real backend
// will stream these identical event shapes over ws://.../ws/research/{id}.
//
// IMPORTANT: This is NOT a fake progress timer. It emits discrete agent
// lifecycle events (started, progress, completed, communication, etc.)
// that the UI consumes to derive progress, stage, and agent states —
// exactly how the real WebSocket integration will work.
// ─────────────────────────────────────────────────────────────────────────

type Listener = (event: WsEvent) => void;

export class MockResearchEventService {
  private listeners: Set<Listener> = new Set();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private running = false;

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(event: WsEvent) {
    this.listeners.forEach((fn) => fn(event));
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.runSequence();
  }

  stop(): void {
    this.running = false;
    if (this.timer) clearTimeout(this.timer);
  }

  private runSequence() {
    const sequence = buildSequence();
    let delay = 0;
    for (const evt of sequence) {
      delay += evt.gap;
      this.timer = setTimeout(() => {
        if (!this.running) return;
        this.emit(evt.event);
      }, delay);
    }
  }
}

interface TimedEvent {
  event: WsEvent;
  gap: number; // ms before this event
}

function buildSequence(): TimedEvent[] {
  const events: TimedEvent[] = [];
  const push = (event: WsEvent, gap = 600) => events.push({ event, gap });

  // Init
  push({ type: 'stage_changed', stage: 'Initializing Agents', progress: 5 }, 300);
  push({ type: 'agent_started', agent: 'planning' }, 500);

  // Planning
  push({ type: 'stage_changed', stage: 'Planning Research', progress: 12 });
  push({ type: 'agent_progress', agent: 'planning', message: 'Decomposing research question into sub-questions…' });
  push({ type: 'agent_progress', agent: 'planning', message: 'Created research plan with 4 sub-questions' });
  push({ type: 'agent_completed', agent: 'planning' });
  push({ type: 'agent_communication', from: 'planning', to: 'web_research' });
  push({ type: 'agent_communication', from: 'planning', to: 'academic_research' });

  // Gathering
  push({ type: 'stage_changed', stage: 'Gathering Sources', progress: 28 });
  push({ type: 'agent_started', agent: 'web_research' });
  push({ type: 'agent_started', agent: 'academic_research' });
  push({ type: 'agent_progress', agent: 'web_research', message: 'Searching web sources…' });
  push({ type: 'source_found', source: mkSource('web', 'Industry Report: AI in Software Development 2025') });
  push({ type: 'agent_progress', agent: 'academic_research', message: 'Querying academic databases…' });
  push({ type: 'source_found', source: mkSource('academic', 'Peer-reviewed: LLM Impact on Developer Productivity') });
  push({ type: 'source_found', source: mkSource('web', 'Developer Survey: AI Tool Adoption Trends') });
  push({ type: 'source_found', source: mkSource('academic', 'Study: Automation and Knowledge Work') });
  push({ type: 'agent_progress', agent: 'web_research', message: 'Found 12 web sources' });
  push({ type: 'agent_completed', agent: 'web_research' });
  push({ type: 'source_found', source: mkSource('academic', 'Paper: Skills Gap in AI-Assisted Development') });
  push({ type: 'agent_progress', agent: 'academic_research', message: 'Found 7 papers' });
  push({ type: 'agent_completed', agent: 'academic_research' });

  // Analyzing
  push({ type: 'stage_changed', stage: 'Analyzing Evidence', progress: 48 });
  push({ type: 'agent_started', agent: 'analysis' });
  push({ type: 'agent_progress', agent: 'analysis', message: 'Extracting claims from sources…' });
  push({ type: 'claim_extracted', claim: mkClaim('Generative AI assistants reduce task completion time by 30-55%.', ['src_m1', 'src_m2']) });
  push({ type: 'claim_extracted', claim: mkClaim('Junior developers show inconsistent productivity gains.', ['src_m1', 'src_m4']) });
  push({ type: 'claim_extracted', claim: mkClaim('Enterprise hiring for entry-level roles is declining.', ['src_m3']) });
  push({ type: 'agent_progress', agent: 'analysis', message: 'Extracted 18 claims' });
  push({ type: 'agent_completed', agent: 'analysis' });

  // Verifying
  push({ type: 'stage_changed', stage: 'Verifying Claims', progress: 63 });
  push({ type: 'agent_started', agent: 'verification' });
  push({ type: 'agent_progress', agent: 'verification', message: 'Cross-checking claim #1 against 3 sources…' });
  push({ type: 'claim_verified', claimId: 'clm_m1', verified: true });
  push({ type: 'agent_progress', agent: 'verification', message: 'Cross-checking claim #2…' });
  push({ type: 'claim_verified', claimId: 'clm_m2', verified: true });
  push({ type: 'agent_progress', agent: 'verification', message: 'Claim #3 has conflicting evidence' });
  push({ type: 'claim_verified', claimId: 'clm_m3', verified: false });

  // Knowledge gap
  push({ type: 'stage_changed', stage: 'Detecting Knowledge Gaps', progress: 78 });
  push({ type: 'knowledge_gap_detected', gap: { id: 'gap_m1', description: 'Insufficient evidence on long-term employment effects', severity: 'high' } });

  // Iteration 2
  push({ type: 'iteration_started', iteration: 2 });
  push({ type: 'agent_started', agent: 'planning' });
  push({ type: 'agent_progress', agent: 'planning', message: 'Replanning: targeting employment data' });
  push({ type: 'agent_completed', agent: 'planning' });
  push({ type: 'agent_started', agent: 'web_research' });
  push({ type: 'source_found', source: mkSource('report', 'Labor Market Analysis: Tech Hiring 2025') });
  push({ type: 'agent_progress', agent: 'web_research', message: 'Found 8 additional sources' });
  push({ type: 'agent_completed', agent: 'web_research' });
  push({ type: 'agent_started', agent: 'analysis' });
  push({ type: 'claim_extracted', claim: mkClaim('Hiring data shows 15% reduction in entry-level engineering roles.', ['src_m5']) });
  push({ type: 'agent_completed', agent: 'analysis' });
  push({ type: 'agent_started', agent: 'verification' });
  push({ type: 'claim_verified', claimId: 'clm_m4', verified: true });
  push({ type: 'agent_completed', agent: 'verification' });

  // Synthesis
  push({ type: 'stage_changed', stage: 'Generating Report', progress: 92 });
  push({ type: 'agent_started', agent: 'synthesis' });
  push({ type: 'agent_progress', agent: 'synthesis', message: 'Composing executive summary…' });
  push({ type: 'agent_progress', agent: 'synthesis', message: 'Structuring findings with evidence mappings…' });
  push({ type: 'agent_completed', agent: 'synthesis' });
  push({ type: 'report_ready', report: mkReport() });

  // Done
  push({ type: 'stage_changed', stage: 'Complete', progress: 100 });
  push({ type: 'research_completed', projectId: 'prj_live' }, 400);

  return events;
}

let srcCounter = 0;
function mkSource(type: string, title: string) {
  srcCounter++;
  return {
    id: `src_m${srcCounter}`,
    title,
    url: `https://example.org/source-${srcCounter}`,
    author: null,
    publishedDate: '2025-09-01',
    type: type as any,
    relevance: 70 + Math.floor(Math.random() * 30),
    credibility: 60 + Math.floor(Math.random() * 35),
    verification: 'partially_verified' as const,
    claimsSupported: Math.floor(Math.random() * 5) + 1,
  };
}

let clmCounter = 0;
function mkClaim(text: string, sourceIds: string[]) {
  clmCounter++;
  return {
    id: `clm_m${clmCounter}`,
    text,
    sourceIds,
    verified: false,
    confidence: 50 + Math.floor(Math.random() * 40),
    conflicting: false,
  };
}

function mkReport() {
  return {
    id: 'rep_live',
    projectId: 'prj_live',
    title: 'Live Research Report',
    researchQuestion: '',
    executiveSummary: 'Report generated by CONVERA AI.',
    methodology: '',
    findings: [],
    limitations: [],
    conclusion: '',
    knowledgeGaps: [],
    createdAt: new Date().toISOString(),
  };
}

export function stageForProgress(progress: number): string {
  for (const stage of RESEARCH_STAGES) {
    if (progress >= stage.range[0] && progress <= stage.range[1]) {
      return stage.label;
    }
  }
  return 'Complete';
}

export const AGENT_ORDER: AgentId[] = [
  'planning',
  'web_research',
  'academic_research',
  'analysis',
  'verification',
  'synthesis',
];
