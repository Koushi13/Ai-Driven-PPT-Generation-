**Ready for review**Select text to add comments on the plan

# SlideForge AI — Presentation Generation Platform

## Context

Build an AI-powered platform where users type "prepare me a slide for {topic}" and the system generates a full PowerPoint presentation using Ollama cloud LLMs (LangGraph/LangChain), RAG, PPTXGenJS for chart/diagram/table assembly, and Pollinations.ai for background images. Clean split-screen UI: chat on left, live PPT preview on right. Supports English + Tanglish.

---

## Feature List

| #  | Feature                                                                     | Priority |
| -- | --------------------------------------------------------------------------- | -------- |
| 1  | SVG template gallery (5 templates, pre-chat selection)                      | P0       |
| 2  | Split-screen chat + PPT preview                                             | P0       |
| 3  | Chat-based slide generation ("prepare me a slide for X")                    | P0       |
| 4  | LangGraph 4-agent workflow (content → structure → images → assembly)     | P0       |
| 5  | PPTXGenJS slide assembly (title, bullets, tables, flowcharts, architecture) | P0       |
| 6  | Pollinations.ai background images → temp/{session_id}/                     | P0       |
| 7  | Download as PPT                                                             | P0       |
| 8  | Download as PDF (PNG array → reportlab)                                    | P1       |
| 9  | Session memory (LangGraph MemorySaver, keyed by session_id)                 | P0       |
| 10 | Ollama cloud model selector (dropdown)                                      | P0       |
| 11 | English / Tanglish language toggle                                          | P1       |
| 12 | RAG pipeline (nomic-embed-text-v2-moe + ChromaDB)                           | P1       |
| 13 | Real-time streaming chat responses (SSE)                                    | P0       |
| 14 | Slide thumbnail strip navigator                                             | P1       |
| 15 | Temp folder cleanup job (24hr TTL)                                          | P1       |

---

## 5 SVG Templates

| ID                    | Name              | Style                 | Colors                      |
| --------------------- | ----------------- | --------------------- | --------------------------- |
| `corporate_blue`    | Corporate Blue    | Formal, clean         | #0052CC / #FFFFFF / #172B4D |
| `tech_dark`         | Tech Dark         | Dark, neon accents    | #0A0A0F / #06B6D4 / #7C3AED |
| `creative_gradient` | Creative Gradient | Vibrant, modern       | purple→cyan gradient       |
| `minimal_mono`      | Minimal Mono      | Ultra-minimal         | #111 / #FFF / #888          |
| `tamil_heritage`    | Tamil Heritage    | Kolam pattern, earthy | #8B4513 / #D4A017 / #F5F0E8 |

Each template exposes: `colors`, `fonts`, `titleSlide.patternSvg`, `contentSlide.bulletStyle`, `pptxTheme` config.

---

## Tech Stack

### Frontend

* **Next.js 14** (App Router, `use client` for PPTXGenJS)
* **TypeScript**
* **Tailwind CSS + Radix UI** (accessible headless primitives)
* **Framer Motion** (slide transitions)
* **Zustand** (session, presentation, UI state)
* **PPTXGenJS 3.12** (client-side PPT assembly, dynamic import)
* **Mermaid.js** (diagram → canvas → PNG for PPTXGenJS)
* **html-to-image** (slide capture for PDF export)
* **Noto Sans Tamil** (Google Font, for Tanglish mode)

### Backend

* **Python FastAPI + Uvicorn**
* **LangChain 0.2 + LangGraph 0.1** (agent orchestration + session memory)
* **langchain-ollama** (ChatOllama, streaming)
* **LangGraph MemorySaver** (per-session conversation memory)
* **ChromaDB** (vector store for RAG)
* **nomic-embed-text-v2-moe** (via Ollama: `nomic-embed-text-v2-moe:latest`)
* **httpx** (async Pollinations.ai calls)
* **python-pptx + Pillow** (optional server-side PPTX ops)
* **reportlab** (PDF assembly from slide PNGs)
* **aiofiles** (async temp file writes)

### Infrastructure

