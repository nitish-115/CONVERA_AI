"""
CONVERA AI — RAG (Retrieval-Augmented Generation) package.

Handles document upload, text extraction, chunking, embedding generation,
vector storage, and semantic retrieval. Uses ChromaDB for vector storage
and keeps source metadata in the relational database.

Pipeline:
  1. Document upload (PDF, TXT, MD, DOCX)
  2. Text extraction (PyMuPDF / python-docx / plain text)
  3. Chunking (recursive character splitter, 1000 chars / 200 overlap)
  4. Embedding generation (OpenAI embeddings or local model)
  5. Vector storage (ChromaDB with metadata)
  6. Semantic retrieval (similarity search with metadata filtering)
"""

from .ingestion import ingest_document, extract_text
from .retrieval import retrieve_relevant_chunks

__all__ = ["ingest_document", "extract_text", "retrieve_relevant_chunks"]
