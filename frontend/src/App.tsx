import { TemplateSidebar } from './components/TemplateSidebar'
import { ChatPanel } from './components/ChatPanel'
import { PPTPreview } from './components/PPTPreview'
import { ModelSelector } from './components/ModelSelector'
import { LanguageToggle } from './components/LanguageToggle'
import { VisualModeSelector } from './components/VisualModeSelector'
import { usePresentationStore } from './store/usePresentationStore'
import { useSessionStore } from './store/useSessionStore'
import { Presentation, Plus } from 'lucide-react'
import './App.css'

function Header() {
  const { clearPresentation, clearMessages } = usePresentationStore()
  const { newSession } = useSessionStore()

  const handleNew = () => {
    clearPresentation()
    clearMessages()
    newSession()
  }

  return (
    <header className="app-header">
      <div className="app-header__logo">
        <Presentation size={16} color="#7C3AED" />
        <span className="app-header__title">AI PPT Generator</span>
      </div>
      <div className="app-header__spacer" />
      <ModelSelector />
      <VisualModeSelector />
      <LanguageToggle />
      <button
        type="button"
        onClick={handleNew}
        title="New session"
        className="app-header__new-btn"
      >
        <Plus size={13} />
      </button>
    </header>
  )
}

export default function App() {
  return (
    <div className="app-root">
      <Header />
      <div className="app-body">
        <TemplateSidebar />
        <ChatPanel />
        <PPTPreview />
      </div>
    </div>
  )
}