* Ollama running at `http://localhost:11434` (cloud models as listed)
* Pollinations.ai: `https://image.pollinations.ai/prompt/{prompt}` (free, no auth)
* Temp storage: `backend/temp/{session_id}/slide{n}_bg.png`
* ChromaDB persisted at `backend/chroma_db/`

---

## Project Structure

```
slide-gen-platform/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                  # Template gallery landing
│   │   │   ├── chat/page.tsx             # Split-screen chat+preview
│   │   │   └── layout.tsx               # Noto Sans Tamil + Inter fonts
│   │   ├── components/
│   │   │   ├── TemplateGallery/
│   │   │   │   ├── index.tsx
│   │   │   │   └── TemplateCard.tsx      # SVG preview + select button
│   │   │   ├── ChatPanel/
│   │   │   │   ├── index.tsx            # 40% width, flex col
│   │   │   │   ├── MessageBubble.tsx    # streaming text render
│   │   │   │   └── ChatInput.tsx        # textarea + send
│   │   │   ├── PPTPreview/
│   │   │   │   ├── index.tsx            # 60% width
│   │   │   │   └── SlideNavigator.tsx   # thumbnail strip + arrows
│   │   │   ├── SlideRenderer/
│   │   │   │   ├── TitleSlide.tsx
│   │   │   │   ├── ContentSlide.tsx
│   │   │   │   ├── DiagramSlide.tsx     # Mermaid.js render
│   │   │   │   ├── TableSlide.tsx
│   │   │   │   └── TimelineSlide.tsx
│   │   │   ├── ModelSelector/index.tsx  # Ollama model dropdown
│   │   │   └── LanguageToggle/index.tsx # EN / Tanglish
│   │   ├── lib/
│   │   │   ├── pptxgen.ts               # PPTXGenJS wrapper (dynamic import)
│   │   │   ├── api.ts                   # fetch + SSE client
│   │   │   ├── types.ts                 # PresentationJSON, SlideData, etc.
│   │   │   └── templates/
│   │   │       ├── corporate-blue.ts
│   │   │       ├── tech-dark.ts
│   │   │       ├── creative-gradient.ts
│   │   │       ├── minimal-mono.ts
│   │   │       └── tamil-heritage.ts
│   │   ├── store/
│   │   │   ├── useSessionStore.ts       # sessionId, model, language, template
│   │   │   └── usePresentationStore.ts  # slides, currentSlide, loading
│   │   └── hooks/
│   │       ├── useChat.ts              # SSE streaming
│   │       └── useExport.ts           # PPT + PDF download
│   ├── public/templates/              # Static SVG previews for gallery
│   ├── next.config.js                 # webpack fs:false, API proxy rewrite
│   ├── tailwind.config.ts
│   └── package.json
│
└── backend/
    ├── app/
    │   ├── main.py                    # FastAPI app, CORS, static /temp mount
    │   ├── config.py                  # Pydantic Settings (.env)
    │   ├── routers/
    │   │   ├── chat.py               # POST /api/chat (SSE streaming)
    │   │   ├── slides.py             # POST /api/generate-slides
    │   │   ├── images.py             # POST /api/generate-image
    │   │   ├── sessions.py           # GET/DELETE /api/session/{id}
    │   │   ├── models.py             # GET /api/models (Ollama /api/tags)
    │   │   └── export.py             # POST /api/export/pdf
    │   ├── agents/
    │   │   ├── state.py              # PresentationState TypedDict
    │   │   ├── content_agent.py      # topic extract + outline
    │   │   ├── structure_agent.py    # slide JSON generation
    │   │   ├── image_agent.py        # Pollinations prompt + download
    │   │   └── assembly_agent.py     # validate + finalize JSON
    │   ├── services/
    │   │   ├── llm_service.py        # LangGraph compile + MemorySaver
    │   │   ├── rag_service.py        # ChromaDB + nomic retriever
    │   │   ├── pollinations.py       # async image download + save
    │   │   └── export_service.py     # reportlab PDF assembly
    │   ├── models/
    │   │   ├── slide_models.py       # Pydantic: SlideJSON, SlideData, etc.
    │   │   └── chat_models.py        # ChatRequest, SlideGenRequest
    │   └── utils/
    │       ├── session_manager.py    # in-memory session registry
    │       └── file_manager.py       # temp dir create/cleanup
    ├── temp/                          # .gitignore'd, session image storage
    ├── chroma_db/                     # .gitignore'd, persistent vector store
    ├── requirements.txt
    ├── .env.example
    └── run.py                         # uvicorn entry
```

