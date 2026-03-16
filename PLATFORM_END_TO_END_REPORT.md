# AI PPT Generator Platform - End-to-End Technical Analysis Report

**Prepared for:** Academic project documentation  
**Repository analyzed:** `V:\Projects\Kowshi Projects`  
**Analysis date:** 2026-03-13

## 1. Executive Summary

This platform is an AI-assisted presentation generation system that transforms a natural-language prompt into a multi-slide deck, then allows preview and export to PPTX and PDF.

At a high level:
- The **frontend** is a single-page React + TypeScript app with a three-pane workspace: template picker, chat/generation panel, and live slide preview.
- The **backend** is a FastAPI service that orchestrates a four-stage LangGraph pipeline: content extraction, structure generation, image generation, and final assembly.
- The generation engine uses an Ollama-compatible chat API for language generation and Pollinations for image backgrounds (with a deterministic local placeholder fallback).
- The system supports two display/generation modes:
  - `ai`: image-assisted backgrounds
  - `svg`: structure-first visual mode (diagram/table/timeline emphasis, no image generation stage output)

Core strengths:
- End-to-end automated pipeline from prompt to downloadable assets.
- Streaming SSE progress feedback for user visibility.
- Flexible theming/template system with 5 visual templates.
- Multiple resilience fallbacks at model, image, and assembly layers.

Main constraints observed:
- No authentication/authorization.
- No persistent relational storage (session registry is in-memory).
- No automated test suite in repository.
- Some code paths are present but currently unused by frontend.

---

## 2. System Purpose and Scope

### 2.1 Problem the platform solves
The platform reduces the manual effort of creating presentation decks by automating:
- Topic understanding
- Slide outline generation
- Slide content drafting
- Visual slide type balancing (content/diagram/table/timeline)
- Optional background image generation
- Export packaging

### 2.2 Primary user workflow
1. User selects template, model, language, and visual mode.
2. User enters prompt in chat (for example: "Prepare me a slide for Machine Learning in Healthcare").
3. Backend streams progress/status and returns final slide JSON.
4. Frontend renders generated slides in preview with thumbnail navigation.
5. User exports deck as PPTX or PDF.

---

## 3. Repository and Codebase Footprint

### 3.1 Top-level structure
- `backend/` FastAPI service + LangGraph pipeline + utilities
- `frontend/` React SPA + rendering + export client logic
- `start-backend.bat`, `start-frontend.bat` local startup scripts

### 3.2 Source size snapshot
- Backend Python files: **28** (`backend/app`), approx **1119 lines**
- Frontend source files: **33** (`frontend/src`), approx **2207 lines**

### 3.3 Runtime scripts
- `start-backend.bat` -> launches `python run.py` (host/port from env)
- `start-frontend.bat` -> launches `npm run dev`

---

## 4. Technology Stack

## 4.1 Frontend
- React 19 + TypeScript + Vite 7
- Zustand for state management
- Mermaid for diagram rendering
- html-to-image for DOM capture (PDF workflow)
- PptxGenJS for client-side PPTX export
- Tailwind CSS v4 (used minimally, most UI styling is inline CSS)
- Lucide icons

### 4.2 Backend
- FastAPI + Uvicorn
- Pydantic v2 + pydantic-settings
- LangGraph + LangChain ecosystem
- httpx (sync + async HTTP)
- Pillow for placeholder image generation
- ReportLab for PDF assembly

### 4.3 External/adjacent services
- Ollama-compatible `/api/chat` and `/api/tags`
- Pollinations image API
- Optional Chroma vector store for RAG

---

## 5. High-Level Architecture

```mermaid
flowchart LR
  U["User"] --> FE["Frontend React SPA"]
  FE -->|"POST /api/chat SSE"| BE["FastAPI Backend"]
  FE -->|"POST /api/export/pdf"| BE
  FE -->|"GET /api/models"| BE

  BE --> LG["LangGraph Pipeline"]
  LG --> OLL["Ollama-Compatible LLM API"]
  LG --> POLL["Pollinations Image API"]
  LG --> CH["Chroma RAG (optional)"]

  BE --> TEMP["/temp static files"]
  FE -->|"renders image URLs"| TEMP
```

