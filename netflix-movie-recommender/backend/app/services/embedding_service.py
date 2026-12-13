from sentence_transformers import SentenceTransformer
from app.config import settings

class EmbeddingService:
    def __init__(self):
        self.model = SentenceTransformer(settings.model_name)

    def movie_text(self, movie: dict) -> str:
        return (
            f"Title: {movie['title']}. "
            f"Overview: {movie['overview']} "
            f"Genres: {', '.join(movie['genres'])}. "
            f"Director: {movie['director']}. "
            f"Cast: {', '.join(movie['cast'])}."
        )

    def encode(self, texts: list[str]):
        # normalize_embeddings=True makes inner product equivalent to cosine similarity.
        return self.model.encode(texts, normalize_embeddings=True).tolist()
