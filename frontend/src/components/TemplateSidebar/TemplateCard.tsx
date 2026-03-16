import type { TemplateConfig } from '../../lib/types'

interface Props {
  template: TemplateConfig
  selected: boolean
  onSelect: () => void
}

export function TemplateCard({ template, selected, onSelect }: Props) {
  return (
    <button
      onClick={onSelect}
      title={template.name}
      style={{
        all: 'unset',
        display: 'block',
        width: '100%',
        cursor: 'pointer',
        padding: '6px',
        borderRadius: '6px',
        border: `2px solid ${selected ? '#7C3AED' : 'transparent'}`,
        background: selected ? 'rgba(124,58,237,0.12)' : 'rgba(255,255,255,0.03)',
        transition: 'all 0.15s ease',
        boxSizing: 'border-box',
      }}
      onMouseEnter={(e) => {
        if (!selected) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'
      }}
      onMouseLeave={(e) => {
        if (!selected) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)'
      }}
    >
      {/* SVG Preview */}
      <div
        style={{ borderRadius: '4px', overflow: 'hidden', marginBottom: '4px', border: '1px solid #1E1E2E' }}
        dangerouslySetInnerHTML={{ __html: template.previewSvg }}
      />
      {/* Name */}
      <p style={{
        margin: 0,
        fontSize: '9px',
        fontWeight: selected ? 600 : 400,
        color: selected ? '#A78BFA' : '#64748B',
        textAlign: 'center',
        letterSpacing: '0.02em',
        lineHeight: 1.2,
      }}>
        {template.name}
      </p>
    </button>
  )
}
