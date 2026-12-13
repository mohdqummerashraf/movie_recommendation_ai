from sqlalchemy import Column, Integer, String, UniqueConstraint
from app.database import Base

class UserLike(Base):
    __tablename__ = "user_likes"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, nullable=False)
    movie_id = Column(String, nullable=False)
    __table_args__ = (UniqueConstraint("user_id", "movie_id", name="uq_user_movie"),)
