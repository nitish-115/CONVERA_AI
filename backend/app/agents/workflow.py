"""
CONVERA AI — LangGraph multi-agent research workflow.

This module defines the state graph that orchestrates the six specialized
agents. The graph supports adaptive iterations: when the Verification Agent
detects knowledge gaps, the workflow loops back to the Planning Agent for
additional research.

Workflow:
  START → Planning → [Web Research ‖ Academic Research] → Analysis
        → Verification → Knowledge Gap Decision
          → (evidence sufficient) → Synthesis → Report → END
          → (evidence insufficient) → Planning (iteration N+1)
"""

from __future__ import annotations

from typing import TypedDict, List, Optional, Annotated
from operator import add

from langgraph.graph import StateGraph, END

from app.config import get_settings

settings = get_settings()


class ResearchState(TypedDict):
    """Shared state passed between agents in the workflow graph."""

    project_id: str
    question: str
    mode: str
    objectives: List[str]
    sources: List[str]
    iteration: int
    max_iterations: int

    # Accumulated results
    sub_questions: List[str]
    found_sources: List[dict]
    extracted_claims: List[dict]
    verified_claims: List[dict]
    knowledge_gaps: List[dict]
    evidence_sufficient: bool

    # Output
    report: Optional[dict]
    progress: int
    current_agent: Optional[str]
    error: Optional[str]


# ── Agent node functions ──────────────────────────────────────────────────
# Each node receives and returns the shared ResearchState.
# The actual LLM calls are delegated to app.services.llm_service, which
# supports OpenAI, Anthropic, and Google providers via a unified interface.

def planning_agent(state: ResearchState) -> ResearchState:
    """Decomposes the research question into sub-questions and a plan."""
    state["current_agent"] = "planning"
    state["progress"] = max(state.get("progress", 0), 12)

    # LLM call: given the question and objectives, generate sub-questions.
    # from app.services.llm_service import generate_sub_questions
    # state["sub_questions"] = generate_sub_questions(state["question"], state["objectives"])

    # Placeholder until LLM service is connected:
    if not state.get("sub_questions"):
        state["sub_questions"] = [state["question"]]

    return state


def web_research_agent(state: ResearchState) -> ResearchState:
    """Searches the open web for relevant sources."""
    state["current_agent"] = "web_research"
    state["progress"] = max(state.get("progress", 0), 28)

    # from app.services.search_service import search_web
    # web_results = search_web(state["sub_questions"], max_results=10)
    # state["found_sources"].extend(web_results)

    return state


def academic_research_agent(state: ResearchState) -> ResearchState:
    """Retrieves peer-reviewed papers from academic databases."""
    state["current_agent"] = "academic_research"
    state["progress"] = max(state.get("progress", 0), 35)

    # from app.services.search_service import search_academic
    # academic_results = search_academic(state["sub_questions"], max_results=10)
    # state["found_sources"].extend(academic_results)

    return state


def analysis_agent(state: ResearchState) -> ResearchState:
    """Extracts claims and key insights from gathered sources."""
    state["current_agent"] = "analysis"
    state["progress"] = max(state.get("progress", 0), 50)

    # from app.services.llm_service import extract_claims
    # claims = extract_claims(state["found_sources"])
    # state["extracted_claims"] = claims

    return state


def verification_agent(state: ResearchState) -> ResearchState:
    """Cross-checks extracted claims against multiple independent sources."""
    state["current_agent"] = "verification"
    state["progress"] = max(state.get("progress", 0), 68)

    # from app.services.llm_service import verify_claims
    # state["verified_claims"] = verify_claims(state["extracted_claims"], state["found_sources"])

    return state


def knowledge_gap_agent(state: ResearchState) -> ResearchState:
    """Detects knowledge gaps and decides whether another iteration is needed."""
    state["current_agent"] = "verification"
    state["progress"] = max(state.get("progress", 0), 80)

    # from app.services.llm_service import detect_knowledge_gaps
    # state["knowledge_gaps"] = detect_knowledge_gaps(state["verified_claims"])
    # state["evidence_sufficient"] = len(state["knowledge_gaps"]) == 0
    #   or state["iteration"] >= state["max_iterations"]

    # Default: sufficient if we've hit max iterations
    state["evidence_sufficient"] = state.get("iteration", 1) >= state.get("max_iterations", 2)

    return state


def synthesis_agent(state: ResearchState) -> ResearchState:
    """Composes the final structured research report."""
    state["current_agent"] = "synthesis"
    state["progress"] = 95

    # from app.services.llm_service import generate_report
    # state["report"] = generate_report(state)

    return state


def report_generator(state: ResearchState) -> ResearchState:
    """Finalizes the report and marks the project complete."""
    state["current_agent"] = "synthesis"
    state["progress"] = 100
    return state


# ── Conditional routing ───────────────────────────────────────────────────

def should_continue(state: ResearchState) -> str:
    """Routes after knowledge gap detection: iterate or synthesize."""
    if state.get("evidence_sufficient", True):
        return "synthesize"
    if state.get("iteration", 1) >= state.get("max_iterations", 2):
        return "synthesize"
    return "replan"


def replan(state: ResearchState) -> ResearchState:
    """Increments iteration and resets for another research pass."""
    state["iteration"] = state.get("iteration", 1) + 1
    return state


# ── Graph construction ────────────────────────────────────────────────────

def build_research_graph():
    """
    Builds the LangGraph state graph for the CONVERA research workflow.

    Returns a compiled graph that can be invoked with an initial ResearchState.
    """
    graph = StateGraph(ResearchState)

    graph.add_node("planning", planning_agent)
    graph.add_node("web_research", web_research_agent)
    graph.add_node("academic_research", academic_research_agent)
    graph.add_node("analysis", analysis_agent)
    graph.add_node("verification", verification_agent)
    graph.add_node("knowledge_gap", knowledge_gap_agent)
    graph.add_node("replan", replan)
    graph.add_node("synthesis", synthesis_agent)
    graph.add_node("report", report_generator)

    # Entry
    graph.set_entry_point("planning")

    # Planning → parallel research
    graph.add_edge("planning", "web_research")
    graph.add_edge("planning", "academic_research")

    # Research → analysis (join)
    graph.add_edge("web_research", "analysis")
    graph.add_edge("academic_research", "analysis")

    # Analysis → verification → knowledge gap
    graph.add_edge("analysis", "verification")
    graph.add_edge("verification", "knowledge_gap")

    # Knowledge gap → conditional: synthesize or replan
    graph.add_conditional_edges(
        "knowledge_gap",
        should_continue,
        {
            "synthesize": "synthesis",
            "replan": "replan",
        },
    )

    # Replan loops back to planning
    graph.add_edge("replan", "planning")

    # Synthesis → report → END
    graph.add_edge("synthesis", "report")
    graph.add_edge("report", END)

    return graph.compile()