### 5.1 Architectural style
- Frontend-backend separation with JSON/SSE API boundary
- Orchestrated multi-agent backend pipeline (stateful graph execution)
- Stateless HTTP transport, but session-scoped execution context (UUID)

---

## 6. Frontend End-to-End Analysis

The frontend is a **single-page interface** (no route-based page navigation). The full user experience is composed as one workspace with three persistent panels.

## 6.1 Application shell layout
`App.tsx` renders:
- Header (global controls)
- Body with 3 columns:
  - Template sidebar (left)
  - Chat panel (middle-left)
  - Presentation preview panel (right)

### 6.2 Header controls (functional behavior)
1. **Model selector**
- Calls `/api/models` on mount.
- Falls back to static grouped model list if backend call fails.
- Has migration logic that replaces old `llama3.2:latest` selection with `gemma3:4b-cloud` one time.

2. **Visual mode selector**
- `AI IMG` -> `visual_mode = ai`
- `SVG` -> `visual_mode = svg`

3. **Language toggle**
- `EN` -> English
- `TA+EN` -> Tanglish mixed-language behavior

4. **New session button**
- Clears current presentation state and chat messages.
- Generates a new UUID session in local store.
- Does not call backend session delete endpoint.

### 6.3 Left panel: Template Sidebar
- Displays 5 templates from static template registry.
- Each card shows SVG preview and template name.
- Selected template id stored in session store.

Template catalog:
1. `tech_dark`
2. `corporate_blue`
3. `creative_gradient`
4. `minimal_mono`
5. `tamil_heritage`

### 6.4 Middle panel: Chat Panel
Contains:
- Message timeline (user + assistant bubbles)
- Prompt input textarea
- Send/Stop button

Behavior:
- On submit, user message is appended.
- Assistant placeholder message starts streaming.
- Generation progress bar state is updated through SSE progress events.
- On success, assistant message finalizes and preview updates with returned slides.
- On error, assistant message is finalized with error text.

### 6.5 Right panel: PPT Preview
Features:
- Main slide canvas (16:9)
- Slide index navigation with arrow buttons
- Keyboard left/right navigation support
- Download buttons: PPT and PDF
- Bottom thumbnail strip for quick slide selection

Generation UX:
- While backend runs, progress percentage and stage are shown.
- Empty state shown when no slides yet.

### 6.6 Slide rendering subsystem
`SlideRenderer` delegates by slide type:
- `title` -> `TitleSlide`
- `content` -> `ContentSlide`
- `diagram` or `architecture` -> `DiagramSlide`
- `table` -> `TableSlide`
- `timeline` -> `TimelineSlide`

Rendering characteristics:
- Rich inline CSS styling, scale-aware typography.
- Template-driven colors, fonts, accents, patterns.
- Background image support for title/content slides.
- Mermaid diagram rendering for diagram slides with DSL fallback text.

### 6.7 Frontend state management model
Two Zustand stores:

1. `useSessionStore`
- Persistent fields: sessionId, model, language, templateId, visualMode
- Non-persistent runtime field: availableModels

2. `usePresentationStore`
- Slides, currentSlide, title
- Message history and streaming state
- Generation status/progress flags

### 6.8 Frontend API integration modes
1. **SSE mode (actively used):** `/api/chat`
- Streams text/progress and returns `slide_json` event.

2. **Non-streaming mode (currently unused in UI):** `/api/generate-slides`
- Implemented in API client but not called by components/hooks.

### 6.9 Export mechanisms
1. **PPTX export**
- Uses client-side PptxGenJS.
- Converts each slide into PowerPoint-native elements.
- Attempts to embed rendered Mermaid image (if available in DOM).

2. **PDF export**
- Captures rendered slide DOM as PNG (`html-to-image`).
- Sends base64 slide images to backend `/api/export/pdf`.
- Backend assembles PDF and returns downloadable blob.

---

## 7. Backend End-to-End Analysis

## 7.1 Backend bootstrap and runtime lifecycle
- FastAPI app initialized with CORS middleware.
- `/temp` mounted as static files for generated backgrounds.
- Startup ensures `TEMP_DIR` and `CHROMA_DB_PATH` exist.
- Background cleanup loop runs hourly to remove expired session files.

