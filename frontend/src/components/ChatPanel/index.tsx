import { useEffect, useRef } from 'react'
import { MessageBubble } from './MessageBubble'
import { ChatInput } from './ChatInput'
import { usePresentationStore } from '../../store/usePresentationStore'
import { useChat } from '../../hooks/useChat'
import { Presentation } from 'lucide-react'

export function ChatPanel() {
  const { messages, isGenerating } = usePresentationStore()
  const { sendMessage, abort } = useChat()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      flex: '0 0 35%',
      height: '100%',
      borderRight: '1px solid #1E1E2E',
      background: '#0A0A12',
    }}>
      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '12px 8px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: '#2D3748' }}>
            <Presentation size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
            <p style={{ fontSize: '12px', margin: '0 0 6px', color: '#4A5568' }}>Select a template, then describe your presentation</p>
            <p style={{ fontSize: '11px', color: '#2D3748' }}>
              Try: <em style={{ color: '#4A5568' }}>"Prepare me a slide for Machine Learning in Healthcare"</em>
            </p>
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={sendMessage} onAbort={abort} isGenerating={isGenerating} />
    </div>
  )
}
