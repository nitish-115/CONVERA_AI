/*
# Create claims, agent_activities, research_iterations, reports, uploaded_documents, audit_logs tables

1. New Tables
- `claims` — extracted claims from sources, linked to projects.
  - id, project_id, text, source_ids (text[]), verified (bool), confidence (int 0-100), conflicting (bool), created_at
- `agent_activities` — log of agent events during research.
  - id, project_id, agent (text), state (text), message (text), kind (text), created_at
- `research_iterations` — tracks each iteration of adaptive research.
  - id, project_id, iteration_number (int), reason (text), started_at, completed_at
- `reports` — final generated reports.
  - id, project_id, title, executive_summary, research_question, methodology, findings (jsonb), limitations (text[]), conclusion, knowledge_gaps (jsonb), created_at
- `uploaded_documents` — metadata for user-uploaded research documents.
  - id, project_id, filename, storage_path, mime_type, size_bytes, created_at
- `audit_logs` — security audit trail for sensitive operations.
  - id, user_id, action (text), resource_type (text), resource_id (text), metadata (jsonb), created_at

2. Indexes
- idx on project_id for all project-scoped tables
- idx on user_id for audit_logs

3. Security
- Enable RLS on all tables.
- Grant CRUD to authenticated on all project-scoped tables.
- Audit logs: SELECT only to authenticated (insert via service_role in edge functions).
- All project-scoped tables use parent-ownership check through research_projects.
*/

-- ── claims ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  text text NOT NULL,
  source_ids text[] NOT NULL DEFAULT '{}',
  verified boolean NOT NULL DEFAULT false,
  confidence int NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 100),
  conflicting boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_claims_project_id ON claims(project_id);

ALTER TABLE claims ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON claims TO authenticated;

DROP POLICY IF EXISTS "select_own_claims" ON claims;
CREATE POLICY "select_own_claims"
  ON claims FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = claims.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "insert_own_claims" ON claims;
CREATE POLICY "insert_own_claims"
  ON claims FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = claims.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "update_own_claims" ON claims;
CREATE POLICY "update_own_claims"
  ON claims FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = claims.project_id AND research_projects.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = claims.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "delete_own_claims" ON claims;
CREATE POLICY "delete_own_claims"
  ON claims FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = claims.project_id AND research_projects.user_id = auth.uid()));

-- ── agent_activities ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS agent_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  agent text NOT NULL,
  state text NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting', 'working', 'communicating', 'completed', 'failed')),
  message text NOT NULL,
  kind text NOT NULL DEFAULT 'info' CHECK (kind IN ('info', 'success', 'warning', 'error')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agent_activities_project_id ON agent_activities(project_id);

ALTER TABLE agent_activities ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON agent_activities TO authenticated;

DROP POLICY IF EXISTS "select_own_activities" ON agent_activities;
CREATE POLICY "select_own_activities"
  ON agent_activities FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = agent_activities.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "insert_own_activities" ON agent_activities;
CREATE POLICY "insert_own_activities"
  ON agent_activities FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = agent_activities.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "update_own_activities" ON agent_activities;
CREATE POLICY "update_own_activities"
  ON agent_activities FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = agent_activities.project_id AND research_projects.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = agent_activities.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "delete_own_activities" ON agent_activities;
CREATE POLICY "delete_own_activities"
  ON agent_activities FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = agent_activities.project_id AND research_projects.user_id = auth.uid()));

-- ── research_iterations ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS research_iterations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  iteration_number int NOT NULL DEFAULT 1,
  reason text,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_research_iterations_project_id ON research_iterations(project_id);

ALTER TABLE research_iterations ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON research_iterations TO authenticated;

DROP POLICY IF EXISTS "select_own_iterations" ON research_iterations;
CREATE POLICY "select_own_iterations"
  ON research_iterations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = research_iterations.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "insert_own_iterations" ON research_iterations;
CREATE POLICY "insert_own_iterations"
  ON research_iterations FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = research_iterations.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "update_own_iterations" ON research_iterations;
CREATE POLICY "update_own_iterations"
  ON research_iterations FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = research_iterations.project_id AND research_projects.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = research_iterations.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "delete_own_iterations" ON research_iterations;
CREATE POLICY "delete_own_iterations"
  ON research_iterations FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = research_iterations.project_id AND research_projects.user_id = auth.uid()));

-- ── reports ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL UNIQUE REFERENCES research_projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  executive_summary text NOT NULL,
  research_question text NOT NULL,
  methodology text,
  findings jsonb NOT NULL DEFAULT '[]',
  limitations text[] NOT NULL DEFAULT '{}',
  conclusion text,
  knowledge_gaps jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reports_project_id ON reports(project_id);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON reports TO authenticated;

DROP POLICY IF EXISTS "select_own_reports" ON reports;
CREATE POLICY "select_own_reports"
  ON reports FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = reports.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "insert_own_reports" ON reports;
CREATE POLICY "insert_own_reports"
  ON reports FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = reports.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "update_own_reports" ON reports;
CREATE POLICY "update_own_reports"
  ON reports FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = reports.project_id AND research_projects.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = reports.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "delete_own_reports" ON reports;
CREATE POLICY "delete_own_reports"
  ON reports FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = reports.project_id AND research_projects.user_id = auth.uid()));

-- ── uploaded_documents ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS uploaded_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  filename text NOT NULL,
  storage_path text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_uploaded_documents_project_id ON uploaded_documents(project_id);

ALTER TABLE uploaded_documents ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON uploaded_documents TO authenticated;

DROP POLICY IF EXISTS "select_own_documents" ON uploaded_documents;
CREATE POLICY "select_own_documents"
  ON uploaded_documents FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = uploaded_documents.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "insert_own_documents" ON uploaded_documents;
CREATE POLICY "insert_own_documents"
  ON uploaded_documents FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = uploaded_documents.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "update_own_documents" ON uploaded_documents;
CREATE POLICY "update_own_documents"
  ON uploaded_documents FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = uploaded_documents.project_id AND research_projects.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = uploaded_documents.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "delete_own_documents" ON uploaded_documents;
CREATE POLICY "delete_own_documents"
  ON uploaded_documents FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = uploaded_documents.project_id AND research_projects.user_id = auth.uid()));

-- ── audit_logs ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL,
  resource_type text,
  resource_id text,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON audit_logs TO authenticated;

DROP POLICY IF EXISTS "select_own_audit_logs" ON audit_logs;
CREATE POLICY "select_own_audit_logs"
  ON audit_logs FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_audit_logs" ON audit_logs;
CREATE POLICY "insert_own_audit_logs"
  ON audit_logs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
