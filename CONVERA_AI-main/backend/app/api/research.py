"""
CONVERA AI — Research API routes.

POST   /research             — create a new research project
GET    /research             — list the authenticated user's projects
GET    /research/{id}        — get a specific project
POST   /research/{id}/start  — start agent execution for a project
GET    /research/{id}/status — get current status
GET    /research/{id}/activities — get agent activity log
GET    /research/{id}/sources — get sources gathered for a project
GET    /research/{id}/report — get the generated report
POST   /research/{id}/documents — upload a document for RAG
DELETE /research/{id}        — delete a project

WebSocket:
WS     /ws/research/{project_id} — real-time agent event stream
"""

from uuid import uuid4
from fastapi import BackgroundTasks
from app.services.research_runner import run_research

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ResearchProject, Source, AgentActivity, Report, UploadedDocument
from app.schemas import (
    ResearchCreate, ResearchResponse, ResearchStatusResponse,
    SourceResponse, AgentActivityResponse, ReportResponse,
)
from app.api.users import get_current_user, security
from app.models import User
from app.config import get_settings
from app.security.validation import validate_file_type
from fastapi import UploadFile, File

router = APIRouter(dependencies=[Depends(security)])
ws_router = APIRouter()
settings = get_settings()


def get_project_for_owner(project_id: str, user: User, db: Session) -> ResearchProject:
    project = db.query(ResearchProject).filter(ResearchProject.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Research project not found")
    if project.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return project


@router.post("", response_model=ResearchResponse, status_code=status.HTTP_201_CREATED)
def create_research(
    payload: ResearchCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = ResearchProject(
        id=uuid4(),
        user_id=current_user.id,
        question=payload.question,
        mode=payload.mode,
        objectives=[o for o in payload.objectives if o.strip()],
        sources=payload.sources,
        max_iterations=payload.max_iterations,
        status="queued",
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.get("", response_model=list[ResearchResponse])
def list_research(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(ResearchProject)
        .filter(ResearchProject.user_id == current_user.id)
        .order_by(ResearchProject.created_at.desc())
        .all()
    )


@router.get("/{project_id}", response_model=ResearchResponse)
def get_research(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_project_for_owner(project_id, current_user, db)


@router.post("/{project_id}/start", response_model=ResearchStatusResponse)
def start_research(
    background_tasks: BackgroundTasks,
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_project_for_owner(project_id, current_user, db)
    project.status = "running"
    project.current_stage = "Initializing Agents"
    db.commit()
    db.refresh(project)
    background_tasks.add_task(run_research, project.id)

    # In production, this dispatches the LangGraph workflow via Celery/background task.
    # The agent service (app.agents.workflow) orchestrates the multi-agent pipeline
    # and streams events via the WebSocket connection.
    return project


@router.get("/{project_id}/status", response_model=ResearchStatusResponse)
def get_status(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_project_for_owner(project_id, current_user, db)


@router.get("/{project_id}/activities", response_model=list[AgentActivityResponse])
def get_activities(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    get_project_for_owner(project_id, current_user, db)
    return (
        db.query(AgentActivity)
        .filter(AgentActivity.project_id == project_id)
        .order_by(AgentActivity.created_at.desc())
        .limit(50)
        .all()
    )


@router.get("/{project_id}/sources", response_model=list[SourceResponse])
def get_sources(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    get_project_for_owner(project_id, current_user, db)
    return (
        db.query(Source)
        .filter(Source.project_id == project_id)
        .order_by(Source.created_at.desc())
        .all()
    )


@router.get("/{project_id}/report", response_model=ReportResponse)
def get_report(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    get_project_for_owner(project_id, current_user, db)
    report = db.query(Report).filter(Report.project_id == project_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not generated yet")
    return report


@router.post("/{project_id}/documents", status_code=status.HTTP_201_CREATED)
async def upload_document(
    project_id: str,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    get_project_for_owner(project_id, current_user, db)

    if not validate_file_type(file.content_type or "", settings.allowed_upload_types_list):
        raise HTTPException(status_code=415, detail="Unsupported file type")

    contents = await file.read()
    if len(contents) > settings.max_upload_size_mb * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large")

    # In production: save to Supabase Storage or local filesystem, then
    # pass to the RAG pipeline (app.rag.ingestion) for chunking + embedding.
    storage_path = f"documents/{project_id}/{uuid4()}"
    doc = UploadedDocument(
        id=uuid4(),
        project_id=project_id,
        filename=file.filename or "untitled",
        storage_path=storage_path,
        mime_type=file.content_type or "application/octet-stream",
        size_bytes=len(contents),
    )
    db.add(doc)
    db.commit()
    return {"id": str(doc.id), "filename": doc.filename}


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_research(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_project_for_owner(project_id, current_user, db)
    db.delete(project)
    db.commit()
    return None


# ── WebSocket: real-time agent events ─────────────────────────────────────

@ws_router.websocket("/ws/research/{project_id}")
async def research_websocket(websocket: WebSocket, project_id: str):
    """
    Streams real-time agent events to the frontend.

    Event types (see app/schemas.py WsEvent):
    - agent_started, agent_progress, agent_completed, agent_failed
    - agent_communication, source_found, claim_extracted, claim_verified
    - knowledge_gap_detected, iteration_started, stage_changed
    - research_progress, report_ready, research_completed

    In production, the LangGraph workflow publishes events to a pub/sub
    channel (e.g., Redis); this WebSocket forwards them to the connected client.
    """
    await websocket.accept()
    try:
        # Authenticate via the query param or first message (JWT)
        # In production: verify the user owns this project before streaming.

        # The workflow runner (app.agents.workflow) would push events here.
        # For now, keep the connection alive — the frontend's mock event
        # service drives the UI until the real backend is connected.
        while True:
            data = await websocket.receive_text()
            # Handle client messages (e.g., pause/cancel commands)
            await websocket.send_json({"type": "ack", "data": {"message": data}})
    except WebSocketDisconnect:
        pass
