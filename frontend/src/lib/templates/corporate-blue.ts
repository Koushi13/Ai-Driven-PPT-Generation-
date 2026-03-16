import type { TemplateConfig } from '../types'

export const corporateBlue: TemplateConfig = {
  id: 'corporate_blue',
  name: 'Corporate Blue',
  colors: {
    background: '#FFFFFF',
    surface: '#F0F4FF',
    primary: '#0052CC',
    secondary: '#172B4D',
    accent: '#0065FF',
    text: '#172B4D',
    textMuted: '#5E6C84',
    heading: '#0052CC',
  },
  fonts: { heading: 'Inter', body: 'Inter' },
  bulletChar: '▸',
  titleGradient: 'linear-gradient(135deg, #0052CC 0%, #172B4D 100%)',
  previewSvg: `<svg viewBox="0 0 240 135" xmlns="http://www.w3.org/2000/svg">
    <rect width="240" height="135" fill="#FFFFFF"/>
    <rect width="240" height="40" fill="#0052CC"/>
    <rect x="16" y="10" width="120" height="8" rx="2" fill="#FFFFFF" opacity="0.9"/>
    <rect x="16" y="22" width="80" height="4" rx="2" fill="#FFFFFF" opacity="0.5"/>
    <rect x="16" y="52" width="60" height="4" rx="2" fill="#0052CC"/>
    <rect x="16" y="60" width="200" height="3" rx="1" fill="#E0E8FF"/>
    <rect x="16" y="68" width="180" height="3" rx="1" fill="#E0E8FF"/>
    <rect x="16" y="76" width="190" height="3" rx="1" fill="#E0E8FF"/>
    <rect x="16" y="84" width="160" height="3" rx="1" fill="#E0E8FF"/>
    <rect x="16" y="92" width="175" height="3" rx="1" fill="#E0E8FF"/>
    <rect x="0" y="130" width="240" height="5" fill="#0052CC" opacity="0.3"/>
  </svg>`,
  patternSvg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" opacity="0.04">
    <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#0052CC" stroke-width="0.5"/>
    </pattern>
    <rect width="100" height="100" fill="url(#grid)"/>
  </svg>`,
}
