export type SlideType = 'title' | 'content' | 'diagram' | 'table' | 'architecture' | 'timeline'
export type Language = 'en' | 'tanglish'
export type TemplateId = 'corporate_blue' | 'tech_dark' | 'creative_gradient' | 'minimal_mono' | 'tamil_heritage'
export type VisualMode = 'ai' | 'svg'

export interface DiagramData {
  type: 'flowchart' | 'architecture' | 'timeline'
  mermaid_dsl: string
}

export interface TableData {
  headers: string[]
  rows: string[][]
}

export interface SlideData {
  id: number
  type: SlideType
  title: string
  subtitle?: string
  content?: string[]
  diagram?: DiagramData
  table?: TableData
  background_image_url?: string
  notes?: string
  icon?: string
}

export interface PresentationJSON {
  presentation: {
    title: string
    template: TemplateId
    language: Language
    slides: SlideData[]
  }
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  isStreaming?: boolean
}

export interface TemplateConfig {
  id: TemplateId
  name: string
  previewSvg: string
  colors: {
    background: string
    surface: string
    primary: string
    secondary: string
    accent: string
    text: string
    textMuted: string
    heading: string
  }
  fonts: {
    heading: string
    body: string
  }
  bulletChar: string
  titleGradient?: string
  patternSvg?: string
}

export interface OllamaModel {
  name: string
  size?: number
  modified_at?: string
}

export interface GenerateRequest {
  prompt: string
  session_id: string
  model: string
  language: Language
  template: TemplateId
  visual_mode: VisualMode
  force_slide?: boolean
}