---

## LangGraph Workflow

```
START
  │
  ▼
[content_agent]     ← topic extract, RAG retrieval, outline gen
  │
  ▼
[structure_agent]   ← slide JSON (title/type/bullets/diagram/table per slide)
  │                   retry up to 3x on malformed JSON
  ▼
[image_agent]       ← Pollinations prompt per slide → download → save path
  │
  ▼
[assembly_agent]    ← validate, inject image paths, return final JSON
  │
  ▼
END
```

**State** (`agents/state.py`): `user_prompt`, `session_id`, `model_name`, `language`, `template`, `topic`, `outline`, `slide_structure`, `image_prompts`, `final_presentation`, `errors`, `retry_count`

 **Session memory** : `MemorySaver` compiled into graph, invoked with `config={"configurable": {"thread_id": session_id}}`

---

## Slide JSON Schema (backend → frontend)

```json
{
  "presentation": {
    "title": "string",
    "template": "tech_dark",
    "language": "en|tanglish",
    "slides": [
      {
        "id": 1,
        "type": "title|content|diagram|table|architecture|timeline",
        "title": "string",
        "content": ["bullet1", "bullet2"],
        "diagram": { "type": "flowchart", "mermaid_dsl": "graph TD; A-->B" },
        "table": { "headers": [], "rows": [] },
        "background_image_url": "/temp/{session_id}/slide1_bg.png",
        "notes": "speaker notes"
      }
    ]
  }
}
```

---

## API Endpoints

| Method | Path                     | Description                                   |
| ------ | ------------------------ | --------------------------------------------- |
| POST   | `/api/chat`            | SSE stream: general chat + slide detection    |
| POST   | `/api/generate-slides` | Full slide JSON generation (non-streaming)    |
| POST   | `/api/generate-image`  | Pollinations proxy + save to temp             |
| GET    | `/api/session/{id}`    | Session history                               |
| DELETE | `/api/session/{id}`    | Clear session + delete temp files             |
| GET    | `/api/models`          | Available Ollama models (live from /api/tags) |
| POST   | `/api/export/pdf`      | PNG array → reportlab PDF → file response   |

**SSE format** (chat endpoint):

```
data: {"type": "text", "content": "..."}\n\n
data: {"type": "slide_json", "content": {...}}\n\n
data: {"type": "done"}\n\n
```

---

## UI Layout (Split Screen)

```
┌─────────────────────────────────────────────────────────────┐
│  SlideForge AI  │  [Model: gemma3:12b-cloud ▼]  │ [EN|TA] │
├────────────────────────┬────────────────────────────────────┤
│  Chat  (40%)           │  Preview  (60%)                    │
│                        │  ┌──────────────────────────────┐  │
│  ┌──────────────────┐  │  │         [Slide Canvas]       │  │
│  │ 🤖 Processing... │  │  │                              │  │
│  └──────────────────┘  │  └──────────────────────────────┘  │
│                        │   ◀  Slide 2 / 8  ▶               │
│  ┌──────────────────┐  │  [Thumbnail strip]                 │
│  │ User message     │  │                                    │
│  └──────────────────┘  │  [⬇ PPT]  [⬇ PDF]                │
│  ──────────────────    │                                    │
│  [type here...] [➤]   │                                    │
└────────────────────────┴────────────────────────────────────┘
```

Dark theme: bg `#0A0A0F`, cards `#12121A`, border `#1E1E2E`, accent `#7C3AED`

---

## Ollama Model List (UI Dropdown)

Default: `gemma3:12b-cloud`

Grouped options:

