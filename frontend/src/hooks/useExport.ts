import { useCallback } from 'react'
import { usePresentationStore } from '../store/usePresentationStore'
import { useSessionStore } from '../store/useSessionStore'
import { getTemplate } from '../lib/templates'
import { exportPdf } from '../lib/api'

export function useExport() {
  const { slides, presentationTitle, currentSlide, setCurrentSlide } = usePresentationStore()
  const { templateId, sessionId } = useSessionStore()
  const template = getTemplate(templateId)

  const downloadPPT = useCallback(async () => {
    if (!slides.length) return
    const { generatePresentation } = await import('../lib/pptxgen')
    await generatePresentation(
      { presentation: { title: presentationTitle, template: templateId, language: 'en', slides } },
      template,
      presentationTitle || 'presentation'
    )
  }, [slides, presentationTitle, templateId, template])

  const downloadPDF = useCallback(async () => {
    if (!slides.length) return
    const { toPng } = await import('html-to-image')

    const images: string[] = []
    const originalSlide = currentSlide

    try {
      for (let i = 0; i < slides.length; i += 1) {
        setCurrentSlide(i)
        await new Promise((resolve) => setTimeout(resolve, 90))

        const el = document.querySelector('[data-slide-canvas=\"main\"] [data-slide-id]') as HTMLElement | null
        if (!el) continue

        try {
          const png = await toPng(el, { pixelRatio: 3, cacheBust: true, skipFonts: true })
          images.push(png)
        } catch (captureErr) {
          console.warn(`[PDF] Failed to capture slide ${i + 1}:`, captureErr)
        }
      }
    } finally {
      setCurrentSlide(originalSlide)
    }

    if (!images.length) {
      throw new Error('No slide images could be captured for PDF export')
    }

    const blob = await exportPdf(sessionId, images, presentationTitle || 'presentation')
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${presentationTitle || 'presentation'}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  }, [slides, presentationTitle, sessionId, currentSlide, setCurrentSlide])

  return { downloadPPT, downloadPDF }
}
