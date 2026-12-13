// @vitest-environment jsdom
/**
 * The hero row's trailing options seat hosts controls injected by other client
 * plugins. Host ink for those controls is a transparent resting colour, so the
 * seat carries its own plate; the specs below keep that plate, its theme pair
 * and its contrast floor from drifting.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(resolve(process.cwd(), 'src/client/maid-atelier.module.css'), 'utf8')

/** Host label-secondary ink, light and dark. */
const HOST_INK: Record<string, [number, number, number]> = {
  light: [0x4d, 0x5d, 0x7f],
  dark: [0xbd, 0xc9, 0xe3],
}

/** Palace artwork behind the row at its trailing edge, per theme. */
const ARTWORK: Record<string, [number, number, number]> = {
  light: [0x58, 0x66, 0x95],
  dark: [0x1b, 0x2a, 0x4d],
}

const ROW = [
  '<div data-phase="hero">',
  '  <div class="kiGsTW_heroWorkspaceRow">',
  '    <button class="kiGsTW_workspace" aria-expanded="false">go-ott</button>',
  '    <div class="kiGsTW_heroOptions" id="seat">',
  '      <div data-slot="conversation.hero.options"><div data-slot-item>',
  '      <span data-forge-worktree="">',
  '        <label class="ZTF-0q_toggle"><input class="ZTF-0q_checkbox" type="checkbox"><span>worktree</span></label>',
  '      </span>',
  '      </div></div>',
  '    </div>',
  '  </div>',
  '</div>',
].join('\n')

function flatCssRules(css: string): Array<{ selector: string, body: string }> {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, ' ').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(match => ({
      selector: (match[1] ?? '').trim().replace(/\s+/g, ' '),
      body: match[2] ?? '',
    }))
    .filter(rule => !rule.selector.startsWith('@'))
}

function declarations(target: Element, dark: boolean): string {
  document.body.toggleAttribute('data-ds-dark-theme', dark)
  return flatCssRules(CSS)
    .filter(rule => rule.selector.startsWith('body[data-dsh-maid-atelier]'))
    .filter(rule => {
      try {
        return target.matches(rule.selector.replace(/::(before|after)\b/g, ''))
      } catch {
        return false
      }
    })
    .map(rule => rule.body)
    .join('\n')
}

function plate(body: string): { rgb: [number, number, number], alpha: number } {
  // The cascade's last declaration wins; the dark pair follows the light one.
  const match = [...body.matchAll(/background:\s*rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/g)].pop()
  if (!match) throw new Error('no rgba plate in: ' + body)
  return {
    rgb: [Number(match[1]), Number(match[2]), Number(match[3])],
    alpha: Number(match[4]),
  }
}

function composite(plate: { rgb: [number, number, number], alpha: number }, backdrop: [number, number, number]): [number, number, number] {
  return plate.rgb.map((channel, index) => plate.alpha * channel + (1 - plate.alpha) * (backdrop[index] ?? 0)) as [number, number, number]
}

function luminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(foreground: [number, number, number], background: [number, number, number]): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a) as [number, number]
  return (lighter + 0.05) / (darker + 0.05)
}

describe('maid hero options seat', () => {
  it('leaves a null list entry unpainted', () => {
    document.body.setAttribute('data-dsh-maid-atelier', '')
    document.body.innerHTML = ROW
    document.querySelector('[data-slot-item]')!.replaceChildren()
    expect(declarations(document.querySelector('#seat')!, false)).not.toContain('backdrop-filter:')
  })

  it('plates the seat the host renders for plugin controls', () => {
    document.body.setAttribute('data-dsh-maid-atelier', '')
    document.body.innerHTML = ROW
    const light = declarations(document.querySelector('#seat')!, false)
    expect(light).toContain('border-radius: 999px')
    expect(light).toContain('corner-shape: round')
    expect(light).toContain('backdrop-filter:')
  })

  it('keeps the host layout contract: no display override, no horizontal margin', () => {
    document.body.setAttribute('data-dsh-maid-atelier', '')
    document.body.innerHTML = ROW
    for (const dark of [false, true]) {
      const body = declarations(document.querySelector('#seat')!, dark)
      // The host hides an empty seat through [class*='heroOptions']:empty.
      expect(body).not.toMatch(/(^|\n)\s*display:/)
      // The host pins the seat to the trailing edge with margin-left: auto.
      expect(body).not.toMatch(/margin-left|margin-inline|(^|\n)\s*margin:/)
    }
  })

  it('clears the WCAG AA ratio that bare host ink misses over the artwork', () => {
    document.body.setAttribute('data-dsh-maid-atelier', '')
    document.body.innerHTML = ROW
    const seat = document.querySelector('#seat')!
    expect(contrast(HOST_INK.light!, ARTWORK.light!)).toBeLessThan(2)
    for (const theme of ['light', 'dark'] as const) {
      const ratio = contrast(HOST_INK[theme]!, composite(plate(declarations(seat, theme === 'dark')), ARTWORK[theme]!))
      expect(ratio).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('leaves the same seat outside the hero phase unplated', () => {
    document.body.setAttribute('data-dsh-maid-atelier', '')
    document.body.innerHTML = ROW.replace('data-phase="hero"', 'data-phase="active"')
    expect(declarations(document.querySelector('#seat')!, false)).toBe('')
  })
})