* **Fast** : gemma3:4b-cloud, ministral-3:3b-cloud, ministral-3:8b-cloud, gemini-3-flash-preview:cloud
* **Balanced** : gemma3:12b-cloud, gemma3:27b-cloud, ministral-3:14b-cloud, devstral-small-2:24b-cloud
* **Powerful** : mistral-large-3:675b-cloud, qwen3.5:397b-cloud, deepseek-v3.1:671b-cloud, kimi-k2:1t-cloud, devstral-2:123b-cloud
* **Specialist** : glm-5:cloud, cogito-2.1:671b-cloud, gpt-oss:120b-cloud

---

## Pollinations Integration

* Endpoint: `GET https://image.pollinations.ai/prompt/{encoded_prompt}?width=1280&height=720&model=flux&nologo=true`
* Called by `image_agent` per slide
* Files saved: `backend/temp/{session_id}/slide{id}_bg.png`
* Served as static: `app.mount("/temp", StaticFiles(directory="temp"))`
* Rate limit mitigation: sequential calls with 500ms delay + exponential backoff retry
* 24hr cleanup via FastAPI startup background task

---

## Tanglish Support

* Language toggle in header (EN / தமிழ்+EN)
* When `tanglish` mode:
  * System prompt suffix: *"Mix Tamil words naturally within English. Use Tamil script for key concepts. Keep technical terms in English."*
  * Recommended models: gemma3:27b-cloud or gemma3:12b-cloud (verified Tamil support)
  * Font: `Noto Sans Tamil` loaded via `next/font/google`
  * PPTX font: `"Noto Sans Tamil"` set in PPTXGenJS for Tamil slides
  * UI labels partially translated (e.g., "தயாரிக்க" for Generate)

---

## RAG Pipeline

* Embeddings: `nomic-embed-text-v2-moe:latest` via Ollama (`OllamaEmbeddings`)
* Vector store: ChromaDB persisted at `./chroma_db/`
* Retriever: MMR, k=5, fetch_k=20
* Used in `content_agent`: retrieve context before outline generation
* Fallback: if nomic-embed fails, use `nomic-embed-text:latest` (standard, smaller)

---

## Phases & Milestones

### Phase 1 — Foundation (Days 1–3)

* [ ] Backend scaffold: FastAPI, routers stubbed, Pydantic models, config.py
* [ ] Frontend scaffold: Next.js 14, Tailwind, Zustand stores, folder structure
* [ ] next.config.js webpack fs:false + API proxy
* [ ] `GET /api/models` → live Ollama model list

* **Milestone** : Both servers start, `/api/models` returns model list

### Phase 2 — LangGraph + Ollama (Days 4–6)

* [ ] `agents/state.py` PresentationState TypedDict
* [ ] All 4 agents implemented with JSON output parsing + retry logic
* [ ] `llm_service.py` graph compiled with MemorySaver
* [ ] `POST /api/generate-slides` end-to-end
* [ ] `POST /api/chat` SSE streaming

* **Milestone** : Type prompt → backend returns valid slide JSON

### Phase 3 — PPTXGenJS + Slide Renderer (Days 7–9)

* [ ] `frontend/src/lib/pptxgen.ts` all slide type handlers
* [ ] SlideRenderer components (TitleSlide, ContentSlide, DiagramSlide, TableSlide, TimelineSlide)
* [ ] Mermaid.js → canvas → PNG for diagram slides
* [ ] PPT download trigger

* **Milestone** : Slide JSON → downloadable PPTX opens in PowerPoint

### Phase 4 — UI + Templates (Days 10–12)

* [ ] Template gallery landing page (5 SVG template cards)
* [ ] Split-screen chat/preview layout
* [ ] ChatPanel with streaming message render
* [ ] PPTPreview with SlideNavigator + thumbnail strip
* [ ] ModelSelector, LanguageToggle components
* [ ] All 5 template TS config files + SVG previews

* **Milestone** : Full UI flow: select template → chat → see preview

### Phase 5 — Pollinations Images (Days 13–14)

* [ ] `pollinations.py` service with retry + save
* [ ] `image_agent.py` integrated into LangGraph
* [ ] Temp directory management + 24hr cleanup task
* [ ] Static file serving `/temp/`
* [ ] Background image displayed in slide preview

