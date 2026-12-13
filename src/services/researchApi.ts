import { supabase } from '@/lib/supabase';
import type {
  ResearchProject,
  ResearchMode,
  SourceType,
  AgentActivity,
  Source,
  ResearchReport,
} from '@/types';

// ─────────────────────────────────────────────────────────────────────────
// RESEARCH API SERVICE
//
// Real Supabase data layer for CONVERA AI. Replaces the mock data service
// with actual database queries. All queries are owner-scoped via RLS.
// ─────────────────────────────────────────────────────────────────────────

interface CreateResearchInput {
  question: string;
  mode: ResearchMode;
  objectives: string[];
  sources: SourceType[];
  maxIterations: number;
}

export async function createResearch(input: CreateResearchInput): Promise<ResearchProject> {
  const { data, error } = await supabase
    .from('research_projects')
    .insert({
      question: input.question,
      mode: input.mode,
      objectives: input.objectives.filter((o) => o.trim().length > 0),
      sources: input.sources,
      max_iterations: input.maxIterations,
      status: 'queued',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return rowToProject(data);
}

export async function getResearchProjects(): Promise<ResearchProject[]> {
  const { data, error } = await supabase
    .from('research_projects')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map(rowToProject);
}

export async function getResearchProject(id: string): Promise<ResearchProject | null> {
  const { data, error } = await supabase
    .from('research_projects')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? rowToProject(data) : null;
}

export async function deleteResearchProject(id: string): Promise<void> {
  const { error } = await supabase.from('research_projects').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function updateResearchProgress(
  id: string,
  updates: Partial<Pick<ResearchProject, 'progress' | 'status' | 'currentStage' | 'currentAgent' | 'iteration' | 'completedAt'>>,
): Promise<void> {
  const patch: Record<string, unknown> = {};
  if (updates.progress !== undefined) patch.progress = updates.progress;
  if (updates.status !== undefined) patch.status = updates.status;
  if (updates.currentStage !== undefined) patch.current_stage = updates.currentStage;
  if (updates.currentAgent !== undefined) patch.current_agent = updates.currentAgent;
  if (updates.iteration !== undefined) patch.iteration = updates.iteration;
  if (updates.completedAt !== undefined) patch.completed_at = updates.completedAt;

  const { error } = await supabase.from('research_projects').update(patch).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function getAgentActivities(projectId: string): Promise<AgentActivity[]> {
  const { data, error } = await supabase
    .from('agent_activities')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    agent: r.agent,
    state: r.state,
    message: r.message,
    timestamp: r.created_at,
    kind: r.kind,
  }));
}

export async function addAgentActivity(
  projectId: string,
  agent: string,
  state: AgentActivity['state'],
  message: string,
  kind: AgentActivity['kind'],
): Promise<void> {
  const { error } = await supabase.from('agent_activities').insert({
    project_id: projectId,
    agent,
    state,
    message,
    kind,
  });
  if (error) throw new Error(error.message);
}

export async function getSources(projectId: string): Promise<Source[]> {
  const { data, error } = await supabase
    .from('sources')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    url: r.url,
    author: r.author,
    publishedDate: r.published_date,
    type: r.type,
    relevance: r.relevance,
    credibility: r.credibility,
    verification: r.verification,
    claimsSupported: r.claims_supported,
  }));
}

export async function getAllSources(): Promise<Source[]> {
  const { data, error } = await supabase
    .from('sources')
    .select('*, research_projects!inner(user_id)')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    url: r.url,
    author: r.author,
    publishedDate: r.published_date,
    type: r.type,
    relevance: r.relevance,
    credibility: r.credibility,
    verification: r.verification,
    claimsSupported: r.claims_supported,
  }));
}

export async function getAllReports(): Promise<{ report: ResearchReport; project: ResearchProject }[]> {
  const projects = await getResearchProjects();
  const completed = projects.filter((p) => p.status === 'completed');

  const results = await Promise.all(
    completed.map(async (project) => {
      const report = await getReport(project.id);
      return report ? { report, project } : null;
    }),
  );

  return results.filter((r): r is { report: ResearchReport; project: ResearchProject } => r !== null);
}

export async function getReport(projectId: string): Promise<ResearchReport | null> {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('project_id', projectId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return {
    id: data.id,
    projectId: data.project_id,
    title: data.title,
    executiveSummary: data.executive_summary,
    researchQuestion: data.research_question,
    methodology: data.methodology ?? '',
    findings: data.findings ?? [],
    limitations: data.limitations ?? [],
    conclusion: data.conclusion ?? '',
    knowledgeGaps: data.knowledge_gaps ?? [],
    createdAt: data.created_at,
  };
}

export async function getRecentActivities(limit: number = 20): Promise<AgentActivity[]> {
  const { data, error } = await supabase
    .from('agent_activities')
    .select('*, research_projects!inner(user_id)')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    agent: r.agent,
    state: r.state,
    message: r.message,
    timestamp: r.created_at,
    kind: r.kind,
  }));
}

// ── Row mapper ───────────────────────────────────────────────────────────

function rowToProject(r: Record<string, unknown>): ResearchProject {
  return {
    id: r.id as string,
    userId: r.user_id as string,
    question: r.question as string,
    mode: r.mode as ResearchMode,
    objectives: (r.objectives as string[]) ?? [],
    sources: (r.sources as SourceType[]) ?? [],
    status: r.status as ResearchProject['status'],
    progress: r.progress as number,
    iteration: r.iteration as number,
    maxIterations: r.max_iterations as number,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
    completedAt: (r.completed_at as string) ?? null,
    stats: {
      sourcesFound: r.stats_sources_found as number,
      claimsExtracted: r.stats_claims_extracted as number,
      verifiedClaims: r.stats_verified_claims as number,
      evidenceCoverage: r.stats_evidence_coverage as number,
    },
    currentStage: r.current_stage as string,
    currentAgent: (r.current_agent as ResearchProject['currentAgent']) ?? null,
  };
}
