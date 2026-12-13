"""
CONVERA AI — Agent orchestration package.

This module defines the six specialized agents and the LangGraph workflow
that coordinates them. Each agent has a clear responsibility and communicates
results through the shared graph state.

Agents:
  1. Planning Agent      — decomposes the research question into sub-questions
  2. Web Research Agent  — searches the open web for sources
  3. Academic Research Agent — retrieves peer-reviewed papers
  4. Analysis Agent      — extracts claims and key insights
  5. Verification Agent  — cross-checks claims against multiple sources
  6. Synthesis Agent     — composes the final structured report
"""

from .workflow import build_research_graph, ResearchState

__all__ = ["build_research_graph", "ResearchState"]