* **Milestone** : Generated slides show AI backgrounds from Pollinations

### Phase 6 — RAG (Days 15–16)

* [ ] `rag_service.py` with ChromaDB + nomic embeddings
* [ ] Seed knowledge base (presentation best practices docs)
* [ ] Integrate retrieval into `content_agent`
* [ ] Fallback to nomic-embed-text if v2-moe fails

* **Milestone** : RAG context improves outline quality (verifiable via logs)

### Phase 7 — Tanglish + PDF + Polish (Days 17–20)

* [ ] Tanglish system prompt mode + Noto Sans Tamil font
* [ ] `export_service.py` reportlab PDF from slide PNGs
* [ ] `POST /api/export/pdf` endpoint + frontend hook
* [ ] Loading skeletons, toast errors, keyboard navigation
* [ ] Responsive layout (mobile: tabbed)
* [ ] End-to-end testing + bug fixes

* **Milestone** : Complete demo: EN + Tanglish, PPT + PDF download

---

## Key Dependencies

### frontend/package.json (key additions)

```
pptxgenjs: ^3.12.0
zustand: ^4.5.x
mermaid: ^10.9.x
framer-motion: ^11.x
html-to-image: ^1.11.x
@radix-ui/react-select, react-dialog, react-tabs, react-scroll-area
lucide-react
uuid
react-markdown + remark-gfm
```

### backend/requirements.txt

```
fastapi, uvicorn[standard], python-dotenv, pydantic-settings
langchain==0.2.x, langchain-community, langchain-ollama, langgraph==0.1.x
langchain-chroma, chromadb
httpx, aiofiles
python-pptx, reportlab, Pillow
```

---

## Architectural Risks & Mitigations

| Risk                                       | Mitigation                                                                 |
| ------------------------------------------ | -------------------------------------------------------------------------- |
| Ollama cloud model names non-standard      | `GET /api/models` fetches live from Ollama `/api/tags`; don't hardcode |
| LLM JSON output malformed (small models)   | JsonOutputParser → OutputFixingParser → regex fallback; max 3 retries    |
| PPTXGenJS SSR fail in Next.js              | `dynamic import`, all usage in `'use client'` components               |
| nomic-embed-text-v2-moe OOM                | Lazy load; fallback to `nomic-embed-text:latest`; check Ollama has it    |
| Pollinations rate limits                   | Sequential calls + 500ms delay + exponential backoff                       |
| Tamil font in PPTX missing on user machine | Download dialog warning + instructions slide in PPTX                       |
| MemorySaver lost on restart                | Document limitation; use localStorage for session_id persistence           |

---

## Verification (End-to-End Test)

1. Start backend: `uvicorn app.main:app --reload` (port 8000)
2. Start frontend: `npm run dev` (port 3000)
3. Open `localhost:3000` → 5 template cards visible
4. Select "Tech Dark" → navigate to `/chat`
5. Model selector shows Ollama cloud models
6. Type: "Prepare me a slide for Machine Learning in Healthcare"
7. Streaming chat response appears in left panel
8. After ~10s: right panel shows 8-10 slides with backgrounds
9. Navigate thumbnails, verify all slide types rendered
10. Click "⬇ PPT" → file downloads, opens in PowerPoint without errors
11. Click "⬇ PDF" → PDF downloads with all slides
12. Toggle to Tanglish → re-send → verify Tamil words in content
13. DELETE session → `temp/{session_id}/` folder deleted

---

## Critical Files (reference during implementation)

* `backend/app/agents/state.py` — shared PresentationState, all agents depend on this
* `backend/app/services/llm_service.py` — LangGraph graph compilation, MemorySaver, streaming
* `backend/app/agents/structure_agent.py` — most complex prompt; JSON slide schema generation
* `frontend/src/lib/pptxgen.ts` — PPTXGenJS wrapper, all 6 slide type handlers
* `frontend/src/lib/templates/tamil-heritage.ts` — most unique template, sets pattern for all others
* `frontend/src/app/chat/page.tsx` — split-screen layout orchestration
* `frontend/src/store/useSessionStore.ts` — session_id, model, template, language state
