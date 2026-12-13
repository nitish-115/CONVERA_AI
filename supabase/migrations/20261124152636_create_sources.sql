/*
# Create sources table

1. New Tables
- `sources` — stores sources gathered during research.
  - id (uuid, primary key)
  - project_id (uuid, FK to research_projects, cascade delete)
  - title (text)
  - url (text)
  - author (text, nullable)
  - published_date (text, nullable — flexible date format)
  - type (text: web | academic | news | report | document)
  - relevance (int 0-100)
  - credibility (int 0-100)
  - verification (text: verified | partially_verified | unverified | conflicting)
  - claims_supported (int, default 0)
  - created_at (timestamptz)
2. Indexes
- idx_sources_project_id on project_id
3. Security
- Enable RLS on sources.
- Grant CRUD to authenticated.
- Access scoped through parent project ownership.
*/

CREATE TABLE IF NOT EXISTS sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  url text NOT NULL,
  author text,
  published_date text,
  type text NOT NULL CHECK (type IN ('web', 'academic', 'news', 'report', 'document')),
  relevance int NOT NULL DEFAULT 0 CHECK (relevance >= 0 AND relevance <= 100),
  credibility int NOT NULL DEFAULT 0 CHECK (credibility >= 0 AND credibility <= 100),
  verification text NOT NULL DEFAULT 'unverified' CHECK (verification IN ('verified', 'partially_verified', 'unverified', 'conflicting')),
  claims_supported int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sources_project_id ON sources(project_id);

ALTER TABLE sources ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON sources TO authenticated;

DROP POLICY IF EXISTS "select_own_sources" ON sources;
CREATE POLICY "select_own_sources"
  ON sources FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = sources.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "insert_own_sources" ON sources;
CREATE POLICY "insert_own_sources"
  ON sources FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = sources.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "update_own_sources" ON sources;
CREATE POLICY "update_own_sources"
  ON sources FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = sources.project_id AND research_projects.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = sources.project_id AND research_projects.user_id = auth.uid()));

DROP POLICY IF EXISTS "delete_own_sources" ON sources;
CREATE POLICY "delete_own_sources"
  ON sources FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM research_projects WHERE research_projects.id = sources.project_id AND research_projects.user_id = auth.uid()));
