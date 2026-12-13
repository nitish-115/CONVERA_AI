import type { AgentDefinition, ResearchStage } from '@/types';

export const AGENTS: AgentDefinition[] = [
  {
    id: 'planning',
    name: 'Planning Agent',
    description: 'Decomposes the research question into a structured plan.',
    icon: 'Network',
    accent: 'cyan',
  },
  {
    id: 'web_research',
    name: 'Web Research Agent',
    description: 'Searches the open web for relevant, current sources.',
    icon: 'Globe',
    accent: 'azure',
  },
  {
    id: 'academic_research',
    name: 'Academic Research Agent',
    description: 'Retrieves peer-reviewed papers and scholarly sources.',
    icon: 'GraduationCap',
    accent: 'violet',
  },
  {
    id: 'analysis',
    name: 'Analysis Agent',
    description: 'Extracts claims and synthesizes key insights.',
    icon: 'Microscope',
    accent: 'cyan',
  },
  {
    id: 'verification',
    name: 'Verification Agent',
    description: 'Cross-checks claims against multiple evidence sources.',
    icon: 'ShieldCheck',
    accent: 'success',
  },
  {
    id: 'synthesis',
    name: 'Synthesis Agent',
    description: 'Composes the final structured research report.',
    icon: 'FileText',
    accent: 'azure',
  },
];

export const AGENT_MAP = Object.fromEntries(
  AGENTS.map((a) => [a.id, a]),
) as Record<string, AgentDefinition>;

export const agentLabel = (id: string): string =>
  AGENTS.find((a) => a.id === id)?.name ?? id;

export const RESEARCH_STAGES: ResearchStage[] = [
  { key: 'init', label: 'Initializing Agents', range: [0, 10] },
  { key: 'planning', label: 'Planning Research', range: [10, 25] },
  { key: 'gathering', label: 'Gathering Sources', range: [25, 45] },
  { key: 'analyzing', label: 'Analyzing Evidence', range: [45, 60] },
  { key: 'verifying', label: 'Verifying Claims', range: [60, 75] },
  { key: 'knowledge_gap', label: 'Detecting Knowledge Gaps', range: [75, 90] },
  { key: 'generating', label: 'Generating Report', range: [90, 100] },
];

export const RESEARCH_MODES = [
  {
    id: 'quick',
    name: 'Quick',
    description: 'Fast overview, fewer sources, single iteration.',
    estimate: '~2 min',
    maxSources: 10,
    maxIterations: 1,
  },
  {
    id: 'standard',
    name: 'Standard',
    description: 'Balanced depth with up to two research iterations.',
    estimate: '~8 min',
    maxSources: 30,
    maxIterations: 2,
  },
  {
    id: 'deep',
    name: 'Deep',
    description: 'Comprehensive investigation with adaptive iterations.',
    estimate: '~20 min',
    maxSources: 80,
    maxIterations: 5,
  },
] as const;
