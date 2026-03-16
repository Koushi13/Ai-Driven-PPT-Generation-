import { useEffect, useRef, useState } from 'react'
import type { SlideData, TemplateConfig } from '../../lib/types'

interface Props { slide: SlideData; template: TemplateConfig; scale?: number }

export function DiagramSlide({ slide, template: t, scale = 1 }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [rendered, setRendered] = useState(false)
  const fs = (n: number) => `${Math.max(n * 0.6, n * scale)}px`

  useEffect(() => {
    if (!slide.diagram?.mermaid_dsl || rendered) return

    ;(async () => {
      const mermaid = (await import('mermaid')).default
      const sanitizedDsl = slide.diagram!.mermaid_dsl
        .replace(/\r/g, '')
        .replace(/;/g, '\n')
        .trim()

      mermaid.initialize({
        startOnLoad: false,
        theme: t.colors.background.includes('0A') || t.colors.background.includes('0F')
          ? 'dark' : 'default',
        themeVariables: {
          primaryColor: t.colors.primary,
          primaryTextColor: t.colors.text,
          lineColor: t.colors.accent,
        },
      })

      if (ref.current) {
        try {
          // Validate first so malformed DSL does not inject Mermaid error overlays.
          await mermaid.parse(sanitizedDsl)
          const id = `mermaid-${slide.id}-${Date.now()}`
          const { svg } = await mermaid.render(id, sanitizedDsl)
          ref.current.innerHTML = svg
          setRendered(true)
        } catch {
          // Keep the raw DSL fallback in the JSX below.
        }
      }
    })()
  }, [slide.diagram?.mermaid_dsl, rendered, t.colors, slide.id])

  return (
    <div
      data-mermaid-id={slide.id}
      style={{ width: '100%', height: '100%', position: 'relative', background: t.colors.background, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
    >
      <div style={{ background: t.colors.primary, padding: `${8 * scale}px ${12 * scale}px`, flexShrink: 0 }}>
        <h2 style={{ margin: 0, color: '#FFFFFF', fontSize: fs(18), fontWeight: 600, fontFamily: t.fonts.heading }}>
          {slide.title}
        </h2>
      </div>
      <div style={{ flex: 1, padding: `${8 * scale}px`, overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {slide.diagram?.mermaid_dsl ? (
          <div ref={ref} style={{ maxWidth: '100%', maxHeight: '100%' }}>
            <pre style={{ fontSize: fs(10), color: t.colors.textMuted, fontFamily: 'monospace' }}>
              {slide.diagram.mermaid_dsl}
            </pre>
          </div>
        ) : (
          <p style={{ color: t.colors.textMuted, fontSize: fs(12) }}>No diagram data</p>
        )}
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${4 * scale}px`, background: t.colors.accent }} />
    </div>
  )
}