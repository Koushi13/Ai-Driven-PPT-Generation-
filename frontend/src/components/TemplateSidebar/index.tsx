import { TEMPLATES } from '../../lib/templates'
import { TemplateCard } from './TemplateCard'
import { useSessionStore } from '../../store/useSessionStore'
import type { TemplateId } from '../../lib/types'

export function TemplateSidebar() {
  const { templateId, setTemplate } = useSessionStore()

  return (
    <div style={{
      width: '128px',
      minWidth: '128px',
      height: '100%',
      background: '#0D0D16',
      borderRight: '1px solid #1E1E2E',
      display: 'flex',
      flexDirection: 'column',
      padding: '8px 6px',
      gap: '6px',
      overflowY: 'auto',
    }}>
      <p style={{ margin: '0 0 6px', fontSize: '9px', fontWeight: 600, color: '#4B5563', letterSpacing: '0.08em', textTransform: 'uppercase', paddingLeft: '2px' }}>
        Templates
      </p>
      {TEMPLATES.map((tpl) => (
        <TemplateCard
          key={tpl.id}
          template={tpl}
          selected={templateId === tpl.id}
          onSelect={() => setTemplate(tpl.id as TemplateId)}
        />
      ))}
    </div>
  )
}
