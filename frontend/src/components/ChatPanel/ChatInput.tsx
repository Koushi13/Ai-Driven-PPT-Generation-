import { useState, useRef, useCallback } from 'react'
import { Send, Square } from 'lucide-react'
import { useSessionStore } from '../../store/useSessionStore'

interface Props {
  onSend: (text: string) => void
  onAbort: () => void
  isGenerating: boolean
}

export function ChatInput({ onSend, onAbort, isGenerating }: Props) {
  const [value, setValue] = useState('')
  const ref = useRef<HTMLTextAreaElement>(null)
  const { language } = useSessionStore()

  const submit = useCallback(() => {
    const text = value.trim()
    if (!text || isGenerating) return
    setValue('')
    onSend(text)
  }, [value, isGenerating, onSend])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() }
  }

  const placeholder = language === 'tanglish'
    ? 'ஒரு slide தயாரிக்க... (e.g. "prepare me a slide for AI in Healthcare")'
    : 'Prepare me a slide for... (or ask anything)'

  return (
    <div style={{
      padding: '8px',
      borderTop: '1px solid #1E1E2E',
      background: '#0D0D16',
      display: 'flex',
      gap: '6px',
      alignItems: 'flex-end',
    }}>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        rows={2}
        disabled={isGenerating}
        style={{
          flex: 1,
          background: '#12121A',
          border: '1px solid #1E1E2E',
          borderRadius: '8px',
          color: '#E2E8F0',
          padding: '8px 10px',
          fontSize: '12px',
          resize: 'none',
          outline: 'none',
          fontFamily: 'Noto Sans Tamil, Inter, sans-serif',
          lineHeight: '1.4',
          transition: 'border-color 0.15s',
        }}
        onFocus={(e) => (e.target.style.borderColor = '#7C3AED55')}
        onBlur={(e) => (e.target.style.borderColor = '#1E1E2E')}
      />
      <button
        onClick={isGenerating ? onAbort : submit}
        title={isGenerating ? 'Stop' : 'Send (Enter)'}
        style={{
          width: '32px', height: '32px',
          background: isGenerating ? '#991B1B' : '#7C3AED',
          border: 'none', borderRadius: '8px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, transition: 'background 0.15s',
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = isGenerating ? '#B91C1C' : '#6D28D9' }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = isGenerating ? '#991B1B' : '#7C3AED' }}
      >
        {isGenerating ? <Square size={13} color="white" /> : <Send size={13} color="white" />}
      </button>
    </div>
  )
}
