import type { TemplateConfig } from '../types'

export const tamilHeritage: TemplateConfig = {
  id: 'tamil_heritage',
  name: 'Tamil Heritage',
  colors: {
    background: '#FDF6EC',
    surface: '#FEF3E2',
    primary: '#8B4513',
    secondary: '#2C5F2E',
    accent: '#D4A017',
    text: '#2C1810',
    textMuted: '#7C5C4A',
    heading: '#8B4513',
  },
  fonts: { heading: 'Noto Serif', body: 'Noto Sans Tamil' },
  bulletChar: '✦',
  titleGradient: 'linear-gradient(135deg, #8B4513 0%, #D4A017 100%)',
  previewSvg: `<svg viewBox="0 0 240 135" xmlns="http://www.w3.org/2000/svg">
    <rect width="240" height="135" fill="#FDF6EC"/>
    <!-- Kolam border top -->
    <rect width="240" height="6" fill="#8B4513" opacity="0.8"/>
    <pattern id="kolam" x="0" y="0" width="12" height="6" patternUnits="userSpaceOnUse">
      <circle cx="6" cy="3" r="1.5" fill="#D4A017" opacity="0.7"/>
      <circle cx="0" cy="3" r="1" fill="#8B4513" opacity="0.4"/>
      <circle cx="12" cy="3" r="1" fill="#8B4513" opacity="0.4"/>
    </pattern>
    <rect width="240" height="6" fill="url(#kolam)" opacity="0.6"/>
    <!-- Side accent -->
    <rect x="0" y="6" width="5" height="129" fill="#D4A017" opacity="0.3"/>
    <!-- Title area -->
    <rect x="16" y="14" width="100" height="7" rx="2" fill="#8B4513" opacity="0.85"/>
    <rect x="16" y="25" width="65" height="3" rx="2" fill="#D4A017" opacity="0.7"/>
    <!-- Divider with dots -->
    <rect x="16" y="38" width="210" height="1" fill="#D4A017" opacity="0.4"/>
    <circle cx="16" cy="38" r="2" fill="#D4A017" opacity="0.6"/>
    <circle cx="226" cy="38" r="2" fill="#D4A017" opacity="0.6"/>
    <!-- Content lines -->
    <rect x="16" y="46" width="55" height="3" rx="1" fill="#8B4513"/>
    <rect x="16" y="54" width="200" height="2" rx="1" fill="#E8D5C0"/>
    <rect x="16" y="60" width="185" height="2" rx="1" fill="#E8D5C0"/>
    <rect x="16" y="66" width="195" height="2" rx="1" fill="#E8D5C0"/>
    <rect x="16" y="72" width="170" height="2" rx="1" fill="#E8D5C0"/>
    <!-- Bottom border -->
    <rect width="240" height="6" y="129" fill="#8B4513" opacity="0.8"/>
    <rect width="240" height="6" y="129" fill="url(#kolam)" opacity="0.6"/>
  </svg>`,
  patternSvg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="kolam-bg" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
        <!-- Kolam dot grid -->
        <circle cx="12" cy="12" r="1.2" fill="#8B4513" opacity="0.08"/>
        <circle cx="0" cy="0" r="0.8" fill="#D4A017" opacity="0.06"/>
        <circle cx="24" cy="0" r="0.8" fill="#D4A017" opacity="0.06"/>
        <circle cx="0" cy="24" r="0.8" fill="#D4A017" opacity="0.06"/>
        <circle cx="24" cy="24" r="0.8" fill="#D4A017" opacity="0.06"/>
        <!-- Connecting lines -->
        <line x1="0" y1="0" x2="12" y2="12" stroke="#8B4513" stroke-width="0.3" opacity="0.05"/>
        <line x1="24" y1="0" x2="12" y2="12" stroke="#8B4513" stroke-width="0.3" opacity="0.05"/>
        <line x1="0" y1="24" x2="12" y2="12" stroke="#8B4513" stroke-width="0.3" opacity="0.05"/>
        <line x1="24" y1="24" x2="12" y2="12" stroke="#8B4513" stroke-width="0.3" opacity="0.05"/>
      </pattern>
    </defs>
    <rect width="200" height="200" fill="url(#kolam-bg)"/>
  </svg>`,
}
