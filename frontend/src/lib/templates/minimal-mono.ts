import type { TemplateConfig } from '../types'

export const minimalMono: TemplateConfig = {
  id: 'minimal_mono',
  name: 'Minimal Mono',
  colors: {
    background: '#FAFAFA',
    surface: '#F4F4F5',
    primary: '#18181B',
    secondary: '#3F3F46',
    accent: '#18181B',
    text: '#18181B',
    textMuted: '#71717A',
    heading: '#09090B',
  },
  fonts: { heading: 'Inter', body: 'Inter' },
  bulletChar: '—',
  previewSvg: `<svg viewBox="0 0 240 135" xmlns="http://www.w3.org/2000/svg">
    <rect width="240" height="135" fill="#FAFAFA"/>
    <rect x="0" y="0" width="4" height="135" fill="#18181B"/>
    <rect x="16" y="16" width="90" height="7" rx="1" fill="#09090B"/>
    <rect x="16" y="27" width="60" height="3" rx="1" fill="#71717A"/>
    <rect x="16" y="50" width="50" height="2" rx="1" fill="#18181B"/>
    <rect x="16" y="57" width="200" height="1.5" rx="0.5" fill="#E4E4E7"/>
    <rect x="16" y="63" width="185" height="1.5" rx="0.5" fill="#E4E4E7"/>
    <rect x="16" y="69" width="195" height="1.5" rx="0.5" fill="#E4E4E7"/>
    <rect x="16" y="75" width="170" height="1.5" rx="0.5" fill="#E4E4E7"/>
    <rect x="16" y="81" width="180" height="1.5" rx="0.5" fill="#E4E4E7"/>
    <rect x="16" y="87" width="165" height="1.5" rx="0.5" fill="#E4E4E7"/>
    <rect x="0" y="130" width="240" height="5" fill="#18181B"/>
  </svg>`,
  patternSvg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" opacity="0.03">
    <pattern id="lines" width="20" height="20" patternUnits="userSpaceOnUse">
      <line x1="0" y1="20" x2="20" y2="0" stroke="#18181B" stroke-width="0.5"/>
    </pattern>
    <rect width="100" height="100" fill="url(#lines)"/>
  </svg>`,
}
