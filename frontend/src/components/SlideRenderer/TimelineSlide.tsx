import type { SlideData, TemplateConfig } from '../../lib/types'

interface Props { slide: SlideData; template: TemplateConfig; scale?: number }

export function TimelineSlide({ slide, template: t, scale = 1 }: Props) {
  const fs = (n: number) => `${Math.max(n * 0.6, n * scale)}px`
  const items = slide.content ?? []

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: t.colors.background, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {t.patternSvg && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          dangerouslySetInnerHTML={{ __html: t.patternSvg.replace('viewBox', `width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox`) }} />
      )}
      <div style={{ background: t.colors.primary, padding: `${8 * scale}px ${12 * scale}px`, flexShrink: 0, position: 'relative', zIndex: 1 }}>
        <h2 style={{ margin: 0, color: '#FFFFFF', fontSize: fs(18), fontWeight: 600, fontFamily: t.fonts.heading }}>{slide.title}</h2>
      </div>
      <div style={{ flex: 1, padding: `${10 * scale}px ${16 * scale}px`, overflowY: 'auto', position: 'relative', zIndex: 1 }}>
        {/* Timeline line */}
        <div style={{
          position: 'absolute', left: `${28 * scale}px`, top: `${10 * scale}px`, bottom: `${10 * scale}px`,
          width: '2px', background: `${t.colors.accent}55`,
        }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: `${10 * scale}px` }}>
          {items.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: `${10 * scale}px`, alignItems: 'flex-start' }}>
              <div style={{
                width: `${12 * scale}px`, height: `${12 * scale}px`,
                borderRadius: '50%', background: t.colors.accent,
                flexShrink: 0, marginTop: '3px',
                boxShadow: `0 0 ${6 * scale}px ${t.colors.accent}88`,
              }} />
              <div style={{
                background: `${t.colors.primary}18`,
                border: `1px solid ${t.colors.primary}33`,
                borderRadius: `${4 * scale}px`,
                padding: `${5 * scale}px ${8 * scale}px`,
                flex: 1,
              }}>
                <p style={{ margin: 0, color: t.colors.text, fontSize: fs(12), fontFamily: t.fonts.body, lineHeight: 1.4 }}>{item}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${4 * scale}px`, background: t.colors.accent }} />
    </div>
  )
}
