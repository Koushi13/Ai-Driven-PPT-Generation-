import { useCallback, useRef } from 'react'
import { streamChat } from '../lib/api'
import { useSessionStore } from '../store/useSessionStore'
import { usePresentationStore } from '../store/usePresentationStore'

export function useChat() {
  const { sessionId, model, language, templateId, visualMode } = useSessionStore()
  const {
    addMessage,
    updateMessage,
    setSlides,
    setGenerating,
    setGenerationProgress,
    resetGenerationProgress,
  } = usePresentationStore()
  const abortRef = useRef<(() => void) | null>(null)

  const sendMessage = useCallback(
    (userText: string) => {
      if (!userText.trim()) return

      // Add user message
      addMessage({ role: 'user', content: userText })

      // Add streaming assistant placeholder
      const assistantId = addMessage({ role: 'assistant', content: '', isStreaming: true })
      setGenerating(true)
      setGenerationProgress(5, 'Initializing request...')

      let accumulated = ''

      abortRef.current = streamChat(
        {
          prompt: userText,
          session_id: sessionId,
          model,
          language,
          template: templateId,
          visual_mode: visualMode,
          force_slide: true,
        },
        (chunk) => {
          accumulated += chunk
          updateMessage(assistantId, accumulated)
        },
        (presentation) => {
          setGenerationProgress(95, 'Rendering slides...')
          setSlides(presentation.presentation.slides, presentation.presentation.title)
        },
        (percent, stage) => {
          setGenerationProgress(percent, stage ?? 'Generating presentation...')
        },
        () => {
          setGenerationProgress(100, 'Completed')
          updateMessage(assistantId, accumulated || 'Done! Your presentation is ready.', true)
          setGenerating(false)
        },
        (err) => {
          setGenerationProgress(0, 'Failed')
          updateMessage(assistantId, `Error: ${err}`, true)
          setGenerating(false)
        }
      )
    },
    [
      sessionId,
      model,
      language,
      templateId,
      visualMode,
      addMessage,
      updateMessage,
      setSlides,
      setGenerating,
      setGenerationProgress,
    ]
  )

  const abort = useCallback(() => {
    abortRef.current?.()
    setGenerating(false)
    resetGenerationProgress()
  }, [resetGenerationProgress, setGenerating])

  return { sendMessage, abort }
}
