# AI Learning System

![ss](ss.jpeg)

A self-hosted, personalized AI learning platform powered by local LLMs, knowledge graphs, and retrieval-augmented generation (RAG). Every lesson is dynamically generated and uniquely tailored to the learner's progress, making each session context-aware and non-repetitive.

This project is a reference implementation of the architecture described in the blog post:

> **[Complete Guide: Building a Personalized AI Learning System with Local LLMs, Knowledge Graphs, and Adaptive Learning](https://www.danielkliewer.com/blog/2025-03-30-building-a-personalized-ai-learning-system-with-local-llm)**

For a deeper dive into the design principles and philosophy behind local-first AI systems, see the book **[Sovereign AI: Building Local-First Intelligent Systems](https://www.amazon.com/dp/B0H6RB7D9J)**.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Customization](#customization)
- [Deployment](#deployment)
- [License](#license)
- [Related Resources](#related-resources)

## Features

- **Self-Hosted & Private** — Everything runs locally with no reliance on cloud APIs. Your learning data stays on your machine.
- **Dynamic Lesson Generation** — Each lesson is generated on-the-fly by a local LLM, uniquely adapted to the user's current knowledge level.
- **Knowledge Graph-Driven Curriculum** — Concepts and their relationships are modeled as a directed graph (using NetworkX). The system navigates prerequisite chains and recommends the optimal next topic.
- **Retrieval-Augmented Generation (RAG)** — Prior lessons and concept embeddings stored in ChromaDB are retrieved at generation time to enrich new content with relevant context.
- **Adaptive Difficulty** — The LLM prompt is tuned based on the learner's mastery level (beginner / intermediate / advanced) for each concept.
- **Progress Tracking** — Mastery scores persist in PostgreSQL, and the knowledge graph uses them to decide what to teach next.
- **Content Ingestion** — Upload markdown files to automatically extract headings as concepts, embed them, and add them to both the graph and vector store.
- **Interactive Exercises** — Lessons include practice exercises with AI-generated feedback.

## Architecture

The system follows a modular three-layer design:

```
┌─────────────────────────────────────────────────┐
│                   Frontend                       │
│          Next.js + React + TailwindCSS           │
│  Dashboard │ Lesson UI │ Progress │ Upload       │
└──────────────────────┬──────────────────────────┘
                       │ HTTP (REST API)
┌──────────────────────▼──────────────────────────┐
│                   Backend                        │
│                    FastAPI                       │
│  Content Processing │ Progress │ KG Management   │
└──────┬──────────────────────────────┬───────────┘
       │                              │
┌──────▼──────────┐        ┌─────────▼───────────┐
│   PostgreSQL    │        │     ChromaDB         │
│  User progress  │        │ Vector embeddings    │
│  Lesson history │        │ Semantic search      │
│  Concept graph  │        │                      │
└─────────────────┘        └─────────────────────┘
                              ▲
                              │
┌─────────────────────────────┴───────────────────┐
│                 AI Layer                         │
│   Local LLM (Ollama) │ Knowledge Graph (NetworkX)│
│   Sentence-Transformers │ RAG Pipeline           │
└─────────────────────────────────────────────────┘
```

### Data Flow

1. A user requests a lesson from the frontend (either for a specific concept or via auto-recommendation).
2. The backend queries PostgreSQL for the user's progress and the knowledge graph for prerequisite/concept relationships.
3. If no concept is specified, the knowledge graph recommends the next optimal topic based on current mastery scores.
4. The embedding service generates a query embedding for the chosen concept, and ChromaDB returns semantically similar prior content.
5. The LLM service assembles a prompt containing the concept description, the user's level, previous knowledge, and retrieved context — then calls Ollama to generate a complete lesson.
6. The generated lesson (markdown) is stored in PostgreSQL and returned to the frontend for rendering.

## Tech Stack

### Frontend

| Library | Purpose |
|---|---|
| [Next.js](https://nextjs.org/) (React) | Server-rendered UI framework |
| [TailwindCSS](https://tailwindcss.com/) | Utility-first styling |
| [React-Flow](https://reactflow.dev/) | Knowledge graph visualization |
| [react-markdown](https://github.com/remarkjs/react-markdown) | Lesson content rendering |

### Backend

| Library | Purpose |
|---|---|
| [FastAPI](https://fastapi.tiangolo.com/) | Async Python API |
| [SQLAlchemy](https://www.sqlalchemy.org/) | ORM for PostgreSQL |
| [Pydantic](https://docs.pydantic.dev/) | Data validation |
| [psycopg2-binary](https://www.psycopg.org/) | PostgreSQL driver |

### Databases

| Database | Purpose |
|---|---|
| [PostgreSQL](https://www.postgresql.org/) | Structured data (users, progress, lessons, concepts, relationships) |
| [ChromaDB](https://www.trychroma.com/) | Vector store for semantic search |

### AI Components

| Library | Purpose |
|---|---|
| [Ollama](https://ollama.ai/) | Local LLM runner |
| [Mistral](https://mistral.ai/) / [Llama 3](https://llama.meta.com/) | Recommended open-weight models |
| [NetworkX](https://networkx.org/) | Knowledge graph construction & traversal |
| [Sentence-Transformers](https://www.sbert.net/) | Text embedding generation (default: `all-MiniLM-L6-v2`) |

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL 14+ (running locally or accessible via network)
- [Ollama](https://ollama.ai/) installed and serving a model (e.g. `ollama pull mistral`)

### Backend Setup

```bash
# Clone or create the project, then:
cd backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL connection string and Ollama settings

# Initialize the database
python -c "from app.db.database import engine; from app.models.database import Base; Base.metadata.create_all(bind=engine)"

# Start the backend server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The frontend runs at `http://localhost:3000` and the API at `http://localhost:8000`.

## Usage

1. **Open the dashboard** at `http://localhost:3000`.
2. **Upload learning content** — navigate to the Upload page and submit a markdown file containing headings and paragraphs. The system will parse headings as concepts and add them to the knowledge graph.
3. **Start learning** — go to the Learn page and click "Generate Recommended Lesson" or select a specific topic. The LLM generates a unique lesson with examples and exercises.
4. **Track progress** — as you complete lessons, your mastery level updates. The knowledge graph uses this to recommend the next optimal topic.
5. **Explore the graph** — the Progress page visualizes concept relationships so you can see how topics interconnect.

## Project Structure

```
ai-learning-system/
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   └── app/
│       ├── __init__.py
│       ├── main.py                # FastAPI app, CORS, routes
│       ├── api/
│       │   └── routes.py          # API endpoint definitions
│       ├── db/
│       │   ├── database.py        # SQLAlchemy engine & session
│       │   └── vector_store.py    # ChromaDB client wrapper
│       ├── models/
│       │   └── database.py        # ORM models (User, Concept, Lesson, etc.)
│       └── services/
│           ├── embedding_service.py  # Sentence-Transformer wrapper
│           ├── knowledge_graph.py    # NetworkX graph management
│           └── llm_service.py        # Ollama API client
├── frontend/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx            # Root layout with sidebar
│   │   ├── page.tsx              # Dashboard
│   │   ├── learn/
│   │   │   ├── page.tsx          # Topic selection / recommended lesson
│   │   │   └── [id]/
│   │   │       └── page.tsx      # Lesson viewer
│   │   ├── progress/
│   │   │   └── page.tsx          # Progress & knowledge graph view
│   │   └── upload/
│   │       └── page.tsx          # Markdown content upload
│   ├── components/
│   │   ├── Sidebar.tsx           # Navigation sidebar
│   │   ├── LessonViewer.tsx      # Renders lesson markdown
│   │   └── KnowledgeGraph.tsx    # React-Flow graph visualization
│   └── lib/
│       └── api.ts                # API client helpers
├── .gitignore
└── README.md
```

## Customization

### Changing the LLM Model

Update the `LLM_MODEL` environment variable in `backend/.env`:

```env
LLM_MODEL=llama3
```

Make sure the model is pulled into Ollama:

```bash
ollama pull llama3
```

### Adjusting Lesson Difficulty

The system uses three tiers based on the user's mastery level for a concept:
- **Beginner** (mastery < 0.4)
- **Intermediate** (mastery 0.4–0.8)
- **Advanced** (mastery > 0.8)

You can tune these thresholds in `backend/app/services/llm_service.py` in the `generate_lesson` method.

### Embedding Model

The default embedding model is `all-MiniLM-L6-v2`. To use a different Sentence-Transformer model, pass the model name when initializing `EmbeddingService` in `backend/app/services/embedding_service.py`.

## Deployment

While the system is designed for local-first use, you can deploy it on a private server or LAN:

- **Backend**: Use `gunicorn` with `uvicorn` workers for production: `gunicorn -k uvicorn.workers.UvicornWorker app.main:app`
- **Frontend**: Build with `npm run build` and serve with `next start`
- **Database**: Point to a remote PostgreSQL instance via the `DATABASE_URL` env var
- **Ollama**: Run Ollama on the same machine or a LAN-accessible host; update `OLLAMA_BASE_URL` accordingly

## License

This project is provided as a reference implementation of the concepts discussed in the blog post and book. Use it as a starting point for your own personalized learning system.

## Related Resources

- [Blog Post: Building a Personalized AI Learning System with Local LLMs](https://www.danielkliewer.com/blog/2025-03-30-building-a-personalized-ai-learning-system-with-local-llm)
- [Sovereign AI: Building Local-First Intelligent Systems](https://www.amazon.com/dp/B0H6RB7D9J) — the book that inspired this architecture
- [Ollama](https://ollama.ai/) — run local LLMs effortlessly
- [ChromaDB](https://www.trychroma.com/) — open-source vector database
- [React-Flow](https://reactflow.dev/) — interactive graph visualizations
