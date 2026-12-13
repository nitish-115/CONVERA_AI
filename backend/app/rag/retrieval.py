"""
CONVERA AI — Semantic retrieval from the vector database.

Provides similarity search over stored document chunks, with metadata
filtering by project and document.
"""

from typing import List, Optional
from app.rag.vector_store import get_vector_store


def retrieve_relevant_chunks(
    query: str,
    project_id: str,
    top_k: int = 5,
) -> List[dict]:
    """
    Retrieve the most relevant document chunks for a query.

    Performs semantic similarity search in the vector database, filtered
    to chunks belonging to the specified project.

    Returns a list of dicts with: text, score, metadata.
    """
    store = get_vector_store()

    # Generate query embedding
    from app.rag.ingestion import _generate_embeddings
    query_embedding = _generate_embeddings([query])[0]

    results = store.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        where={"project_id": project_id},
    )

    if not results or not results.get("documents"):
        return []

    documents = results["documents"][0]
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    return [
        {
            "text": doc,
            "score": 1 - dist if dist else 0,
            "metadata": meta,
        }
        for doc, meta, dist in zip(documents, metadatas, distances)
    ]
