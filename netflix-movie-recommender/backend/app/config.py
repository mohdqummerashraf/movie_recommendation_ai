from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    chroma_path: str = "./chroma_data"
    database_url: str = "sqlite:///./cinematch.db"
    model_name: str = "sentence-transformers/all-MiniLM-L6-v2"
    frontend_origin: str = "http://localhost:3000"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
