"""
CONVERA AI — SQLAlchemy ORM models.

These models define the database schema. In production, Alembic migrations
manage schema evolution. The frontend uses Supabase (PostgreSQL) with RLS
for direct access; this backend is for the LangGraph agent orchestration
layer and can share the same database.
"""

import uuid
from datetime import datetime

from sqlalchemy import (
    Column, String, Text, Integer, Boolean, DateTime, ForeignKey, JSON, BigInteger
)
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False, default="")
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    refresh_tokens = relationship("RefreshToken", back_populates="user", cascade="all, delete-orphan")
    projects = relationship("ResearchProject", back_populates="user", cascade="all, delete-orphan")


class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token_hash = Column(String(512), unique=True, nullable=False, index=True)
    expires_at = Column(DateTime, nullable=False)
    revoked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="refresh_tokens")


class ResearchProject(Base):
    __tablename__ = "research_projects"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    question = Column(Text, nullable=False)
    mode = Column(String(20), nullable=False, default="standard")
    objectives = Column(ARRAY(Text), nullable=False, default=list)
    sources = Column(ARRAY(Text), nullable=False, default=list)
    status = Column(String(20), nullable=False, default="draft")
    progress = Column(Integer, nullable=False, default=0)
    iteration = Column(Integer, nullable=False, default=1)
    max_iterations = Column(Integer, nullable=False, default=2)
    current_stage = Column(Text, nullable=False, default="Initializing Agents")
    current_agent = Column(String(50), nullable=True)
    stats_sources_found = Column(Integer, nullable=False, default=0)
    stats_claims_extracted = Column(Integer, nullable=False, default=0)
    stats_verified_claims = Column(Integer, nullable=False, default=0)
    stats_evidence_coverage = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="projects")
    project_sources = relationship("Source", back_populates="project", cascade="all, delete-orphan")
    claims = relationship("Claim", back_populates="project", cascade="all, delete-orphan")
    activities = relationship("AgentActivity", back_populates="project", cascade="all, delete-orphan")
    iterations = relationship("ResearchIteration", back_populates="project", cascade="all, delete-orphan")
    report = relationship("Report", back_populates="project", uselist=False, cascade="all, delete-orphan")
    documents = relationship("UploadedDocument", back_populates="project", cascade="all, delete-orphan")


class Source(Base):
    __tablename__ = "sources"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("research_projects.id", ondelete="CASCADE"), nullable=False)
    title = Column(Text, nullable=False)
    url = Column(Text, nullable=False)
    author = Column(Text, nullable=True)
    published_date = Column(String(50), nullable=True)
    type = Column(String(20), nullable=False)
    relevance = Column(Integer, nullable=False, default=0)
    credibility = Column(Integer, nullable=False, default=0)
    verification = Column(String(30), nullable=False, default="unverified")
    claims_supported = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("ResearchProject", back_populates="project_sources")


class Claim(Base):
    __tablename__ = "claims"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("research_projects.id", ondelete="CASCADE"), nullable=False)
    text = Column(Text, nullable=False)
    source_ids = Column(ARRAY(Text), nullable=False, default=list)
    verified = Column(Boolean, nullable=False, default=False)
    confidence = Column(Integer, nullable=False, default=0)
    conflicting = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("ResearchProject", back_populates="claims")


class AgentActivity(Base):
    __tablename__ = "agent_activities"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("research_projects.id", ondelete="CASCADE"), nullable=False)
    agent = Column(String(50), nullable=False)
    state = Column(String(20), nullable=False, default="waiting")
    message = Column(Text, nullable=False)
    kind = Column(String(20), nullable=False, default="info")
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("ResearchProject", back_populates="activities")


class ResearchIteration(Base):
    __tablename__ = "research_iterations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("research_projects.id", ondelete="CASCADE"), nullable=False)
    iteration_number = Column(Integer, nullable=False, default=1)
    reason = Column(Text, nullable=True)
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    project = relationship("ResearchProject", back_populates="iterations")


class Report(Base):
    __tablename__ = "reports"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("research_projects.id", ondelete="CASCADE"), nullable=False, unique=True)
    title = Column(Text, nullable=False)
    executive_summary = Column(Text, nullable=False)
    research_question = Column(Text, nullable=False)
    methodology = Column(Text, nullable=True)
    findings = Column(JSON, nullable=False, default=list)
    limitations = Column(ARRAY(Text), nullable=False, default=list)
    conclusion = Column(Text, nullable=True)
    knowledge_gaps = Column(JSON, nullable=False, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("ResearchProject", back_populates="report")


class UploadedDocument(Base):
    __tablename__ = "uploaded_documents"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("research_projects.id", ondelete="CASCADE"), nullable=False)
    filename = Column(Text, nullable=False)
    storage_path = Column(Text, nullable=False)
    mime_type = Column(String(100), nullable=False)
    size_bytes = Column(BigInteger, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("ResearchProject", back_populates="documents")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    action = Column(String(100), nullable=False)
    resource_type = Column(String(50), nullable=True)
    resource_id = Column(String(100), nullable=True)
    event_metadata = Column("metadata", JSON, nullable=False, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)