"""
CONVERA AI — Pydantic schemas for API request/response validation.
"""

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


# ── Auth ──────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


# ── User ──────────────────────────────────────────────────────────────────

class UserResponse(BaseModel):
    id: UUID
    email: str
    name: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ── Research ──────────────────────────────────────────────────────────────

class ResearchCreate(BaseModel):
    question: str = Field(..., min_length=10, max_length=2000)
    mode: str = Field("standard", pattern="^(quick|standard|deep)$")
    objectives: List[str] = Field(default_factory=list)
    sources: List[str] = Field(default_factory=list)
    max_iterations: int = Field(2, ge=1, le=10)


class ResearchResponse(BaseModel):
    id: UUID
    question: str
    mode: str
    objectives: List[str]
    sources: List[str]
    status: str
    progress: int
    iteration: int
    max_iterations: int
    current_stage: str
    current_agent: Optional[str]
    stats_sources_found: int
    stats_claims_extracted: int
    stats_verified_claims: int
    stats_evidence_coverage: int
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True


class ResearchStatusResponse(BaseModel):
    id: UUID
    status: str
    progress: int
    iteration: int
    current_stage: str
    current_agent: Optional[str]


# ── Source ────────────────────────────────────────────────────────────────

class SourceResponse(BaseModel):
    id: UUID
    title: str
    url: str
    author: Optional[str]
    published_date: Optional[str]
    type: str
    relevance: int
    credibility: int
    verification: str
    claims_supported: int

    class Config:
        from_attributes = True


# ── Agent Activity ────────────────────────────────────────────────────────

class AgentActivityResponse(BaseModel):
    id: UUID
    agent: str
    state: str
    message: str
    kind: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── Report ────────────────────────────────────────────────────────────────

class FindingSchema(BaseModel):
    id: str
    title: str
    summary: str
    evidence: List[str]
    confidence: int
    source_ids: List[str]


class KnowledgeGapSchema(BaseModel):
    id: str
    description: str
    severity: str


class ReportResponse(BaseModel):
    id: UUID
    project_id: UUID
    title: str
    executive_summary: str
    research_question: str
    methodology: Optional[str]
    findings: List[FindingSchema]
    limitations: List[str]
    conclusion: Optional[str]
    knowledge_gaps: List[KnowledgeGapSchema]
    created_at: datetime

    class Config:
        from_attributes = True


# ── WebSocket Events ──────────────────────────────────────────────────────

class WsEvent(BaseModel):
    """Base structure for WebSocket events sent to the frontend."""
    type: str
    data: dict = Field(default_factory=dict)
