"""
CONVERA AI — LLM service: unified interface for multiple providers.

Supports OpenAI, Anthropic, and Google AI. The provider is selected via
the LLM_PROVIDER environment variable. All provider API keys are read
from environment variables — never hardcoded.

This module is the single integration point for LLM calls across all agents.
"""

from typing import List, Optional
from app.config import get_settings

settings = get_settings()


class LLMService:
    """Unified LLM interface that dispatches to the configured provider."""

    def __init__(self, provider: Optional[str] = None):
        self.provider = provider or settings.llm_provider
        self.model = settings.llm_model
        self._client = None

    def _get_client(self):
        """Lazily initialize the provider client."""
        if self._client is not None:
            return self._client

        if self.provider == "openai":
            from openai import OpenAI
            self._client = OpenAI(api_key=settings.openai_api_key)
        elif self.provider == "anthropic":
            import anthropic
            self._client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
        elif self.provider == "google":
            import google.generativeai as genai
            genai.configure(api_key=settings.google_api_key)
            self._client = genai.GenerativeModel(self.model)
        else:
            raise ValueError(f"Unsupported LLM provider: {self.provider}")

        return self._client

    def complete(self, system_prompt: str, user_prompt: str, max_tokens: int = 4000) -> str:
        """
        Generate a completion from the configured LLM provider.

        In production, this dispatches to the provider-specific SDK.
        Each agent calls this with its specialized system prompt.
        """
        client = self._get_client()

        if self.provider == "openai":
            response = client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                max_tokens=max_tokens,
            )
            return response.choices[0].message.content

        elif self.provider == "anthropic":
            response = client.messages.create(
                model=self.model,
                system=system_prompt,
                messages=[{"role": "user", "content": user_prompt}],
                max_tokens=max_tokens,
            )
            return response.content[0].text

        elif self.provider == "google":
            response = client.generate_content(f"{system_prompt}\n\n{user_prompt}")
            return response.text

        return ""

    def generate_sub_questions(self, question: str, objectives: List[str]) -> List[str]:
        """Planning Agent: decompose a research question into sub-questions."""
        prompt = f"Research question: {question}\nObjectives: {', '.join(objectives)}\n\nDecompose into 3-5 focused sub-questions."
        result = self.complete(
            "You are a research planning agent. Break down research questions into specific, answerable sub-questions.",
            prompt,
        )
        return [line.strip() for line in result.strip().split("\n") if line.strip()]

    def extract_claims(self, sources: List[dict]) -> List[dict]:
        """Analysis Agent: extract factual claims from sources."""
        # Implementation: pass sources to LLM, parse claims with source references
        return []

    def verify_claims(self, claims: List[dict], sources: List[dict]) -> List[dict]:
        """Verification Agent: cross-check claims against multiple sources."""
        # Implementation: for each claim, check against sources, assign confidence
        return []

    def detect_knowledge_gaps(self, verified_claims: List[dict]) -> List[dict]:
        """Detect areas where evidence is insufficient."""
        # Implementation: analyze coverage and identify gaps
        return []

    def generate_report(self, state: dict) -> dict:
        """Synthesis Agent: compose the final structured report."""
        # Implementation: generate executive summary, findings, limitations, etc.
        return {}
