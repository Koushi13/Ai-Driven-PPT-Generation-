import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Language, TemplateId, OllamaModel, VisualMode } from '../lib/types'
import { v4 as uuidv4 } from 'uuid'

interface SessionState {
  sessionId: string
  model: string
  language: Language
  templateId: TemplateId
  visualMode: VisualMode
  availableModels: OllamaModel[]
  setModel: (model: string) => void
  setLanguage: (lang: Language) => void
  setTemplate: (id: TemplateId) => void
  setVisualMode: (mode: VisualMode) => void
  setAvailableModels: (models: OllamaModel[]) => void
  newSession: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      sessionId: uuidv4(),
      model: 'gemma3:4b-cloud',
      language: 'en',
      templateId: 'tech_dark',
      visualMode: 'ai',
      availableModels: [],
      setModel: (model) => set({ model }),
      setLanguage: (language) => set({ language }),
      setTemplate: (templateId) => set({ templateId }),
      setVisualMode: (visualMode) => set({ visualMode }),
      setAvailableModels: (availableModels) => set({ availableModels }),
      newSession: () => set({ sessionId: uuidv4() }),
    }),
    {
      name: 'ppt-session',
      partialize: (s) => ({
        sessionId: s.sessionId,
        model: s.model,
        language: s.language,
        templateId: s.templateId,
        visualMode: s.visualMode,
      }),
    }
  )
)
