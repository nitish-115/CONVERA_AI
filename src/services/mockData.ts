import type {
  AgentActivity,
  Claim,
  ResearchProject,
  ResearchReport,
  Source,
} from '@/types';
import { AGENTS } from '@/data/agents';

// ─────────────────────────────────────────────────────────────────────────
// MOCK DATA SERVICE
//
// This module is a clearly-isolated stand-in for the real FastAPI backend.
// It produces realistic shapes so the UI can be developed and demoed before
// the LangGraph / WebSocket backend is connected. Replace these functions
// with real API calls (see /backend) — the contracts are identical.
// ─────────────────────────────────────────────────────────────────────────

const uid = () => Math.random().toString(36).slice(2, 10);

const now = Date.now();
const iso = (offsetMin: number) => new Date(now - offsetMin * 60_000).toISOString();

export const mockProjects: ResearchProject[] = [
  {
    id: 'prj_001',
    userId: 'demo',
    question: 'What are the major effects of generative AI on software engineering jobs?',
    mode: 'deep',
    objectives: [
      'Identify measurable productivity changes',
      'Assess impact on junior vs senior roles',
      'Evaluate hiring trend shifts',
    ],
    sources: ['web', 'academic', 'news', 'report'],
    status: 'completed',
    progress: 100,
    iteration: 2,
    maxIterations: 5,
    createdAt: iso(7200),
    updatedAt: iso(6800),
    completedAt: iso(6800),
    stats: { sourcesFound: 48, claimsExtracted: 31, verifiedClaims: 24, evidenceCoverage: 86 },
    currentStage: 'Generating Report',
    currentAgent: 'synthesis',
  },
  {
    id: 'prj_002',
    userId: 'demo',
    question: 'How does retrieval-augmented generation affect LLM hallucination rates?',
    mode: 'standard',
    objectives: ['Compare RAG vs baseline hallucination frequency', 'Survey evaluation methods'],
    sources: ['academic', 'web', 'report'],
    status: 'running',
    progress: 62,
    iteration: 1,
    maxIterations: 2,
    createdAt: iso(180),
    updatedAt: iso(4),
    completedAt: null,
    stats: { sourcesFound: 22, claimsExtracted: 14, verifiedClaims: 9, evidenceCoverage: 58 },
    currentStage: 'Verifying Claims',
    currentAgent: 'verification',
  },
  {
    id: 'prj_003',
    userId: 'demo',
    question: 'What are the leading approaches to multi-agent LLM orchestration?',
    mode: 'standard',
    objectives: ['Catalog orchestration frameworks', 'Compare coordination strategies'],
    sources: ['academic', 'web'],
    status: 'completed',
    progress: 100,
    iteration: 1,
    maxIterations: 2,
    createdAt: iso(28800),
    updatedAt: iso(28000),
    completedAt: iso(28000),
    stats: { sourcesFound: 35, claimsExtracted: 22, verifiedClaims: 19, evidenceCoverage: 91 },
    currentStage: 'Generating Report',
    currentAgent: 'synthesis',
  },
  {
    id: 'prj_004',
    userId: 'demo',
    question: 'Are carbon capture technologies scaling fast enough for 2030 targets?',
    mode: 'deep',
    objectives: ['Assess deployment timelines', 'Evaluate policy gaps'],
    sources: ['web', 'academic', 'news', 'report'],
    status: 'failed',
    progress: 34,
    iteration: 1,
    maxIterations: 5,
    createdAt: iso(5000),
    updatedAt: iso(4900),
    completedAt: null,
    stats: { sourcesFound: 9, claimsExtracted: 3, verifiedClaims: 1, evidenceCoverage: 12 },
    currentStage: 'Gathering Sources',
    currentAgent: 'web_research',
  },
];

