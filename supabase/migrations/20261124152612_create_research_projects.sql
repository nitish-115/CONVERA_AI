/*
# Create research_projects table

1. New Tables
- `research_projects` — stores each user's research investigation.
  - id (uuid, primary key)
  - user_id (uuid, owner, defaults to auth.uid(), FK to auth.users)
  - question (text, the research question)
  - mode (text: quick | standard | deep)
  - objectives (text[], research objectives)
  - sources (text[], source types selected)
  - status (text: draft | queued | running | paused | completed | failed)
  - progress (int, 0-100, default 0)
  - iteration (int, current iteration, default 1)
  - max_iterations (int, default 2)
  - current_stage (text, human-readable current stage)
  - current_agent (text, which agent is active)
  - stats_sources_found (int, default 0)
  - stats_claims_extracted (int, default 0)
  - stats_verified_claims (int, default 0)
  - stats_evidence_coverage (int 0-100, default 0)
  - created_at (timestamptz)
  - updated_at (timestamptz)
  - completed_at (timestamptz, nullable)
2. Indexes
- idx_research_projects_user_id on user_id for fast per-user queries
3. Security
- Enable RLS on research_projects.
- Grant CRUD to authenticated only (app has sign-in).
- Owner-scoped CRUD: users can only access their own projects.
*/

CREATE TABLE IF NOT EXISTS research_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  question text NOT NULL,
  mode text NOT NULL DEFAULT 'standard' CHECK (mode IN ('quick', 'standard', 'deep')),
  objectives text[] NOT NULL DEFAULT '{}',
  sources text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'queued', 'running', 'paused', 'completed', 'failed')),
  progress int NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  iteration int NOT NULL DEFAULT 1,
  max_iterations int NOT NULL DEFAULT 2,
  current_stage text NOT NULL DEFAULT 'Initializing Agents',
  current_agent text,
  stats_sources_found int NOT NULL DEFAULT 0,
  stats_claims_extracted int NOT NULL DEFAULT 0,
  stats_verified_claims int NOT NULL DEFAULT 0,
  stats_evidence_coverage int NOT NULL DEFAULT 0 CHECK (stats_evidence_coverage >= 0 AND stats_evidence_coverage <= 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_research_projects_user_id ON research_projects(user_id);

ALTER TABLE research_projects ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON research_projects TO authenticated;

DROP POLICY IF EXISTS "select_own_projects" ON research_projects;
CREATE POLICY "select_own_projects"
  ON research_projects FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_projects" ON research_projects;
CREATE POLICY "insert_own_projects"
  ON research_projects FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_projects" ON research_projects;
CREATE POLICY "update_own_projects"
  ON research_projects FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_projects" ON research_projects;
CREATE POLICY "delete_own_projects"
  ON research_projects FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
