export { corporateBlue } from './corporate-blue'
export { techDark } from './tech-dark'
export { creativeGradient } from './creative-gradient'
export { minimalMono } from './minimal-mono'
export { tamilHeritage } from './tamil-heritage'

import { corporateBlue } from './corporate-blue'
import { techDark } from './tech-dark'
import { creativeGradient } from './creative-gradient'
import { minimalMono } from './minimal-mono'
import { tamilHeritage } from './tamil-heritage'
import type { TemplateConfig } from '../types'

export const TEMPLATES: TemplateConfig[] = [
  corporateBlue,
  techDark,
  creativeGradient,
  minimalMono,
  tamilHeritage,
]

export function getTemplate(id: string): TemplateConfig {
  return TEMPLATES.find((t) => t.id === id) ?? techDark
}
