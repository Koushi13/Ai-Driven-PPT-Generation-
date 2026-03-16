import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ChatMessage } from '../../lib/types'
import { Bot, User } from 'lucide-react'

interface Props { message: ChatMessage }

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user'

  return (
    <div style={{
      display: 'flex',
      gap: '8px',
      alignItems: 'flex-start',
      flexDirection: isUser ? 'row-reverse' : 'row',
      padding: '0 4px',
    }}>
      {/* Avatar */}
      <div style={{
        width: '24px', height: '24px', borderRadius: '50%',
        background: isUser ? '#7C3AED22' : '#06B6D422',
        border: `1px solid ${isUser ? '#7C3AED55' : '#06B6D455'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, marginTop: '2px',
      }}>
        {isUser
          ? <User size={12} color="#A78BFA" />
          : <Bot size={12} color="#67E8F9" />}
      </div>

      {/* Bubble */}
      <div style={{
        maxWidth: '85%',
        background: isUser ? '#1A0D33' : '#0F1628',
        border: `1px solid ${isUser ? '#7C3AED33' : '#1E2D44'}`,
        borderRadius: isUser ? '12px 4px 12px 12px' : '4px 12px 12px 12px',
        padding: '8px 10px',
        fontSize: '12px',
        lineHeight: '1.5',
        color: '#E2E8F0',
      }}>
        {message.isStreaming && !message.content ? (
          <TypingDots />
        ) : (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children }) => <p style={{ margin: '0 0 6px', fontSize: '12px' }}>{children}</p>,
              ul: ({ children }) => <ul style={{ margin: '4px 0', paddingLeft: '16px' }}>{children}</ul>,
              li: ({ children }) => <li style={{ fontSize: '12px', marginBottom: '2px' }}>{children}</li>,
              code: ({ children }) => (
                <code style={{ background: '#1E2D44', padding: '1px 4px', borderRadius: '3px', fontSize: '11px', fontFamily: 'monospace' }}>
                  {children}
                </code>
              ),
            }}
          >
            {message.content}
          </ReactMarkdown>
        )}
        {message.isStreaming && message.content && (
          <span style={{ display: 'inline-block', width: '6px', height: '12px', background: '#06B6D4', marginLeft: '2px', animation: 'blink 1s infinite', verticalAlign: 'middle' }} />
        )}
      </div>
    </div>
  )
}

function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '2px 0' }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          width: '5px', height: '5px', borderRadius: '50%', background: '#06B6D4',
          animation: `bounce 1.2s ${i * 0.2}s infinite ease-in-out`,
        }} />
      ))}
      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)} }
        @keyframes blink { 0%,100%{opacity:1}50%{opacity:0} }
      `}</style>
    </div>
  )
}