### 7.2 API endpoint surface
Total endpoints: **8** (including root/health)

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Service identity/status |
| GET | `/health` | Health probe |
| POST | `/api/chat` | SSE chat + slide generation stream |
| POST | `/api/generate-slides` | Non-streaming slide generation |
| POST | `/api/generate-image` | Single image generation utility |
| GET | `/api/models` | Available LLM model list |
| DELETE | `/api/session/{session_id}` | Session cleanup trigger |
| POST | `/api/export/pdf` | PDF assembly from slide images |

### 7.3 `/api/chat` streaming protocol
Event types emitted:
- `text`
- `progress` `{percent, stage}`
- `slide_json`
- `error`
- `done`

Current frontend behavior forces slide-generation mode (`force_slide: true`), so general conversational branch is not exercised through UI by default.

### 7.4 LangGraph generation pipeline
`run_slide_generation()` invokes compiled graph with session thread id.

Pipeline stages:
1. **content_agent**
- Extracts topic + outline (+ optional slide_count in raw model output)
- Uses JSON response format request
- Injects top RAG context snippets when available
- Has fallback topic/outline if parsing or call fails

2. **structure_agent**
- Generates full presentation JSON with mixed slide types
- Adds prompt conditioning based on language and visual_mode
- Enforces basic structure checks
- Has fallback minimal deck constructor

3. **image_agent**
- Only active when `visual_mode == ai`
- Selects image target slides:
  - title slides
  - architecture slides
  - every 3rd content slide
- Runs async image generation with concurrency semaphore (2)

4. **assembly_agent**
- Injects `background_image_url` by slide id mapping
- Normalizes optional fields (subtitle/content/diagram/table/notes)
- Produces final presentation object

### 7.5 Image generation behavior
Primary source:
- Pollinations API URL with template-specific style hints

Retry behavior:
- Config-driven retries (`IMAGE_MAX_RETRIES`)

Fallback behavior:
- If remote image generation fails, a deterministic abstract placeholder PNG is generated locally using Pillow.
- Placeholder visual style depends on selected template palette.

### 7.6 RAG subsystem behavior
- Disabled by default (`ENABLE_RAG=false`).
- Lazy initialization with embedding model fallback:
  - `nomic-embed-text-v2-moe`
  - fallback `nomic-embed-text`
- Retrieval uses MMR with `k=4`, `fetch_k=20`.
- Seed script (`seed_knowledge.py`) indexes presentation best-practice snippets.

### 7.7 Session and temp file lifecycle
Session registry:
- In-memory dict `session_id -> timestamp`.

File path conventions:
- Generated images: `TEMP_DIR/<session_id>/slide<id>_bg.png`
- Public static URL: `/temp/<session_id>/slide<id>_bg.png`

Cleanup:
- Hourly background sweep removes sessions older than TTL.
- Explicit delete endpoint also removes session temp folder.

---

## 8. Data Contracts and Payloads

### 8.1 Chat request payload
```json
{
  "prompt": "Prepare me a slide for Machine Learning in Healthcare",
  "session_id": "uuid",
  "model": "gemma3:4b-cloud",
  "language": "en",
  "template": "tech_dark",
  "visual_mode": "ai",
  "force_slide": true
}
```

### 8.2 Core slide object schema (conceptual)
```json
{
  "id": 3,
  "type": "diagram",
  "title": "Workflow",
  "subtitle": null,
  "content": null,
  "diagram": {
    "type": "flowchart",
    "mermaid_dsl": "graph TD; A-->B; B-->C"
  },
  "table": null,
  "background_image_url": "/temp/<session>/slide3_bg.png",
  "notes": null
}
```

### 8.3 SSE event examples
```text
data: {"type":"progress","content":{"percent":25,"stage":"Generating slide content"}}

data: {"type":"slide_json","content":{...presentation...}}

data: {"type":"done"}
```

---

## 9. End-to-End Functional Sequence

## 9.1 Prompt-to-preview sequence
```mermaid
sequenceDiagram
  participant U as User
  participant FE as Frontend
  participant BE as FastAPI
  participant LG as LangGraph
  participant LLM as Ollama API
  participant IMG as Pollinations

  U->>FE: Enter prompt + click Send
  FE->>BE: POST /api/chat (SSE)
  BE-->>FE: progress/text events
  BE->>LG: run_slide_generation(state)
  LG->>LLM: content_agent request
  LG->>LLM: structure_agent request
  alt visual_mode=ai
    LG->>IMG: generate selected backgrounds
  end
  LG-->>BE: final presentation JSON
  BE-->>FE: slide_json event + done
  FE->>FE: setSlides + render preview
```

