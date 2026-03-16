import type { GenerateRequest, PresentationJSON, OllamaModel } from './types'

const rawBase = import.meta.env.VITE_API_BASE_URL as string | undefined
const BASE = rawBase ? rawBase.replace(/\/+$/, '') : '' // use Vite proxy when unset

export async function fetchModels(): Promise<OllamaModel[]> {
  const res = await fetch(`${BASE}/api/models`)
  if (!res.ok) throw new Error('Failed to fetch models')
  return res.json()
}

export async function generateSlides(req: GenerateRequest): Promise<PresentationJSON> {
  const res = await fetch(`${BASE}/api/generate-slides`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Slide generation failed')
  }
  return res.json()
}

export async function deleteSession(sessionId: string): Promise<void> {
  await fetch(`${BASE}/api/session/${sessionId}`, { method: 'DELETE' })
}

export async function exportPdf(
  sessionId: string,
  slideImages: string[],
  title = 'presentation'
): Promise<Blob> {
  const res = await fetch(`${BASE}/api/export/pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, slide_images: slideImages, title }),
  })
  if (!res.ok) throw new Error('PDF export failed')
  return res.blob()
}

/**
 * Stream chat response via SSE.
 * onText: called for each text chunk
 * onSlides: called when full slide JSON arrives
 * onDone: called when stream ends
 */
export function streamChat(
  req: GenerateRequest,
  onText: (chunk: string) => void,
  onSlides: (data: PresentationJSON) => void,
  onProgress: (percent: number, stage?: string) => void,
  onDone: () => void,
  onError: (err: string) => void
): () => void {
  const controller = new AbortController()

  fetch(`${BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
    signal: controller.signal,
  })
    .then(async (res) => {
      if (!res.ok) {
        const text = await res.text()
        onError(text || `Server error: ${res.status} ${res.statusText}`)
        return
      }
      if (!res.body) {
        onError('No response body from server')
        return
      }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let finished = false
      let receivedSlides = false

      const finishOk = () => {
        if (finished) return
        finished = true
        onDone()
      }

      const finishErr = (message: string) => {
        if (finished) return
        finished = true
        onError(message)
      }

      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          if (!finished) {
            if (req.force_slide && !receivedSlides) {
              finishErr('No slide result returned. Try again with a shorter prompt or a faster model.')
            } else {
              finishOk()
            }
          }
          break
        }
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split(/\r?\n/)
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          const normalized = line.trimStart()
          if (!normalized.startsWith('data:')) continue
          const raw = normalized.slice(5).trim()
          if (!raw || raw === '[DONE]') continue
          try {
            const msg = JSON.parse(raw) as { type: string; content: unknown }
            if (msg.type === 'text') onText(msg.content as string)
            else if (msg.type === 'slide_json') {
              receivedSlides = true
              onSlides(msg.content as PresentationJSON)
            } else if (msg.type === 'progress') {
              const content = msg.content as { percent?: number; stage?: string }
              if (typeof content?.percent === 'number') {
                onProgress(content.percent, content.stage)
              }
            } else if (msg.type === 'done') {
              finishOk()
              return
            } else if (msg.type === 'error') {
              finishErr(String(msg.content ?? 'Server error'))
              return
            }
          } catch (parseErr) {
            console.warn('[SSE] Failed to parse chunk:', raw, parseErr)
          }
        }
      }
    })
    .catch((err: Error) => {
      if (err.name !== 'AbortError') onError(String(err))
    })

  return () => controller.abort()
}
