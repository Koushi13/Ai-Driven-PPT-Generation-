import type { SlideData, TemplateConfig } from '../../lib/types'
import { SlideRenderer } from '../SlideRenderer'

interface Props {
  slides: SlideData[]
  currentSlide: number
  template: TemplateConfig
  onSelect: (index: number) => void
}

export function SlideNavigator({ slides, currentSlide, template, onSelect }: Props) {
  return (
    <div style={{
      display: 'flex',
      gap: '6px',
      overflowX: 'auto',
      padding: '6px 8px',
      background: '#0D0D16',
      borderTop: '1px solid #1E1E2E',
    }}>
      {slides.map((slide, i) => (
        <button
          key={slide.id}
          onClick={() => onSelect(i)}
          title={slide.title}
          style={{
            all: 'unset',
            cursor: 'pointer',
            flexShrink: 0,
            width: '72px',
            height: '46px',
            borderRadius: '3px',
            overflow: 'hidden',
            border: `2px solid ${i === currentSlide ? '#7C3AED' : '#1E1E2E'}`,
            position: 'relative',
            transition: 'border-color 0.15s',
            boxShadow: i === currentSlide ? '0 0 8px #7C3AED66' : 'none',
          }}
        >
          <SlideRenderer slide={slide} template={template} scale={0.28} />
          {/* Slide number badge */}
          <div style={{
            position: 'absolute', bottom: '2px', right: '3px',
            background: 'rgba(0,0,0,0.7)', borderRadius: '2px',
            padding: '0 3px', fontSize: '8px', color: '#888',
          }}>{i + 1}</div>
        </button>
      ))}
    </div>
  )
}
