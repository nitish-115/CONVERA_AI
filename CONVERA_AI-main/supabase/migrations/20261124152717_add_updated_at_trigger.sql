/*
# Add updated_at trigger for research_projects

1. Changes
- Create a trigger function `set_updated_at()` that sets `updated_at = now()` on row update.
- Attach it to `research_projects` via `BEFORE UPDATE` trigger.
2. Notes
- The trigger keeps `updated_at` in sync automatically without application code.
*/

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_research_projects_updated_at ON research_projects;
CREATE TRIGGER trg_research_projects_updated_at
  BEFORE UPDATE ON research_projects
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
