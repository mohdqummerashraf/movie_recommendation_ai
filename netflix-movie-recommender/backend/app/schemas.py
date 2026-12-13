from pydantic import BaseModel
from typing import Optional

class Movie(BaseModel):
    id: str
    title: str
    year: int
    overview: str
    genres: list[str]
    director: str
    cast: list[str]
    poster: Optional[str] = None
    backdrop: Optional[str] = None

class LikeRequest(BaseModel):
    liked: bool
