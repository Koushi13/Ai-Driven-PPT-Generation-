import type { SlideData, TemplateConfig } from '../../lib/types'

interface Props { slide: SlideData; template: TemplateConfig; scale?: number }

export function TableSlide({ slide, template: t, scale = 1 }: Props) {
  const fs = (n: number) => `${Math.max(n * 0.6, n * scale)}px`
  const table = slide.table

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: t.colors.background, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ background: t.colors.primary, padding: `${8 * scale}px ${12 * scale}px`, flexShrink: 0 }}>
        <h2 style={{ margin: 0, color: '#FFFFFF', fontSize: fs(18), fontWeight: 600, fontFamily: t.fonts.heading }}>
          {slide.title}
        </h2>
      </div>
      <div style={{ flex: 1, padding: `${10 * scale}px ${12 * scale}px`, overflow: 'auto' }}>
        {table ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: fs(11), fontFamily: t.fonts.body }}>
            <thead>
              <tr>
                {table.headers.map((h, i) => (
                  <th key={i} style={{
                    background: t.colors.secondary,
                    color: '#FFFFFF',
                    padding: `${5 * scale}px ${8 * scale}px`,
                    textAlign: 'left', fontWeight: 600,
                    border: `1px solid ${t.colors.primary}44`,
                    fontSize: fs(11),
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, ri) => (
                <tr key={ri} style={{ background: ri % 2 === 0 ? 'transparent' : `${t.colors.primary}11` }}>
                  {row.map((cell, ci) => (
                    <td key={ci} style={{
                      padding: `${4 * scale}px ${8 * scale}px`,
                      color: t.colors.text,
                      border: `1px solid ${t.colors.textMuted}22`,
                      fontSize: fs(11),
                    }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ color: t.colors.textMuted, fontSize: fs(12) }}>No table data</p>
        )}
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${4 * scale}px`, background: t.colors.accent }} />
    </div>
  )
}
