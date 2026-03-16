# AI-Driven PPT Generation

An intelligent presentation builder powered by LLMs and RAG. Describe what you need in plain language via a chat interface, and the system generates structured, visually polished PowerPoint slides — complete with AI-generated images, diagrams, tables, and timelines.

---

## Features

- **Conversational slide creation** — chat naturally to build and refine presentations
- **Multi-agent pipeline** — dedicated agents for structure, content, images, and assembly
- **RAG support** — seed a knowledge base (ChromaDB) to ground slide content in your own documents
- **AI image generation** — integrates with Pollinations AI for on-demand slide visuals
- **Diagram support** — Mermaid.js diagrams rendered inside slides
- **Multiple slide types** — Title, Content, Table, Timeline, Diagram
- **5 built-in themes** — Corporate Blue, Creative Gradient, Minimal Mono, Tech Dark, Tamil Heritage
- **Export to PPTX** — download a fully formatted PowerPoint file
- **Session management** — multi-session support with auto-cleanup of expired sessions
- **Local-first LLMs** — runs against a local Ollama instance (no cloud required by default)

---

## Tech Stack

### Backend
| Layer | Technology |
|---|---|
| API | FastAPI |
| LLM orchestration | LangChain + LangGraph |
| Local LLM runtime | Ollama |
| Vector store / RAG | ChromaDB + LangChain-Chroma |
| Image generation | Pollinations AI |
| Export | ReportLab + Pillow |
| Server | Uvicorn (ASGI) |

### Frontend
| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite 7 |
| Styling | Tailwind CSS v4 |
| State management | Zustand |
| PPTX generation | PptxGenJS |
| Diagrams | Mermaid.js |
| UI components | Radix UI primitives |
| Animations | Framer Motion |

---

## Prerequisites

- **Python 3.11+**
- **Node.js 20+**
- **Ollama** running locally at `http://localhost:11434`
  - Pull a model: `ollama pull gemma3:12b` (or any model you prefer)

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Koushi13/Ai-Driven-PPT-Generation-.git
cd Ai-Driven-PPT-Generation-
```

### 2. Backend setup

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your settings (Ollama URL, model name, etc.)

# Start the server
python run.py
```

The API will be available at `http://localhost:8000`.

### 3. Frontend setup

```bash
cd frontend

npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

> **Quick start (Windows):** double-click `start-backend.bat` and `start-frontend.bat` from the project root.

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and adjust as needed:

| Variable | Default | Description |
|---|---|---|
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server URL |
| `DEFAULT_MODEL` | `gemma3:12b-cloud` | Model used for generation |
| `TEMP_DIR` | `./temp` | Temporary file storage |
| `CHROMA_DB_PATH` | `./chroma_db` | Vector store path |
| `MAX_SLIDES` | `15` | Maximum slides per presentation |
| `SESSION_TTL_HOURS` | `24` | Session expiry time |
| `CORS_ORIGINS` | `["http://localhost:3000","http://localhost:5173"]` | Allowed CORS origins |

---

## Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── agents/          # LangGraph multi-agent pipeline
│   │   │   ├── structure_agent.py
│   │   │   ├── content_agent.py
│   │   │   ├── image_agent.py
│   │   │   └── assembly_agent.py
│   │   ├── routers/         # FastAPI route handlers
│   │   ├── services/        # LLM, RAG, export, Ollama services
│   │   ├── models/          # Pydantic data models
│   │   ├── utils/           # Session & file management
│   │   ├── config.py
│   │   └── main.py
│   ├── requirements.txt
│   ├── run.py
│   └── seed_knowledge.py    # Seed ChromaDB with domain documents
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatPanel/       # Conversational UI
│   │   │   ├── PPTPreview/      # Live slide preview + navigator
│   │   │   ├── SlideRenderer/   # Per-slide-type renderers
│   │   │   └── TemplateSidebar/ # Theme picker
│   │   ├── store/               # Zustand stores
│   │   ├── hooks/               # useChat, useExport
│   │   ├── lib/
│   │   │   ├── api.ts           # Backend API client
│   │   │   ├── pptxgen.ts       # PPTX export logic
│   │   │   └── templates/       # Theme definitions
│   │   └── lib/types.ts
│   └── package.json
│
├── start-backend.bat
├── start-frontend.bat
└── README.md
```

---

## Seeding the Knowledge Base

To ground slide generation in your own documents, add files to the knowledge base:

```bash
cd backend
python seed_knowledge.py
```

Edit `seed_knowledge.py` to point at your source documents before running.

---

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/chat` | Send a message, receive slide updates |
| `GET` | `/slides/{session_id}` | Fetch all slides for a session |
| `GET` | `/sessions` | List active sessions |
| `DELETE` | `/sessions/{session_id}` | Delete a session |
| `GET` | `/models` | List available Ollama models |
| `POST` | `/export/{session_id}` | Export presentation as PPTX/PDF |
| `GET` | `/images/{filename}` | Serve generated images |

Interactive docs available at `http://localhost:8000/docs` when the backend is running.

---

## License

MIT
