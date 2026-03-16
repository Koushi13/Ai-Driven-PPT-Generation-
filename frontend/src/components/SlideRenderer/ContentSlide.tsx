import type { SlideData, TemplateConfig } from '../../lib/types'

interface Props { slide: SlideData; template: TemplateConfig; scale?: number }

export function ContentSlide({ slide, template: t, scale = 1 }: Props) {
  const fs = (n: number) => `${Math.max(n * 0.6, n * scale)}px`
  const items = slide.content ?? []
  const hasBackground = Boolean(slide.background_image_url)
  const cardBg = hasBackground ? 'rgba(15, 23, 42, 0.72)' : `${t.colors.surface ?? '#101827'}DD`
  const cardBorder = hasBackground ? 'rgba(255,255,255,0.18)' : `${t.colors.primary}33`
  const textColor = hasBackground ? '#F1F5F9' : t.colors.text

  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative',
      background: t.colors.background, overflow: 'hidden', display: 'flex', flexDirection: 'column',
    }}>
      {/* Pattern */}
      {t.patternSvg && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          dangerouslySetInnerHTML={{ __html: t.patternSvg.replace('viewBox', `width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox`) }} />
      )}
      {/* BG image */}
      {slide.background_image_url && (
        <>
          <img src={slide.background_image_url} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(2,6,23,0.62) 0%, rgba(2,6,23,0.78) 100%)' }} />
        </>
      )}

      {/* Header */}
      <div style={{
        position: 'relative', zIndex: 1,
        background: t.colors.primary,
        padding: `${8 * scale}px ${12 * scale}px`,
        flexShrink: 0,
      }}>
        <h2 style={{
          margin: 0, color: '#FFFFFF',
          fontSize: fs(18), fontWeight: 600,
          fontFamily: t.fonts.heading, lineHeight: 1.2,
        }}>
          {slide.title}
        </h2>
        {slide.subtitle && (
          <p style={{
            margin: `${4 * scale}px 0 0`,
            color: '#D1D5DB',
            fontSize: fs(11),
            fontFamily: t.fonts.body,
            lineHeight: 1.35,
          }}>
            {slide.subtitle}
          </p>
        )}
      </div>

      {/* Structured content area */}
      <div style={{
        position: 'relative', zIndex: 1, flex: 1,
        padding: `${10 * scale}px ${12 * scale}px`,
        overflowY: 'auto',
      }}>
        {items.length === 0 ? (
          <div style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: `${8 * scale}px`,
            border: `1px dashed ${cardBorder}`,
            color: textColor,
            fontFamily: t.fonts.body,
            fontSize: fs(14),
          }}>
            Add key talking points here
          </div>
        ) : items.length <= 4 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: `${8 * scale}px`,
            height: '100%',
          }}>
            {items.map((item, i) => (
              <div key={i} style={{
                background: cardBg,
                border: `1px solid ${cardBorder}`,
                borderRadius: `${8 * scale}px`,
                padding: `${8 * scale}px ${9 * scale}px`,
                display: 'flex',
                gap: `${7 * scale}px`,
                alignItems: 'flex-start',
                backdropFilter: hasBackground ? 'blur(2px)' : undefined,
              }}>
                <span style={{
                  display: 'inline-flex',
                  width: `${16 * scale}px`,
                  height: `${16 * scale}px`,
                  borderRadius: '999px',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: `${t.colors.accent}33`,
                  color: t.colors.accent,
                  fontWeight: 700,
                  fontSize: fs(9),
                  flexShrink: 0,
                  marginTop: `${1 * scale}px`,
                }}>
                  {i + 1}
                </span>
                <span style={{
                  color: textColor,
                  fontSize: fs(12),
                  fontFamily: t.fonts.body,
                  lineHeight: 1.45,
                }}>
                  {item}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: `${8 * scale}px` }}>
            {[items.filter((_, idx) => idx % 2 === 0), items.filter((_, idx) => idx % 2 !== 0)].map((col, colIdx) => (
              <div key={colIdx} style={{
                background: cardBg,
                border: `1px solid ${cardBorder}`,
                borderRadius: `${8 * scale}px`,
                padding: `${8 * scale}px ${9 * scale}px`,
              }}>
                {col.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: `${6 * scale}px`, alignItems: 'flex-start', marginBottom: `${6 * scale}px` }}>
                    <span style={{
                      color: t.colors.accent,
                      fontWeight: 700,
                      fontSize: fs(12),
                      flexShrink: 0,
                      marginTop: '1px',
                      lineHeight: 1.4,
                    }}>
                      {t.bulletChar}
                    </span>
                    <span style={{
                      color: textColor,
                      fontSize: fs(12),
                      fontFamily: t.fonts.body,
                      lineHeight: 1.45,
                    }}>
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom accent */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: `${4 * scale}px`,
        background: t.colors.accent,
      }} />
    </div>
  )
}
