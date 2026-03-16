import type { SlideData, TemplateConfig } from '../../lib/types'
import { TitleSlide } from './TitleSlide'
import { ContentSlide } from './ContentSlide'
import { DiagramSlide } from './DiagramSlide'
import { TableSlide } from './TableSlide'
import { TimelineSlide } from './TimelineSlide'

interface Props {
  slide: SlideData
  template: TemplateConfig
  scale?: number
  slideId?: string
}

export function SlideRenderer({ slide, template, scale = 1, slideId }: Props) {
  const content = () => {
    switch (slide.type) {
      case 'title':       return <TitleSlide    slide={slide} template={template} scale={scale} />
      case 'diagram':
      case 'architecture': return <DiagramSlide   slide={slide} template={template} scale={scale} />
      case 'table':       return <TableSlide    slide={slide} template={template} scale={scale} />
      case 'timeline':    return <TimelineSlide  slide={slide} template={template} scale={scale} />
      default:            return <ContentSlide  slide={slide} template={template} scale={scale} />
    }
  }

  return (
    <div
      data-slide-id={slideId ?? slide.id}
      style={{ width: '100%', height: '100%', overflow: 'hidden', borderRadius: '4px' }}
    >
      {content()}
    </div>
  )
}