export const mockSources: Source[] = [
  {
    id: 'src_01',
    title: 'The Impact of Generative AI on Software Developer Productivity',
    url: 'https://example.org/study-genai-dev-productivity',
    author: 'Chen, L. et al.',
    publishedDate: '2025-08-14',
    type: 'academic',
    relevance: 94,
    credibility: 88,
    verification: 'verified',
    claimsSupported: 6,
  },
  {
    id: 'src_02',
    title: 'GitHub Copilot: 55% Faster Task Completion in Controlled Study',
    url: 'https://example.org/github-copilot-study',
    author: 'Kalliamvakou, E.',
    publishedDate: '2025-03-02',
    type: 'report',
    relevance: 89,
    credibility: 82,
    verification: 'verified',
    claimsSupported: 4,
  },
  {
    id: 'src_03',
    title: 'AI Coding Assistants and the Junior Developer Skills Gap',
    url: 'https://example.org/ai-junior-skills-gap',
    author: 'Mendez, R.',
    publishedDate: '2025-09-21',
    type: 'news',
    relevance: 78,
    credibility: 61,
    verification: 'partially_verified',
    claimsSupported: 3,
  },
  {
    id: 'src_04',
    title: 'Enterprise Hiring Trends in the Age of LLMs',
    url: 'https://example.org/enterprise-hiring-llm-trends',
    author: null,
    publishedDate: '2025-10-05',
    type: 'report',
    relevance: 81,
    credibility: 70,
    verification: 'partially_verified',
    claimsSupported: 2,
  },
  {
    id: 'src_05',
    title: 'Long-term Effects of Automation on Knowledge Work',
    url: 'https://example.org/automation-knowledge-work',
    author: 'Acemoglu, D.',
    publishedDate: '2024-11-12',
    type: 'academic',
    relevance: 72,
    credibility: 90,
    verification: 'verified',
    claimsSupported: 5,
  },
  {
    id: 'src_06',
    title: 'Developer Sentiment Survey: AI Tools in Daily Workflows',
    url: 'https://example.org/dev-sentiment-survey',
    author: 'Stack Overflow',
    publishedDate: '2025-07-30',
    type: 'web',
    relevance: 66,
    credibility: 55,
    verification: 'unverified',
    claimsSupported: 1,
  },
];

export const mockClaims: Claim[] = [
  {
    id: 'clm_01',
    text: 'Generative AI coding assistants measurably reduce task completion time for experienced developers.',
    sourceIds: ['src_01', 'src_02'],
    verified: true,
    confidence: 87,
    conflicting: false,
  },
  {
    id: 'clm_02',
    text: 'Junior developers show inconsistent productivity gains and may develop skill deficits.',
    sourceIds: ['src_03', 'src_01'],
    verified: true,
    confidence: 74,
    conflicting: false,
  },
  {
    id: 'clm_03',
    text: 'Enterprise hiring for entry-level engineering roles declined in markets with high AI tool adoption.',
    sourceIds: ['src_04'],
    verified: false,
    confidence: 52,
    conflicting: true,
  },
  {
    id: 'clm_04',
    text: 'Long-term automation trends shift demand toward system design and verification skills.',
    sourceIds: ['src_05'],
    verified: true,
    confidence: 81,
    conflicting: false,
  },
];

export const mockActivities: AgentActivity[] = [
  {
    id: uid(),
    agent: 'planning',
    state: 'completed',
    message: 'Created research plan with 4 sub-questions',
    timestamp: iso(160),
    kind: 'success',
  },
  {
    id: uid(),
    agent: 'web_research',
    state: 'completed',
    message: 'Found 26 web sources',
    timestamp: iso(120),
    kind: 'info',
  },
  {
    id: uid(),
    agent: 'academic_research',
    state: 'completed',
    message: 'Retrieved 14 peer-reviewed papers',
    timestamp: iso(95),
    kind: 'info',
  },
  {
    id: uid(),
    agent: 'analysis',
    state: 'completed',
    message: 'Extracted 31 claims from sources',
    timestamp: iso(60),
    kind: 'success',
  },
  {
    id: uid(),
    agent: 'verification',
    state: 'working',
    message: 'Checking claim #24 against 3 sources',
    timestamp: iso(3),
    kind: 'info',
  },
  {
    id: uid(),
    agent: 'verification',
    state: 'communicating',
    message: 'Knowledge gap detected — evidence insufficient',
    timestamp: iso(2),
    kind: 'warning',
  },
  {
    id: uid(),
    agent: 'planning',
    state: 'working',
    message: 'Starting research iteration 2',
    timestamp: iso(1),
    kind: 'info',
  },
];

