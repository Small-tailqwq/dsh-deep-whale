// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/client/maid-atelier.module.css'), 'utf8')
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .filter(([, selector]) => selector.includes("[data-slot='conversation.chat.turnTail']"))
  .map(([, selector, body]) => `${selector}{${body}}`)
  .join('\n')

afterEach(() => {
  document.head.replaceChildren()
  document.body.replaceChildren()
  document.body.removeAttribute('data-dsh-maid-atelier')
  document.body.removeAttribute('data-ds-dark-theme')
})

// Every registered turn-tail row renders inside a display: contents
// `[data-slot-item]` root, which stays in place even when the row renders nothing.
function turnTail(...rows: (HTMLElement | null)[]): HTMLElement {
  document.body.setAttribute('data-dsh-maid-atelier', '')
  const style = document.createElement('style')
  style.textContent = rules
  document.head.append(style)
  const slot = document.createElement('div')
  slot.dataset.slot = 'conversation.chat.turnTail'
  slot.style.display = 'contents'
  for (const row of rows) {
    const item = document.createElement('div')
    item.setAttribute('data-slot-item', '')
    item.style.display = 'contents'
    if (row !== null) item.append(row)
    slot.append(item)
  }
  document.body.append(slot)
  return slot
}

describe('turn-tail reading surface', () => {
  it.each([false, true])('keeps the cost row readable as deliveries appear and disappear (dark=%s)', dark => {
    document.body.toggleAttribute('data-ds-dark-theme', dark)
    const cost = document.createElement('details')
    cost.append(document.createElement('summary'))
    const slot = turnTail(null, cost, null)
    const [delivery, meter, empty] = Array.from(slot.children)
    const checkMeter = () => {
      expect(getComputedStyle(meter).display).toBe('block')
      expect(getComputedStyle(meter).color).toBe(dark ? 'rgb(199, 210, 233)' : 'rgb(52, 72, 111)')
      expect(getComputedStyle(meter).backgroundImage).toContain('linear-gradient')
      expect(getComputedStyle(empty).display).toBe('contents')
    }
    checkMeter()
    for (const marker of ['data-presented-files-row', 'data-changed-files']) {
      const card = document.createElement('div')
      card.setAttribute(marker, '')
      delivery.appendChild(document.createElement('div')).append(card)
      checkMeter()
      expect(getComputedStyle(delivery).display).toBe('contents')
      expect(getComputedStyle(slot).backgroundImage).not.toContain('linear-gradient')
      delivery.replaceChildren()
      checkMeter()
    }
  })

  it.each([false, true])('paints nothing when every row renders nothing (dark=%s)', dark => {
    document.body.toggleAttribute('data-ds-dark-theme', dark)
    const surface = getComputedStyle(turnTail(null, null))
    expect(surface.display).toBe('contents')
    expect(surface.backgroundColor).toMatch(/^(?:rgba\(0, 0, 0, 0\)|transparent)?$/)
  })

  it.each([false, true])('keeps delivered cards full width without trapping fixed overlays (dark=%s)', dark => {
    document.body.toggleAttribute('data-ds-dark-theme', dark)
    const delivery = document.createElement('div')
    delivery.style.containerType = 'inline-size'
    delivery.textContent = 'Delivered report'
    const slot = turnTail(null, delivery)

    const surface = getComputedStyle(slot)
    expect(surface.display).toBe('flex')
    expect(surface.width).toBe('auto')
    expect(surface.maxWidth).toBe('100%')
    expect(surface.alignSelf).toBe('stretch')
    expect(surface.minWidth).toBe('0px')
    expect(surface.transform).toMatch(/^(?:none)?$/)
    expect(surface.backdropFilter).toMatch(/^(?:none)?$/)
  })
})
