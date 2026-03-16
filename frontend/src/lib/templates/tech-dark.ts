import type { TemplateConfig } from '../types'

export const techDark: TemplateConfig = {
  id: 'tech_dark',
  name: 'Tech Dark',
  colors: {
    background: '#0A0A0F',
    surface: '#12121A',
    primary: '#06B6D4',
    secondary: '#7C3AED',
    accent: '#06B6D4',
    text: '#E2E8F0',
    textMuted: '#64748B',
    heading: '#06B6D4',
  },
  fonts: { heading: 'Inter', body: 'Inter' },
  bulletChar: '›',
  titleGradient: 'linear-gradient(135deg, #7C3AED 0%, #06B6D4 100%)',
  previewSvg: `<svg viewBox="0 0 240 135" xmlns="http://www.w3.org/2000/svg">
    <rect width="240" height="135" fill="#0A0A0F"/>
    <pattern id="dots" x="0" y="0" width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="0.8" fill="#1E1E2E"/>
    </pattern>
    <rect width="240" height="135" fill="url(#dots)"/>
    <defs>
      <linearGradient id="hdr" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#7C3AED" stop-opacity="0.8"/>
        <stop offset="100%" stop-color="#06B6D4" stop-opacity="0.8"/>
      </linearGradient>
    </defs>
    <rect width="240" height="38" fill="url(#hdr)"/>
    <rect x="16" y="10" width="110" height="7" rx="2" fill="#FFFFFF" opacity="0.9"/>
    <rect x="16" y="21" width="70" height="3" rx="2" fill="#06B6D4" opacity="0.7"/>
    <rect x="16" y="50" width="55" height="3" rx="2" fill="#06B6D4"/>
    <rect x="16" y="58" width="200" height="2" rx="1" fill="#1E1E2E"/>
    <rect x="16" y="64" width="185" height="2" rx="1" fill="#1E1E2E"/>
    <rect x="16" y="70" width="195" height="2" rx="1" fill="#1E1E2E"/>
    <rect x="16" y="76" width="170" height="2" rx="1" fill="#1E1E2E"/>
    <rect x="16" y="82" width="180" height="2" rx="1" fill="#1E1E2E"/>
    <rect x="0" y="131" width="240" height="4" fill="#7C3AED" opacity="0.5"/>
    <rect x="160" y="131" width="80" height="4" fill="#06B6D4" opacity="0.7"/>
  </svg>`,
  patternSvg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="circuit" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M0 20 H15 M25 20 H40 M20 0 V15 M20 25 V40" stroke="#06B6D4" stroke-width="0.4" fill="none" opacity="0.15"/>
        <circle cx="20" cy="20" r="3" stroke="#06B6D4" stroke-width="0.4" fill="none" opacity="0.15"/>
        <circle cx="0" cy="0" r="1.5" fill="#7C3AED" opacity="0.1"/>
        <circle cx="40" cy="0" r="1.5" fill="#7C3AED" opacity="0.1"/>
        <circle cx="0" cy="40" r="1.5" fill="#7C3AED" opacity="0.1"/>
        <circle cx="40" cy="40" r="1.5" fill="#7C3AED" opacity="0.1"/>
      </pattern>
    </defs>
    <rect width="200" height="200" fill="url(#circuit)"/>
  </svg>`,
}
