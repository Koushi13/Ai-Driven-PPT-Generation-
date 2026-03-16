"""
RAG service using ChromaDB + Ollama embeddings.

RAG is opt-in through ENABLE_RAG to keep backend startup stable in environments
where Ollama embedding libraries are unavailable or slow to import.
"""

import logging
from functools import lru_cache
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)

_EMBED_MODEL_PRIMARY = "nomic-embed-text-v2-moe"
_EMBED_MODEL_FALLBACK = "nomic-embed-text"


def _rag_enabled() -> bool:
    return bool(getattr(settings, "ENABLE_RAG", False))


@lru_cache(maxsize=1)
def _get_vectorstore():
    if not _rag_enabled():
        return None

    from langchain_ollama import OllamaEmbeddings
    from langchain_chroma import Chroma

    embeddings = None
    for model in (_EMBED_MODEL_PRIMARY, _EMBED_MODEL_FALLBACK):
        try:
            emb = OllamaEmbeddings(model=model, base_url=settings.OLLAMA_BASE_URL)
            emb.embed_query("health check")
            embeddings = emb
            logger.info("RAG using embedding model: %s", model)
            break
        except Exception as exc:
            logger.warning("Embedding model %s unavailable: %s", model, exc)

    if embeddings is None:
        logger.error("No embedding model available; RAG disabled")
        return None

    return Chroma(
        collection_name="slide_knowledge",
        embedding_function=embeddings,
        persist_directory=settings.CHROMA_DB_PATH,
    )


def retrieve_context(query: str, k: int = 4) -> list[str]:
    """Return up to k relevant text chunks for a query."""
    if not _rag_enabled():
        return []

    try:
        vectorstore = _get_vectorstore()
        if vectorstore is None:
            return []
        retriever = vectorstore.as_retriever(search_type="mmr", search_kwargs={"k": k, "fetch_k": 20})
        docs = retriever.invoke(query)
        return [doc.page_content for doc in docs]
    except Exception as exc:
        logger.warning("RAG retrieval failed: %s", exc)
        return []


def index_documents(texts: list[str], metadatas: Optional[list[dict]] = None) -> bool:
    """Add text chunks to the vector store."""
    if not _rag_enabled():
        return False

    try:
        from langchain_core.documents import Document

        vectorstore = _get_vectorstore()
        if vectorstore is None:
            return False

        safe_meta = metadatas if metadatas and len(metadatas) == len(texts) else None
        docs = [
            Document(page_content=text, metadata=safe_meta[index] if safe_meta else {})
            for index, text in enumerate(texts)
        ]
        vectorstore.add_documents(docs)
        return True
    except Exception as exc:
        logger.error("RAG index_documents failed: %s", exc)
        return False
