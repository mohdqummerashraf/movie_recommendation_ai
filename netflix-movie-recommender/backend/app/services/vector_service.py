import json
from pathlib import Path
import chromadb
from app.config import settings
from app.services.embedding_service import EmbeddingService

DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "movies.json"

class VectorService:
    def __init__(self):
        self.embedding = EmbeddingService()
        self.client = chromadb.PersistentClient(path=settings.chroma_path)
        self.collection = self.client.get_or_create_collection(
            name="movies",
            metadata={"hnsw:space": "cosine"}
        )
        self.movies = {m["id"]: m for m in json.loads(DATA_FILE.read_text())}
        self._ensure_index()

    def _ensure_index(self):
        existing = set(self.collection.get()["ids"])
        new_movies = [m for mid, m in self.movies.items() if mid not in existing]
        if new_movies:
            ids = [m["id"] for m in new_movies]
            docs = [self.embedding.movie_text(m) for m in new_movies]
            vectors = self.embedding.encode(docs)
            metadatas = [{
                "title": m["title"], "year": m["year"],
                "genres": ", ".join(m["genres"]), "director": m["director"]
            } for m in new_movies]
            self.collection.add(ids=ids, documents=docs, embeddings=vectors, metadatas=metadatas)

    def all_movies(self):
        return list(self.movies.values())

    def get_movie(self, movie_id: str):
        return self.movies.get(movie_id)

    def similar(self, movie_id: str, limit: int = 8):
        movie = self.get_movie(movie_id)
        if not movie:
            return []
        vector = self.embedding.encode([self.embedding.movie_text(movie)])[0]
        result = self.collection.query(query_embeddings=[vector], n_results=min(limit + 1, len(self.movies)))
        return self._format_results(result, exclude_id=movie_id, limit=limit)

    def personalized(self, liked_ids: list[str], limit: int = 8):
        liked = [self.movies[mid] for mid in liked_ids if mid in self.movies]
        if not liked:
            return self.popular(limit)
        texts = [self.embedding.movie_text(m) for m in liked]
        vectors = self.embedding.encode(texts)
        # Mean user profile vector; normalize so cosine comparison remains meaningful.
        import numpy as np
        profile = np.mean(np.asarray(vectors), axis=0)
        norm = np.linalg.norm(profile)
        if norm:
            profile = profile / norm
        result = self.collection.query(
            query_embeddings=[profile.tolist()],
            n_results=min(limit + len(liked_ids) + 5, len(self.movies))
        )
        return self._format_results(result, exclude_ids=set(liked_ids), limit=limit)

    def search(self, query: str, limit: int = 10):
        vector = self.embedding.encode([query])[0]
        result = self.collection.query(query_embeddings=[vector], n_results=min(limit, len(self.movies)))
        return self._format_results(result, limit=limit)

    def popular(self, limit: int = 8):
        return self.all_movies()[:limit]

    def _format_results(self, result, exclude_id=None, exclude_ids=None, limit=8):
        ids = result.get("ids", [[]])[0]
        distances = result.get("distances", [[]])[0]
        excluded = set(exclude_ids or [])
        if exclude_id:
            excluded.add(exclude_id)
        output = []
        for mid, distance in zip(ids, distances):
            if mid in excluded or mid not in self.movies:
                continue
            movie = dict(self.movies[mid])
            movie["similarity"] = round(max(0.0, 1.0 - float(distance)), 4)
            output.append(movie)
            if len(output) >= limit:
                break
        return output