## 9.2 PDF export sequence
```mermaid
sequenceDiagram
  participant FE as Frontend
  participant DOM as Slide DOM
  participant BE as Backend

  FE->>DOM: Iterate slides, capture PNG
  FE->>BE: POST /api/export/pdf (base64 images)
  BE->>BE: reportlab assemble pages
  BE-->>FE: PDF binary response
  FE->>FE: trigger browser download
```

---

## 10. Template System Deep Dive

All templates share a common configuration interface:
- identity: `id`, `name`
- `colors` map (background/surface/primary/secondary/accent/text/textMuted/heading)
- `fonts` (heading/body)
- `bulletChar`
- optional `titleGradient` and `patternSvg`

Template rendering influence areas:
- Slide background and header bars
- Text and heading colors
- Bullet glyphs
- Pattern overlays
- PDF/PPT visual styling consistency
- Image generation style hints and placeholder palettes

---

## 11. Configuration and Environment Variables

From backend settings and `.env` keys present:

| Variable | Default | Function |
|---|---|---|
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Base URL for Ollama-compatible APIs |
| `OLLAMA_CLOUD_API_KEY` | empty | Optional auth key for cloud model provider |
| `POLLINATIONS_API_KEY` | empty | Reserved key field for image service use |
| `ENABLE_RAG` | `false` | Enables Chroma + embedding retrieval |
| `DEFAULT_MODEL` | `gemma3:12b-cloud` | Backend default model reference |
| `LLM_CALL_TIMEOUT_SECONDS` | `35.0` | Non-stream LLM timeout |
| `LLM_STREAM_TIMEOUT_SECONDS` | `120.0` | Streaming timeout |
| `AGENT_MAX_RETRIES` | `1` | Retry count for generation agents |
| `SLIDE_GENERATION_TIMEOUT_SECONDS` | `120` | Overall slide generation timeout |
| `IMAGE_HTTP_TIMEOUT_SECONDS` | `8.0` | Image request timeout |
| `IMAGE_MAX_RETRIES` | `1` | Image retry attempts |
| `TEMP_DIR` | `./temp` | Generated asset root |
| `CHROMA_DB_PATH` | `./chroma_db` | Vector DB persistence path |
| `MAX_SLIDES` | `15` | Outline cap in content agent |
| `SESSION_TTL_HOURS` | `24` | Session cleanup threshold |
| `CORS_ORIGINS` | localhost list | Allowed browser origins |

Frontend environment knobs:
- `VITE_API_BASE_URL` (direct backend URL when not using Vite proxy)
- `VITE_API_PROXY_TARGET` (Vite dev proxy target, default `http://127.0.0.1:8000`)

---

## 12. Operational Behavior and Runtime Characteristics

### 12.1 Build and run observations
- Frontend production build succeeded (`npm run build`), Vite built 3899 transformed modules.
- Backend module import check succeeded (`import app.main`).

### 12.2 Session persistence behavior
- Frontend session preferences and ID are persisted via localStorage (`ppt-session`).
- Backend session registry is in-memory only and resets on server restart.

### 12.3 Static asset serving behavior
- Generated backgrounds are directly exposed over `/temp/...` paths.
- These paths are consumed by frontend slide renderers and export flows.

---

## 13. Reliability and Fallback Design

Fallbacks implemented:
1. **Model list fallback** when `/api/models` call fails.
2. **Content agent fallback outline** if model output is invalid.
3. **Structure agent fallback deck** if JSON generation fails.
4. **Image placeholder fallback** when Pollinations fails.
5. **PDF page-level skip logic** for individual bad image captures.
6. **SSE parser hardening** for malformed event chunks.

Timeout protections:
- Overall slide generation timeout in both streaming and non-streaming routes.
- LLM call-level and stream-level timeouts.
- Image request timeout and retry delay.

---

## 14. Security, Privacy, and Compliance Considerations

Current posture:
- No user authentication or role-based access control.
- No API rate limiting.
- No request signing/anti-abuse mechanism.
- `/temp` static files publicly mounted within allowed network boundary.
- CORS allowed origins are configurable but should be restricted in production.

