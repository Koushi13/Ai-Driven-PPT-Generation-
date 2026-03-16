import type { SlideData, TemplateConfig } from '../../lib/types'

interface Props { slide: SlideData; template: TemplateConfig; scale?: number }

export function TitleSlide({ slide, template: t, scale = 1 }: Props) {
  return (
    <div style={{
      width: '100%', height: '100%', position: 'relative',
      background: t.colors.background,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
    }}>
      {/* Pattern background */}
      {t.patternSvg && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          dangerouslySetInnerHTML={{ __html: t.patternSvg.replace('viewBox', `width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox`) }} />
      )}

      {/* BG image */}
      {slide.background_image_url && (
        <>
          <img src={slide.background_image_url} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)' }} />
        </>
      )}

      {/* Gradient accent bar */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: `${6 * scale}px`,
        background: t.titleGradient ?? t.colors.accent,
      }} />

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: `0 ${32 * scale}px` }}>
        <h1 style={{
          margin: 0, lineHeight: 1.2,
          fontSize: `${Math.max(22, 36 * scale)}px`,
          fontWeight: 700,
          fontFamily: t.fonts.heading,
          color: slide.background_image_url ? '#FFFFFF' : t.colors.heading,
          textShadow: slide.background_image_url ? '0 2px 8px rgba(0,0,0,0.6)' : 'none',
        }}>
          {slide.title}
        </h1>
        {slide.subtitle && (
          <p style={{
            margin: `${8 * scale}px 0 0`,
            fontSize: `${Math.max(11, 16 * scale)}px`,
            color: slide.background_image_url ? '#DDD' : t.colors.textMuted,
            fontFamily: t.fonts.body,
          }}>
            {slide.subtitle}
          </p>
        )}
      </div>
    </div>
  )
}
