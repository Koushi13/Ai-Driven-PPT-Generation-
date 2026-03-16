import { create } from 'zustand'
import type { SlideData, ChatMessage } from '../lib/types'
import { v4 as uuidv4 } from 'uuid'

interface PresentationState {
  slides: SlideData[]
  currentSlide: number
  presentationTitle: string
  isGenerating: boolean
  generationProgress: number
  generationStatus: string
  messages: ChatMessage[]
  streamingMessageId: string | null

  setSlides: (slides: SlideData[], title: string) => void
  setCurrentSlide: (index: number) => void
  setGenerating: (v: boolean) => void
  setGenerationProgress: (progress: number, status?: string) => void
  resetGenerationProgress: () => void
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => string
  updateMessage: (id: string, content: string, done?: boolean) => void
  clearPresentation: () => void
  clearMessages: () => void
}

export const usePresentationStore = create<PresentationState>((set) => ({
  slides: [],
  currentSlide: 0,
  presentationTitle: '',
  isGenerating: false,
  generationProgress: 0,
  generationStatus: '',
  messages: [],
  streamingMessageId: null,

  setSlides: (slides, title) => set({ slides, presentationTitle: title, currentSlide: 0 }),
  setCurrentSlide: (currentSlide) => set({ currentSlide }),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setGenerationProgress: (generationProgress, generationStatus = '') =>
    set({
      generationProgress: Math.max(0, Math.min(100, Math.round(generationProgress))),
      generationStatus,
    }),
  resetGenerationProgress: () => set({ generationProgress: 0, generationStatus: '' }),

  addMessage: (msg) => {
    const id = uuidv4()
    const full: ChatMessage = { ...msg, id, timestamp: Date.now() }
    set((s) => ({
      messages: [...s.messages, full],
      streamingMessageId: msg.isStreaming ? id : s.streamingMessageId,
    }))
    return id
  },

  updateMessage: (id, content, done = false) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === id ? { ...m, content, isStreaming: !done } : m
      ),
      streamingMessageId: done ? null : s.streamingMessageId,
    })),

  clearPresentation: () => set({ slides: [], presentationTitle: '', currentSlide: 0, generationProgress: 0, generationStatus: '' }),
  clearMessages: () => set({ messages: [], streamingMessageId: null }),
}))
