"""
CONVERA AI — Search service for web and academic source retrieval.

Provides a unified interface for searching the open web and academic
databases. Results are normalized into the Source schema format.
"""

from typing import List
from app.security.validation import validate_url


class SearchService:
    """Searches external sources for research materials."""

    def search_web(self, queries: List[str], max_results: int = 10) -> List[dict]:
        """
        Search the open web for sources matching the given queries.

        In production, this uses a search API (e.g., Serper, SerpAPI, or
        a web scraping pipeline). Results are validated and normalized.
        """
        # from app.services.web_search_client import search
        # results = []
        # for query in queries:
        #     raw = search(query, max_results=max_results)
        #     for item in raw:
        #         if validate_url(item.get("url", "")):
        #             results.append(self._normalize(item, "web"))
        # return results
        return []

    def search_academic(self, queries: List[str], max_results: int = 10) -> List[dict]:
        """
        Search academic databases (Semantic Scholar, Google Scholar, etc.).

        Returns peer-reviewed papers with metadata.
        """
        # from app.services.academic_search_client import search
        # Implementation similar to search_web but for academic sources
        return []

    def _normalize(self, item: dict, source_type: str) -> dict:
        """Normalize a raw search result into the Source schema."""
        return {
            "title": item.get("title", ""),
            "url": item.get("url", ""),
            "author": item.get("author"),
            "published_date": item.get("published_date"),
            "type": source_type,
            "relevance": item.get("relevance", 0),
            "credibility": item.get("credibility", 0),
            "verification": "unverified",
            "claims_supported": 0,
        }
