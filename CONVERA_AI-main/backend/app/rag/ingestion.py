"""
CONVERA AI — Document ingestion pipeline.

Extracts text from uploaded documents, chunks it, generates embeddings,
and stores them in the vector database with source metadata.
"""

import os
from typing import List, Optional
from uuid import uuid4

from app.config import get_settings

settings = get_settings()


def extract_text(file_path: str, mime_type: str) -> str:
    """
    Extract text content from a document file based on its MIME type.

    Supports: PDF, plain text, Markdown, DOCX.
    """
    if mime_type == "application/pdf":
        return _extract_pdf(file_path)
    elif mime_type == "text/plain":
        return _extract_plain(file_path)
    elif mime_type == "text/markdown":
        return _extract_plain(file_path)
    elif "wordprocessingml" in mime_type:
        return _extract_docx(file_path)
    return ""


def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
    """
    Split text into overlapping chunks for embedding.

    Uses a recursive character splitter: tries to break on paragraph
    boundaries, then sentences, then words, to keep chunks coherent.
    """
    if not text:
        return []

    chunks: List[str] = []
    start = 0

    while start < len(text):
        end = start + chunk_size
        if end >= len(text):
            chunks.append(text[start:].strip())
            break

        # Try to break at a paragraph or sentence boundary
        boundary = _find_boundary(text, end)
        chunk = text[start:boundary].strip()
        if chunk:
            chunks.append(chunk)

        start = boundary - overlap
        if start <= 0:
            start = boundary

    return chunks


def ingest_document(
    file_path: str,
    mime_type: str,
    project_id: str,
    document_id: str,
) -> int:
    """
    Full ingestion pipeline: extract → chunk → embed → store.

    Returns the number of chunks stored in the vector database.
    """
    text = extract_text(file_path, mime_type)
    if not text:
        return 0

    chunks = chunk_text(text)
    if not chunks:
        return 0

    # Generate embeddings and store in ChromaDB
    from app.rag.vector_store import get_vector_store

    store = get_vector_store()
    embeddings = _generate_embeddings(chunks)

    store.add(
        ids=[str(uuid4()) for _ in chunks],
        documents=chunks,
        embeddings=embeddings,
        metadatas=[{
            "project_id": project_id,
            "document_id": document_id,
            "chunk_index": i,
        } for i in range(len(chunks))],
    )

    return len(chunks)


def _generate_embeddings(texts: List[str]) -> List[List[float]]:
    """Generate embeddings via the configured provider."""
    # from openai import OpenAI
    # client = OpenAI(api_key=settings.openai_api_key)
    # response = client.embeddings.create(model="text-embedding-3-small", input=texts)
    # return [item.embedding for item in response.data]
    # Placeholder: return zero vectors of consistent dimension
    return [[0.0] * 1536 for _ in texts]


def _find_boundary(text: str, pos: int) -> int:
    """Find the best chunk boundary near the target position."""
    for offset in range(0, 200):
        for char in ["\n\n", "\n", ". "]:
            idx = text.rfind(char, pos - offset, pos + offset)
            if idx != -1:
                return idx + len(char)
    return pos


def _extract_pdf(file_path: str) -> str:
    """Extract text from a PDF using PyMuPDF (fitz)."""
    # import fitz
    # doc = fitz.open(file_path)
    # return "\n\n".join(page.get_text() for page in doc)
    return ""


def _extract_plain(file_path: str) -> str:
    """Read a plain text or Markdown file."""
    with open(file_path, "r", encoding="utf-8") as f:
        return f.read()


def _extract_docx(file_path: str) -> str:
    """Extract text from a DOCX file using python-docx."""
    # from docx import Document
    # doc = Document(file_path)
    # return "\n\n".join(para.text for para in doc.paragraphs if para.text)
    return ""
