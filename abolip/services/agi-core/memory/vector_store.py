import os
import json
import numpy as np
import asyncio
import structlog
from pathlib import Path

log = structlog.get_logger()


class VectorMemory:
    """
    Long-Term Semantic Memory using FAISS.
    Stores past decisions as semantic vectors for similarity-based recall.
    """

    DIMENSION = 384  # all-MiniLM-L6-v2 output dimension

    def __init__(self):
        from config import get_settings
        settings = get_settings()
        self.index_path = Path(settings.FAISS_INDEX_PATH)
        self.meta_path = self.index_path.with_suffix(".meta.json")
        self.metadata: list[dict] = []
        self._index = None
        self._encoder = None
        self._load()

    def _get_encoder(self):
        if self._encoder is None:
            from sentence_transformers import SentenceTransformer
            self._encoder = SentenceTransformer("all-MiniLM-L6-v2")
        return self._encoder

    def _get_index(self):
        if self._index is None:
            import faiss
            self._index = faiss.IndexFlatL2(self.DIMENSION)
        return self._index

    def _load(self):
        try:
            import faiss
            if self.index_path.exists() and self.meta_path.exists():
                self._index = faiss.read_index(str(self.index_path))
                with open(self.meta_path) as f:
                    self.metadata = json.load(f)
                log.info("FAISS index loaded", vectors=len(self.metadata))
        except Exception as e:
            log.warning("FAISS load failed, starting fresh", error=str(e))

    def _persist(self):
        try:
            import faiss
            self.index_path.parent.mkdir(parents=True, exist_ok=True)
            faiss.write_index(self._get_index(), str(self.index_path))
            with open(self.meta_path, "w") as f:
                json.dump(self.metadata, f, default=str)
        except Exception as e:
            log.error("FAISS persist failed", error=str(e))

    async def add(self, description: str, decision: dict):
        """Embed description and add to FAISS index."""
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, self._add_sync, description, decision)

    def _add_sync(self, description: str, decision: dict):
        encoder = self._get_encoder()
        index = self._get_index()
        vec = encoder.encode([description]).astype(np.float32)
        index.add(vec)
        self.metadata.append({
            "description": description,
            "decision": {
                "id": str(decision.get("id", "")),
                "business_objective": decision.get("business_objective", ""),
                "selected_strategy": decision.get("selected_strategy", {}),
                "outcome_score": decision.get("outcome_score"),
                "trigger_event": decision.get("trigger_event", ""),
            }
        })
        self._persist()
        log.info("Vector added to memory", total=len(self.metadata))

    async def search(self, query: str, top_k: int = 3) -> list[dict]:
        """Retrieve top-k semantically similar past decisions."""
        if not self.metadata:
            return []
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, self._search_sync, query, top_k)

    def _search_sync(self, query: str, top_k: int) -> list[dict]:
        try:
            encoder = self._get_encoder()
            index = self._get_index()
            vec = encoder.encode([query]).astype(np.float32)
            k = min(top_k, len(self.metadata))
            distances, indices = index.search(vec, k)
            results = []
            for dist, idx in zip(distances[0], indices[0]):
                if idx >= 0 and idx < len(self.metadata):
                    similarity = float(1.0 / (1.0 + dist))  # convert L2 to similarity
                    results.append({
                        "similarity": round(similarity, 4),
                        "decision": self.metadata[idx]["decision"],
                    })
            return sorted(results, key=lambda x: x["similarity"], reverse=True)
        except Exception as e:
            log.error("FAISS search failed", error=str(e))
            return []
