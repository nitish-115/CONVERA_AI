// CONVERA AI — shared domain types
// These mirror the backend API contracts defined in /backend. Mock services
// and real WebSocket events both produce these shapes.

export type AgentId =
  | 'planning'
  | 'web_research'
  | 'academic_research'
  | 'analysis'
  | 'verification'
  | 'synthesis';

export type AgentState =
  | 'waiting'
  | 'working'
  | 'communicating'
  | 'completed'
  | 'failed';

export type ResearchStatus =
  | 'draft'
  | 'queued'
  | 'running'
  | 'paused'
  | 'completed'
  | 'failed';

export type ResearchMode = 'quick' | 'standard' | 'deep';

export type SourceType = 'web' | 'academic' | 'news' | 'report' | 'document';

export type VerificationStatus = 'verified' | 'partially_verified' | 'unverified' | 'conflicting';

export interface AgentDefinition {
  id: AgentId;
  name: string;
  description: string;
  icon: string; // lucide icon name
  accent: string; // tailwind color class root
}

export interface AgentActivity {
  id: string;
  agent: AgentId;
  state: AgentState;
  message: string;
  timestamp: string;
  kind: 'info' | 'success' | 'warning' | 'error';
}

export interface Source {
  id: string;
  title: string;
  url: string;
  author: string | null;
  publishedDate: string | null;
  type: SourceType;
  relevance: number; // 0-100
  credibility: number; // 0-100
  verification: VerificationStatus;
  claimsSupported: number;
}

export interface Claim {
  id: string;
  text: string;
  sourceIds: string[];
  verified: boolean;
  confidence: number; // 0-100
  conflicting: boolean;
}

export interface KnowledgeGap {
  id: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
}

export interface ResearchProject {
  id: string;
  userId: string;
  question: string;
  mode: ResearchMode;
  objectives: string[];
  sources: SourceType[];
  status: ResearchStatus;
  progress: number; // 0-100
  iteration: number;
  maxIterations: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  stats: ResearchStats;
  currentStage: string;
  currentAgent: AgentId | null;
}

export interface ResearchStats {
  sourcesFound: number;
  claimsExtracted: number;
  verifiedClaims: number;
  evidenceCoverage: number; // 0-100
}

export interface ResearchReport {
  id: string;
  projectId: string;
  title: string;
  executiveSummary: string;
  researchQuestion: string;
  methodology: string;
  findings: Finding[];
  limitations: string[];
  conclusion: string;
  knowledgeGaps: KnowledgeGap[];
  createdAt: string;
}

export interface Finding {
  id: string;
  title: string;
  summary: string;
  evidence: string[];
  confidence: number;
  sourceIds: string[];
}

// WebSocket event payloads
export type WsEvent =
  | { type: 'agent_started'; agent: AgentId }
  | { type: 'agent_progress'; agent: AgentId; message: string }
  | { type: 'agent_completed'; agent: AgentId }
  | { type: 'agent_failed'; agent: AgentId; error: string }
  | { type: 'agent_communication'; from: AgentId; to: AgentId }
  | { type: 'source_found'; source: Source }
  | { type: 'claim_extracted'; claim: Claim }
  | { type: 'claim_verified'; claimId: string; verified: boolean }
  | { type: 'knowledge_gap_detected'; gap: KnowledgeGap }
  | { type: 'iteration_started'; iteration: number }
  | { type: 'stage_changed'; stage: string; progress: number }
  | { type: 'research_progress'; progress: number; currentAgent: AgentId | null }
  | { type: 'report_ready'; report: ResearchReport }
  | { type: 'research_completed'; projectId: string };

export interface ResearchStage {
  key: string;
  label: string;
  range: [number, number];
}
