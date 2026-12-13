import json

from app.api.try_demo import run_pipeline
from app.database import SessionLocal
from app.models import ResearchProject, Source, Claim, AgentActivity, Report

AGENTS = ["planning", "web_research", "academic_research", "analysis", "verification", "synthesis"]


async def run_research(project_id):
    db = SessionLocal()
    try:
        p = db.get(ResearchProject, project_id)
        for model in (Source, Claim, AgentActivity, Report):
            db.query(model).filter(model.project_id == project_id).delete()
        p.progress = 0
        db.commit()

        rows, text, done_steps = {}, "", 0
        async for raw in run_pipeline(p.question):
            e = json.loads(raw[len("data: "):])
            kind = e["type"]
            if kind == "step":
                agent = AGENTS[e["i"]]
                p.current_agent = agent
                p.current_stage = e.get("text") or f"Running {agent}"
                if e["state"] == "done":
                    done_steps += 1
                    p.progress = min(done_steps * 15, 90)
                    db.add(AgentActivity(project_id=project_id, agent=agent, state="completed", message=e.get("text", "Done")))
            elif kind == "sources":
                for s in e["sources"]:
                    row = Source(project_id=project_id, title=s["title"], url=s["url"], claims_supported=0,
                                 type="academic" if s["kind"] == "paper" else "web")
                    db.add(row)
                    rows[s["n"]] = row
                db.flush()
                p.stats_sources_found = len(rows)
            elif kind == "claims":
                verified = 0
                for c in e["claims"]:
                    used = [rows[n] for n in set(c.get("sources", [])) if n in rows]
                    ok = len(used) >= 2
                    verified += ok
                    for row in used:
                        row.claims_supported += 1
                    db.add(Claim(project_id=project_id, text=c["text"], source_ids=[str(r.id) for r in used],
                                 verified=ok, confidence=80 if ok else 50))
                p.stats_claims_extracted = len(e["claims"])
                p.stats_verified_claims = verified
                p.stats_evidence_coverage = round(100 * verified / len(e["claims"])) if e["claims"] else 0
            elif kind == "token":
                text += e["text"]
                continue
            elif kind == "error":
                raise RuntimeError(e["message"])
            elif kind == "done":
                db.add(Report(project_id=project_id, title=p.question, research_question=p.question,
                              executive_summary=text, methodology="Plan, search, extract, check, write",
                              findings=[], limitations=[], conclusion="", knowledge_gaps=[]))
                p.status, p.progress, p.current_stage = "completed", 100, "Completed"
            db.commit()
    except Exception as exc:
        print("Research failed:", repr(exc))
        db.rollback()
        p = db.get(ResearchProject, project_id)
        p.status, p.current_stage = "failed", str(exc)[:200]
        db.commit()
    finally:
        db.close()
