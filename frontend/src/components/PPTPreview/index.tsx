import { useCallback } from 'react'
import { ChevronLeft, ChevronRight, Download, FileText, Loader2, Presentation } from 'lucide-react'
import { usePresentationStore } from '../../store/usePresentationStore'
import { useSessionStore } from '../../store/useSessionStore'
import { getTemplate } from '../../lib/templates'
import { SlideRenderer } from '../SlideRenderer'
import { SlideNavigator } from './SlideNavigator'
import { useExport } from '../../hooks/useExport'

export function PPTPreview() {
  const {
    slides,
    currentSlide,
    presentationTitle,
    isGenerating,
    generationProgress,
    generationStatus,
    setCurrentSlide,
  } = usePresentationStore()
  const { templateId } = useSessionStore()
  const template = getTemplate(templateId)
  const { downloadPPT, downloadPDF } = useExport()

  const prev = useCallback(() => setCurrentSlide(Math.max(0, currentSlide - 1)), [currentSlide, setCurrentSlide])
  const next = useCallback(() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1)), [currentSlide, slides.length, setCurrentSlide])

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') prev()
    if (e.key === 'ArrowRight') next()
  }, [prev, next])

  const slide = slides[currentSlide]

  return (
    <div
      tabIndex={0}
      onKeyDown={onKeyDown}
      style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#080810', outline: 'none' }}
    >
      {/* Slide area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '12px', gap: '8px', minHeight: 0 }}>
        {isGenerating && (
          <div style={{ width: '100%', maxWidth: '560px', marginBottom: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '10px', color: '#94A3B8' }}>
              <span>{generationStatus || 'Generating presentation...'}</span>
              <span>{generationProgress}%</span>
            </div>
            <div style={{ width: '100%', height: '7px', borderRadius: '999px', background: '#1E293B', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${generationProgress}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #7C3AED, #22D3EE)',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>
        )}
        {slides.length === 0 ? (
          <EmptyState isGenerating={isGenerating} generationStatus={generationStatus} />
        ) : (
          <>
            {/* Title bar */}
            {presentationTitle && (
              <p style={{ margin: 0, fontSize: '10px', color: '#4A5568', letterSpacing: '0.04em', maxWidth: '560px', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {presentationTitle}
              </p>
            )}

            {/* Main slide canvas (16:9 ratio) */}
            <div style={{
              width: '100%', maxWidth: '560px',
              aspectRatio: '16/9',
              borderRadius: '6px',
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              border: '1px solid #1E1E2E',
            }} data-slide-canvas="main">
              {slide && <SlideRenderer slide={slide} template={template} scale={0.55} />}
            </div>

            {/* Nav controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <NavBtn onClick={prev} disabled={currentSlide === 0}><ChevronLeft size={14} /></NavBtn>
              <span style={{ fontSize: '11px', color: '#64748B', minWidth: '60px', textAlign: 'center' }}>
                {currentSlide + 1} / {slides.length}
              </span>
              <NavBtn onClick={next} disabled={currentSlide === slides.length - 1}><ChevronRight size={14} /></NavBtn>
            </div>

            {/* Download buttons */}
            <div style={{ display: 'flex', gap: '6px' }}>
              <DlBtn icon={<Presentation size={12} />} label="PPT" onClick={downloadPPT} color="#7C3AED" />
              <DlBtn icon={<FileText size={12} />} label="PDF" onClick={downloadPDF} color="#06B6D4" />
            </div>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {slides.length > 0 && (
        <SlideNavigator
          slides={slides}
          currentSlide={currentSlide}
          template={template}
          onSelect={setCurrentSlide}
        />
      )}
    </div>
  )
}

function NavBtn({ onClick, disabled, children }: { onClick: () => void; disabled: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: '26px', height: '26px', borderRadius: '6px',
      background: disabled ? '#0D0D16' : '#12121A',
      border: '1px solid #1E1E2E', cursor: disabled ? 'not-allowed' : 'pointer',
      color: disabled ? '#2D2D3D' : '#E2E8F0',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'all 0.15s',
    }}>
      {children}
    </button>
  )
}

function DlBtn({ icon, label, onClick, color }: { icon: React.ReactNode; label: string; onClick: () => void; color: string }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: '5px',
      background: `${color}18`, border: `1px solid ${color}44`,
      borderRadius: '6px', color: color, padding: '4px 10px',
      fontSize: '11px', fontWeight: 600, cursor: 'pointer',
      fontFamily: 'inherit', transition: 'all 0.15s',
    }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = `${color}30` }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = `${color}18` }}
    >
      {icon}
      <Download size={10} />
      {label}
    </button>
  )
}

function EmptyState({ isGenerating, generationStatus }: { isGenerating: boolean; generationStatus: string }) {
  return (
    <div style={{ textAlign: 'center', color: '#2D3748', padding: '40px 24px' }}>
      {isGenerating ? (
        <>
          <Loader2 size={28} style={{ margin: '0 auto 12px', display: 'block', color: '#7C3AED', animation: 'spin 1s linear infinite' }} />
          <p style={{ fontSize: '12px', color: '#4A5568', margin: 0 }}>{generationStatus || 'Generating your presentation...'}</p>
          <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
        </>
      ) : (
        <>
          <Presentation size={36} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.15 }} />
          <p style={{ fontSize: '12px', margin: 0 }}>Your slides will appear here</p>
        </>
      )}
    </div>
  )
}