Data considerations:
- Prompt content may be sent to external AI/image providers depending on model configuration.
- No explicit encryption-at-rest beyond OS file system defaults.
- Session temp files persist until deletion/TTL cleanup.

Recommended hardening for academic or production deployment:
- Add auth and per-session ownership checks.
- Add rate limiting and request quotas.
- Add explicit deletion controls and retention policies.
- Add structured audit logging with PII-safe redaction.

---

## 15. Quality Assurance Status

### 15.1 Automated tests
- No backend test files were found (`test_*.py` / `*_test.py` absent).
- `pytest -q` did not complete within timeout in this environment.

### 15.2 Build validation
- Frontend TypeScript + Vite production build succeeded.

### 15.3 Gaps
- No unit/integration/e2e test suite committed.
- No contract tests for API schemas.
- No snapshot tests for slide rendering consistency.

---

## 16. Notable Design Observations and Technical Gaps

1. **General chat branch is effectively bypassed by frontend**
- `force_slide: true` is always sent, so conversational mode is not reachable from current UI flow.

2. **Some backend endpoints are not currently consumed by UI**
- `/api/generate-slides`, `/api/generate-image`, and `/api/session/{id}` are implemented but not called by active frontend workflows.

3. **Session deletion is not triggered by frontend new-session action**
- New session creates a fresh UUID but old backend temp artifacts rely on TTL cleanup.

4. **Potential diagram re-render state issue**
- `DiagramSlide` uses a `rendered` flag that may prevent re-rendering when navigating between different diagram slides in the same component lifecycle.

5. **Bundle-size heavy visualization dependencies**
- Mermaid-related chunks and diagram dependencies significantly increase build output.

6. **Encoding artifacts in a few backend string literals/comments**
- Some source text appears mojibake-encoded, indicating mixed encoding history.

7. **No persistent database for domain entities**
- Platform relies on ephemeral in-memory session registry and file-based artifacts.

---

## 17. Suggested Roadmap (Technical Improvement Plan)

### Phase 1: Stability and correctness
- Add API contract tests for request/response schemas and SSE event stream format.
- Add deterministic unit tests for content/structure/image/assembly agents.
- Fix diagram re-render lifecycle edge case.

### Phase 2: Platform robustness
- Add backend session ownership + explicit cleanup integration in frontend.
- Introduce production logging, metrics, and structured error taxonomy.
- Add retry/backoff observability counters.

### Phase 3: Security and governance
- Add authentication and per-user tenancy boundaries.
- Add rate limiting and abuse prevention.
- Implement configurable data retention and purge policies.

### Phase 4: Performance optimization
- Lazy-load heavy visualization dependencies.
- Introduce caching for repeated prompt generations.
- Add parallelism tuning for image generation and model calls.

---

## 18. Academic Report-Ready Conclusion

The analyzed platform is a technically meaningful AI application that demonstrates full-stack orchestration of generative AI for practical artifact creation (presentation decks). It combines streaming UX, structured multi-agent backend processing, optional retrieval augmentation, and multi-format export into a coherent user workflow.

From an academic engineering perspective, this project is strong in:
- Full-stack integration quality
- Applied AI orchestration design
- Practical user-centric interaction flow
- Resilience via layered fallbacks

Its most important maturity gaps are in:
- Testing depth
- Security controls
- Persistent data architecture
- Operational observability

Overall, it is a solid foundation for an academic demonstration of AI-assisted content generation systems, with clear and realistic pathways for production hardening.

---

## Appendix A: Key Runtime Paths
- Backend app entry: `backend/run.py` -> `app.main:app`
- FastAPI routers: `backend/app/routers/*.py`
- LangGraph workflow: `backend/app/services/llm_service.py`
- Agent implementations: `backend/app/agents/*.py`
- Frontend shell: `frontend/src/App.tsx`
- Frontend API client: `frontend/src/lib/api.ts`
- Frontend exports: `frontend/src/lib/pptxgen.ts`, `frontend/src/hooks/useExport.ts`

## Appendix B: Build/Validation Snapshot
- Frontend build: success (`tsc -b && vite build`)
- Backend import check: success (`import app.main`)
- Backend tests: no discovered test files
