import { useSessionStore } from '../../store/useSessionStore'

export function LanguageToggle() {
  const { language, setLanguage } = useSessionStore()

  return (
    <div style={{ display: 'flex', border: '1px solid #1E1E2E', borderRadius: '6px', overflow: 'hidden' }}>
      {(['en', 'tanglish'] as const).map((lang) => (
        <button
          key={lang}
          onClick={() => setLanguage(lang)}
          style={{
            background: language === lang ? '#7C3AED' : 'transparent',
            color: language === lang ? '#FFFFFF' : '#64748B',
            border: 'none',
            padding: '4px 8px',
            fontSize: '10px',
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: lang === 'tanglish' ? 'Noto Sans Tamil, Inter, sans-serif' : 'inherit',
            transition: 'all 0.15s',
            letterSpacing: '0.02em',
          }}
        >
          {lang === 'en' ? 'EN' : 'TA+EN'}
        </button>
      ))}
    </div>
  )
}
