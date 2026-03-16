import { useSessionStore } from '../../store/useSessionStore'

export function VisualModeSelector() {
  const { visualMode, setVisualMode } = useSessionStore()

  return (
    <div style={{ display: 'flex', border: '1px solid #1E1E2E', borderRadius: '6px', overflow: 'hidden' }}>
      <button
        onClick={() => setVisualMode('ai')}
        title="AI-generated image backgrounds"
        style={{
          background: visualMode === 'ai' ? '#0EA5E9' : 'transparent',
          color: visualMode === 'ai' ? '#FFFFFF' : '#64748B',
          border: 'none',
          padding: '4px 8px',
          fontSize: '10px',
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'all 0.15s',
          letterSpacing: '0.02em',
        }}
      >
        AI IMG
      </button>
      <button
        onClick={() => setVisualMode('svg')}
        title="SVG/chart-first slides without AI backgrounds"
        style={{
          background: visualMode === 'svg' ? '#0EA5E9' : 'transparent',
          color: visualMode === 'svg' ? '#FFFFFF' : '#64748B',
          border: 'none',
          padding: '4px 8px',
          fontSize: '10px',
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'all 0.15s',
          letterSpacing: '0.02em',
        }}
      >
        SVG
      </button>
    </div>
  )
}
