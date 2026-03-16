import type { TemplateConfig } from '../types'

export const creativeGradient: TemplateConfig = {
  id: 'creative_gradient',
  name: 'Creative Gradient',
  colors: {
    background: '#0F0520',
    surface: '#1A0A35',
    primary: '#A855F7',
    secondary: '#EC4899',
    accent: '#F59E0B',
    text: '#F1F5F9',
    textMuted: '#94A3B8',
    heading: '#E879F9',
  },
  fonts: { heading: 'Inter', body: 'Inter' },
  bulletChar: '◆',
  titleGradient: 'linear-gradient(135deg, #A855F7 0%, #EC4899 50%, #F59E0B 100%)',
  previewSvg: `<svg viewBox="0 0 240 135" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0F0520"/>
        <stop offset="100%" stop-color="#1A0A35"/>
      </linearGradient>
      <linearGradient id="hdr" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#A855F7"/>
        <stop offset="50%" stop-color="#EC4899"/>
        <stop offset="100%" stop-color="#F59E0B"/>
      </linearGradient>
      <radialGradient id="glow1" cx="20%" cy="30%" r="40%">
        <stop offset="0%" stop-color="#A855F7" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="#A855F7" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glow2" cx="80%" cy="70%" r="35%">
        <stop offset="0%" stop-color="#EC4899" stop-opacity="0.15"/>
        <stop offset="100%" stop-color="#EC4899" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="240" height="135" fill="url(#bg)"/>
    <rect width="240" height="135" fill="url(#glow1)"/>
    <rect width="240" height="135" fill="url(#glow2)"/>
    <rect width="240" height="4" fill="url(#hdr)"/>
    <rect x="16" y="14" width="105" height="8" rx="3" fill="url(#hdr)" opacity="0.9"/>
    <rect x="16" y="26" width="70" height="3" rx="2" fill="#EC4899" opacity="0.6"/>
    <rect x="16" y="48" width="50" height="3" rx="2" fill="#A855F7"/>
    <rect x="16" y="56" width="200" height="2" rx="1" fill="#2D1554"/>
    <rect x="16" y="62" width="185" height="2" rx="1" fill="#2D1554"/>
    <rect x="16" y="68" width="195" height="2" rx="1" fill="#2D1554"/>
    <rect x="16" y="74" width="170" height="2" rx="1" fill="#2D1554"/>
    <rect x="0" y="130" width="240" height="5" fill="url(#hdr)" opacity="0.4"/>
  </svg>`,
  patternSvg: `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="orb1" cx="25%" cy="25%" r="30%">
        <stop offset="0%" stop-color="#A855F7" stop-opacity="0.12"/>
        <stop offset="100%" stop-color="#A855F7" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="orb2" cx="75%" cy="75%" r="30%">
        <stop offset="0%" stop-color="#EC4899" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#EC4899" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="300" height="300" fill="url(#orb1)"/>
    <rect width="300" height="300" fill="url(#orb2)"/>
  </svg>`,
}
