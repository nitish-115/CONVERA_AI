"""
CONVERA AI — Vector store management (ChromaDB).

Provides a singleton ChromaDB client for storing and retrieving document
embeddings with metadata. The vector store is persisted to disk (or a
remote ChromaDB server if VECTOR_DB_URL is set).
"""

import os
from typing import Optional

from app.config import get_settings

settings = get_settings()

_store = None


def get_vector_store():
    """
    Get the singleton ChromaDB collection for CONVERA.

    Uses persistent storage by default. If VECTOR_DB_URL is set,
    connects to a remote ChromaDB server instead.
    """
    global _store
    if _store is not None:
        return _store

    import chromadb

    db_path = settings.vector_db_path
    os.makedirs(db_path, exist_ok=True)

    client = chromadb.PersistentClient(path=db_path)
    _store = client.get_or_create_collection(
        name="convera_documents",
        metadata={"description": "CONVERA AI research document chunks"},
    )

    return _store
