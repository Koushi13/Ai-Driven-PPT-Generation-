import type { PresentationJSON, SlideData, TemplateConfig } from './types'

// Slide dimensions (widescreen 10x5.63 inches = 16:9)
const W = 10
const H = 5.63

function hexToRgb(hex: string) {
  const c = hex.replace('#', '')
  const num = parseInt(c, 16)
  return { r: (num >> 16) & 0xff, g: (num >> 8) & 0xff, b: num & 0xff }
}

function colorObj(hex: string) {
  const { r, g, b } = hexToRgb(hex)
  return `${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`.toUpperCase()
}

async function addTitleSlide(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pptx: any, slide: SlideData, t: TemplateConfig, bgColor: string
) {
  const s = pptx.addSlide()
  s.background = { color: colorObj(bgColor) }

  if (slide.background_image_url) {
    s.addImage({ path: slide.background_image_url, x: 0, y: 0, w: W, h: H, sizing: { type: 'cover', w: W, h: H } })
  }

  // Dark overlay for readability when there's a bg image
  if (slide.background_image_url) {
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: H, fill: { color: '000000', transparency: 40 } })
  }

  // Title text
  s.addText(slide.title, {
    x: 0.6, y: 1.8, w: W - 1.2, h: 1.2,
    fontSize: 36, bold: true,
    color: slide.background_image_url ? 'FFFFFF' : colorObj(t.colors.heading),
    fontFace: t.fonts.heading,
    align: 'center',
    wrap: true,
  })

  if (slide.subtitle) {
    s.addText(slide.subtitle, {
      x: 0.6, y: 3.2, w: W - 1.2, h: 0.8,
      fontSize: 18,
      color: slide.background_image_url ? 'DDDDDD' : colorObj(t.colors.textMuted),
      fontFace: t.fonts.body,
      align: 'center',
    })
  }

  // Bottom bar
  s.addShape(pptx.ShapeType.rect, {
    x: 0, y: H - 0.12, w: W, h: 0.12,
    fill: { color: colorObj(t.colors.accent) },
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function addContentSlide(pptx: any, slide: SlideData, t: TemplateConfig, bgColor: string) {
  const s = pptx.addSlide()
  s.background = { color: colorObj(bgColor) }

  if (slide.background_image_url) {
    s.addImage({ path: slide.background_image_url, x: 0, y: 0, w: W, h: H, sizing: { type: 'cover', w: W, h: H } })
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: H, fill: { color: '000000', transparency: 55 } })
  }

  const textColor = slide.background_image_url ? 'FFFFFF' : colorObj(t.colors.text)
  const headingColor = slide.background_image_url ? colorObj(t.colors.accent) : colorObj(t.colors.heading)
  const cardFill = slide.background_image_url ? '10243A' : colorObj(t.colors.surface ?? t.colors.background)
  const cardLine = slide.background_image_url ? '34557A' : colorObj(t.colors.primary)

  // Header bar
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.85, fill: { color: colorObj(t.colors.primary) } })
  s.addText(slide.title, {
    x: 0.3, y: 0.1, w: W - 0.6, h: 0.65,
    fontSize: 20, bold: true, color: 'FFFFFF', fontFace: t.fonts.heading,
  })

  if (slide.content?.length) {
    const items = slide.content
    if (items.length <= 4) {
      const cols = 2
      const rows = Math.ceil(items.length / cols)
      const gapX = 0.22
      const gapY = 0.18
      const x0 = 0.42
      const y0 = 1.08
      const availableW = W - x0 * 2
      const availableH = H - 1.32
      const cardW = (availableW - gapX * (cols - 1)) / cols
      const cardH = (availableH - gapY * (rows - 1)) / rows

      items.forEach((item, i) => {
        const col = i % cols
        const row = Math.floor(i / cols)
        const x = x0 + col * (cardW + gapX)
        const y = y0 + row * (cardH + gapY)

        s.addShape(pptx.ShapeType.roundRect, {
          x, y, w: cardW, h: cardH,
          rectRadius: 0.07,
          fill: { color: cardFill, transparency: slide.background_image_url ? 12 : 0 },
          line: { color: cardLine, pt: 0.8, transparency: slide.background_image_url ? 18 : 0 },
          shadow: { type: 'outer', color: '000000', opacity: 0.12, blur: 2, angle: 90, distance: 2 },
        })

        s.addShape(pptx.ShapeType.ellipse, {
          x: x + 0.14, y: y + 0.12, w: 0.24, h: 0.24,
          fill: { color: colorObj(t.colors.accent) },
          line: { color: colorObj(t.colors.accent), pt: 0 },
        })

        s.addText(String(i + 1), {
          x: x + 0.14, y: y + 0.12, w: 0.24, h: 0.24,
          fontSize: 9, bold: true, color: 'FFFFFF', align: 'center', valign: 'mid',
          fontFace: t.fonts.heading,
        })

        s.addText(item, {
          x: x + 0.44, y: y + 0.11, w: cardW - 0.54, h: cardH - 0.2,
          fontSize: 12, color: textColor, fontFace: t.fonts.body, valign: 'top',
          breakLine: true,
        })
      })
    } else {
      const left = items.filter((_, i) => i % 2 === 0)
      const right = items.filter((_, i) => i % 2 !== 0)
      const cols = [left, right]

      cols.forEach((colItems, idx) => {
        const x = idx === 0 ? 0.42 : W / 2 + 0.04
        const boxW = W / 2 - 0.46
        s.addShape(pptx.ShapeType.roundRect, {
          x, y: 1.08, w: boxW, h: H - 1.36,
          rectRadius: 0.06,
          fill: { color: cardFill, transparency: slide.background_image_url ? 12 : 0 },
          line: { color: cardLine, pt: 0.8, transparency: slide.background_image_url ? 18 : 0 },
        })

        const bullets = colItems.map((item) => ({
          text: `${t.bulletChar} ${item}`,
          options: { fontSize: 12, color: textColor, fontFace: t.fonts.body, breakLine: false, bullet: false },
        }))
        s.addText(bullets, {
          x: x + 0.2, y: 1.2, w: boxW - 0.34, h: H - 1.66,
          paraSpaceBefore: 7,
        })
      })
    }
  } else {
    // Section header style
    s.addText(slide.title, {
      x: 0.4, y: 1.8, w: W - 0.8, h: 1,
      fontSize: 28, bold: true, color: headingColor, fontFace: t.fonts.heading, align: 'center',
    })
  }

  s.addShape(pptx.ShapeType.rect, { x: 0, y: H - 0.08, w: W, h: 0.08, fill: { color: colorObj(t.colors.accent) } })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function addTableSlide(pptx: any, slide: SlideData, t: TemplateConfig, bgColor: string) {
  const s = pptx.addSlide()
  s.background = { color: colorObj(bgColor) }

  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.75, fill: { color: colorObj(t.colors.primary) } })
  s.addText(slide.title, {
    x: 0.3, y: 0.1, w: W - 0.6, h: 0.55,
    fontSize: 18, bold: true, color: 'FFFFFF', fontFace: t.fonts.heading,
  })

  if (slide.table) {
    const { headers, rows } = slide.table
    const colW = (W - 0.6) / headers.length
    const tableData = [
      headers.map((h) => ({ text: h, options: { bold: true, color: 'FFFFFF', fill: { color: colorObj(t.colors.secondary) } } })),
      ...rows.map((row, ri) =>
        row.map((cell) => ({
          text: cell,
          options: { color: colorObj(t.colors.text), fill: { color: ri % 2 === 0 ? colorObj(t.colors.surface ?? t.colors.background) : 'FFFFFF' } },
        }))
      ),
    ]
    s.addTable(tableData, {
      x: 0.3, y: 0.9, w: W - 0.6, colW: Array(headers.length).fill(colW),
      fontSize: 11, fontFace: t.fonts.body,
      border: { pt: 0.5, color: colorObj(t.colors.textMuted) },
    })
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function addDiagramSlide(pptx: any, slide: SlideData, t: TemplateConfig, bgColor: string) {
  const s = pptx.addSlide()
  s.background = { color: colorObj(bgColor) }

  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.75, fill: { color: colorObj(t.colors.primary) } })
  s.addText(slide.title, {
    x: 0.3, y: 0.1, w: W - 0.6, h: 0.55,
    fontSize: 18, bold: true, color: 'FFFFFF', fontFace: t.fonts.heading,
  })

  if (slide.diagram?.mermaid_dsl) {
    // Try to get a pre-rendered image of the mermaid diagram (set by DiagramSlide renderer)
    const imgEl = document.querySelector(`[data-mermaid-id="${slide.id}"] img`) as HTMLImageElement
    if (imgEl?.src) {
      s.addImage({ data: imgEl.src, x: 0.4, y: 0.9, w: W - 0.8, h: H - 1.1 })
    } else {
      s.addText(slide.diagram.mermaid_dsl, {
        x: 0.4, y: 0.9, w: W - 0.8, h: H - 1.1,
        fontSize: 10, fontFace: 'Courier New', color: colorObj(t.colors.textMuted),
      })
    }
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function addTimelineSlide(pptx: any, slide: SlideData, t: TemplateConfig, bgColor: string) {
  const s = pptx.addSlide()
  s.background = { color: colorObj(bgColor) }

  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.75, fill: { color: colorObj(t.colors.primary) } })
  s.addText(slide.title, {
    x: 0.3, y: 0.1, w: W - 0.6, h: 0.55,
    fontSize: 18, bold: true, color: 'FFFFFF', fontFace: t.fonts.heading,
  })

  if (slide.content?.length) {
    const items = slide.content
    const yStart = 1.0
    const yStep = (H - 1.3) / Math.max(items.length, 1)

    // Vertical timeline line
    s.addShape(pptx.ShapeType.line, {
      x: 0.8, y: yStart, w: 0, h: H - 1.4,
      line: { color: colorObj(t.colors.accent), width: 2 },
    })

    items.forEach((item, i) => {
      const y = yStart + i * yStep
      // Circle dot
      s.addShape(pptx.ShapeType.ellipse, {
        x: 0.72, y: y - 0.06, w: 0.16, h: 0.16,
        fill: { color: colorObj(t.colors.accent) },
        line: { color: colorObj(t.colors.accent), width: 0 },
      })
      s.addText(item, {
        x: 1.1, y: y - 0.12, w: W - 1.4, h: yStep * 0.85,
        fontSize: 12, color: colorObj(t.colors.text), fontFace: t.fonts.body, valign: 'top',
      })
    })
  }
}

export async function generatePresentation(
  data: PresentationJSON,
  template: TemplateConfig,
  filename: string
): Promise<void> {
  const PptxGenJS = (await import('pptxgenjs')).default
  const pptx = new PptxGenJS()

  pptx.layout = 'LAYOUT_WIDE'
  pptx.title = data.presentation.title
  pptx.author = 'AI-Driven PPT Generator'

  const bgColor = template.colors.background

  for (const slide of data.presentation.slides) {
    switch (slide.type) {
      case 'title':
        await addTitleSlide(pptx, slide, template, bgColor)
        break
      case 'table':
        await addTableSlide(pptx, slide, template, bgColor)
        break
      case 'diagram':
      case 'architecture':
        await addDiagramSlide(pptx, slide, template, bgColor)
        break
      case 'timeline':
        await addTimelineSlide(pptx, slide, template, bgColor)
        break
      default:
        await addContentSlide(pptx, slide, template, bgColor)
    }
  }

  await pptx.writeFile({ fileName: `${filename}.pptx` })
}
