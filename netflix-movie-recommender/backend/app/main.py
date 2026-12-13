from fastapi import FastAPI, Depends, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.config import settings
from app.database import Base, engine, get_db
from app.models import UserLike
from app.schemas import LikeRequest
from app.services.vector_service import VectorService

Base.metadata.create_all(bind=engine)
app = FastAPI(title="CineMatch Movie Recommendation API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://127.0.0.1:3000"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"]
)
vectors = VectorService()

@app.get("/health")
def health():
    return {"status": "ok", "vector_collection": "movies", "movie_count": len(vectors.all_movies())}

@app.get("/api/movies")
def list_movies():
    return vectors.all_movies()

@app.get("/api/movies/{movie_id}")
def get_movie(movie_id: str):
    movie = vectors.get_movie(movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    return movie

@app.get("/api/movies/{movie_id}/similar")
def similar_movies(movie_id: str, limit: int = 8):
    if not vectors.get_movie(movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")
    return vectors.similar(movie_id, max(1, min(limit, 20)))

@app.get("/api/search")
def search_movies(q: str, limit: int = 10):
    if not q.strip():
        return []
    return vectors.search(q, max(1, min(limit, 20)))

@app.get("/api/recommendations")
def recommendations(x_user_id: str = Header(default="demo-user"), db: Session = Depends(get_db)):
    liked_ids = db.scalars(select(UserLike.movie_id).where(UserLike.user_id == x_user_id)).all()
    return vectors.personalized(list(liked_ids), limit=10)

@app.get("/api/likes")
def get_likes(x_user_id: str = Header(default="demo-user"), db: Session = Depends(get_db)):
    return db.scalars(select(UserLike.movie_id).where(UserLike.user_id == x_user_id)).all()

@app.post("/api/movies/{movie_id}/like")
def like_movie(movie_id: str, body: LikeRequest, x_user_id: str = Header(default="demo-user"), db: Session = Depends(get_db)):
    if not vectors.get_movie(movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")
    existing = db.query(UserLike).filter_by(user_id=x_user_id, movie_id=movie_id).first()
    if body.liked and not existing:
        db.add(UserLike(user_id=x_user_id, movie_id=movie_id))
    elif not body.liked and existing:
        db.delete(existing)
    db.commit()
    return {"movie_id": movie_id, "liked": body.liked}