export const mockReport: ResearchReport = {
  id: 'rep_001',
  projectId: 'prj_001',
  title: 'Generative AI and Software Engineering Jobs: An Evidence-Based Analysis',
  researchQuestion:
    'What are the major effects of generative AI on software engineering jobs?',
  executiveSummary:
    'Generative AI coding assistants produce measurable short-term productivity gains, particularly for experienced developers, but evidence on long-term labor-market effects remains mixed. Hiring data suggests a contraction in entry-level roles in high-adoption markets, while demand for system design and verification skills is rising. Confidence is moderate-to-high on productivity effects and lower on employment displacement.',
  methodology:
    'CONVERA coordinated six specialized agents across two research iterations. Sources included peer-reviewed studies, industry reports, news analysis, and developer surveys. Claims were extracted by the Analysis Agent and cross-verified against at least two independent sources by the Verification Agent. A knowledge gap in entry-level employment data triggered a second iteration focusing on labor-market evidence.',
  findings: [
    {
      id: 'fnd_01',
      title: 'Productivity Gains Are Real but Uneven',
      summary:
        'Controlled studies show 30–55% faster task completion with AI assistants. Gains concentrate among experienced developers; junior developers show inconsistent results.',
      evidence: ['src_01', 'src_02'],
      confidence: 85,
      sourceIds: ['src_01', 'src_02'],
    },
    {
      id: 'fnd_02',
      title: 'Junior Developer Skill Development Is at Risk',
      summary:
        'Over-reliance on AI suggestions may impair foundational skill acquisition for junior engineers, though longitudinal data is limited.',
      evidence: ['src_03', 'src_01'],
      confidence: 72,
      sourceIds: ['src_03', 'src_01'],
    },
    {
      id: 'fnd_03',
      title: 'Hiring Patterns Are Shifting',
      summary:
        'Enterprise hiring data indicates reduced entry-level engineering openings in high-adoption markets, with growing demand for senior and AI-integration roles.',
      evidence: ['src_04'],
      confidence: 58,
      sourceIds: ['src_04'],
    },
    {
      id: 'fnd_04',
      title: 'Skill Demand Moves Toward Systems Thinking',
      summary:
        'Long-term automation research predicts increased demand for system design, evaluation, and oversight skills over implementation work.',
      evidence: ['src_05'],
      confidence: 80,
      sourceIds: ['src_05'],
    },
  ],
  limitations: [
    'Longitudinal data on career trajectories is not yet available.',
    'Developer survey sentiment may not generalize to all regions.',
    'Hiring data reflects a subset of enterprise employers.',
  ],
  conclusion:
    'Generative AI is reshaping software engineering work. Productivity gains are well-supported, but the industry must proactively address junior-developer skill development and shifting hiring patterns. Organizations should invest in verification and system-design capabilities alongside AI tooling adoption.',
  knowledgeGaps: [
    {
      id: 'gap_01',
      description: 'Limited longitudinal data on junior developer career progression with AI tools.',
      severity: 'high',
    },
    {
      id: 'gap_02',
      description: 'Regional variation in hiring impacts is under-documented.',
      severity: 'medium',
    },
  ],
  createdAt: iso(6800),
};

export const agentLabel = (id: string): string =>
  AGENTS.find((a) => a.id === id)?.name ?? id;
