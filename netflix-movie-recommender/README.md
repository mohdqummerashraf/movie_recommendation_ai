# CineMatch — Full-stack Movie Recommendation System

Netflix-inspired movie discovery application powered by semantic embeddings.

## Stack
- Frontend: Next.js App Router, TypeScript, Tailwind CSS
- Backend: Python, FastAPI
- Embeddings: Sentence Transformers (`all-MiniLM-L6-v2`, 384 dimensions)
- Vector store: ChromaDB (persistent local storage)
- Similarity: cosine distance / cosine similarity
- App data: SQLite + SQLAlchemy (easy local development)

## Features
- Dark streaming-style home page
- Movie catalog and search
- Similar-movie recommendations
- Personalized recommendations from liked movies
- Like/unlike interactions
- Movie detail page
- Automatic sample-catalog embedding/indexing

## Requirements
- Python 3.10+
- Node.js 20+
- 4 GB+ RAM recommended for first model download

## 1. Start the backend

```bash
cd backend
python -m venv .venv
# macOS/Linux
source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

On first startup the Sentence Transformer model is downloaded and the sample catalog is embedded into ChromaDB. This can take a few minutes.

API docs: http://localhost:8000/docs

## 2. Start the frontend

In another terminal:

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open http://localhost:3000

## Recommendation flow
1. Movie metadata is converted into a descriptive text document.
2. Sentence Transformers maps each document to a 384-dimensional dense vector.
3. ChromaDB stores vectors and metadata.
4. Similarity search queries ChromaDB using cosine distance.
5. The API converts distance to similarity (`1 - distance`) and returns ranked movies.
6. Personalized recommendations average the embeddings of movies the user liked, then query the vector store.

## Replace sample data
Edit `backend/app/data/movies.json` using the same fields as the sample. Delete `backend/chroma_data/` and restart the backend to rebuild the index.

For production, use a licensed movie metadata provider such as TMDB and comply with its API and image attribution requirements. This starter intentionally uses local sample data and does not scrape Netflix.

## Important notes
- The demo uses a simple user ID header (`X-User-Id`) and SQLite. It is not production authentication.
- ChromaDB is the vector database; SQLite stores likes.
- This is content-based semantic recommendation. Collaborative filtering, watch-time ranking, cold-start onboarding, caching, and production auth are natural next upgrades.
