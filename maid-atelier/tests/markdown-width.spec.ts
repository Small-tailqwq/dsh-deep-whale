// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { installMaidMarkdownWidth, MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE } from '../src/client/markdown-width.ts'

const css = readFileSync(resolve(process.cwd(), 'src/client/maid-atelier.module.css'), 'utf8')

function hostMarkdown(content = ''): HTMLElement {
  const step = document.createElement('div')
  step.dataset.chatFlowKind = 'assistant-step'
  const seat = document.createElement('div')
  const assistant = document.createElement('div')
  const column = document.createElement('div')
  const markdown = document.createElement('div')
  markdown.className = 'fixture_markdown'
  markdown.innerHTML = content
  column.append(markdown)
  assistant.append(column)
  seat.append(assistant)
  step.append(seat)
  document.body.append(step)
  return markdown
}

async function mutations(): Promise<void> {
  await Promise.resolve()
  if (typeof requestAnimationFrame === 'function') {
    await new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))
  } else {
    await new Promise(resolve => setTimeout(resolve, 0))
  }
  await Promise.resolve()
}

afterEach(() => {
  document.body.replaceChildren()
  document.head.replaceChildren()
  vi.unstubAllGlobals()
})

interface FakeResizeObserver {
  targets: Set<Element>
  resize(target: Element, width: number): void
}

function stubResizeObserver(): FakeResizeObserver[] {
  const instances: FakeResizeObserver[] = []
  vi.stubGlobal('ResizeObserver', class {
    readonly targets = new Set<Element>()
    constructor(private readonly callback: ResizeObserverCallback) {
      instances.push(this)
    }
    observe(target: Element): void { this.targets.add(target) }
    unobserve(target: Element): void { this.targets.delete(target) }
    disconnect(): void { this.targets.clear() }
    resize(target: Element, width: number): void {
      if (!this.targets.has(target)) return
      this.callback([{ target, contentRect: { width } } as unknown as ResizeObserverEntry], this as never)
    }
  })
  return instances
}

describe('installMaidMarkdownWidth', () => {
  it('keeps prose compact and marks size-contained embeds full width', async () => {
    const markdown = hostMarkdown('<p>short <strong>answer</strong></p>')
    const runtime = installMaidMarkdownWidth({} as never)
    await mutations()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)

    const embedded = document.createElement('div')
    embedded.setAttribute('style', 'container-type: inline-size')
    embedded.innerHTML = '<div><button type="button">action</button></div>'
    markdown.append(embedded)
    await mutations()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(true)

    embedded.remove()
    await mutations()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)
    runtime.dispose()
  })

  it.each([
    ['contain: size', true],
    ['contain: strict', true],
    ['contain: inline-size layout', true],
    ['container-type: inline-size scroll-state', true],
    ['contain: content', false],
    ['container-type: scroll-state', false],
  ])('reads size containment from %s', async (declaration, wide) => {
    const runtime = installMaidMarkdownWidth({} as never)
    const markdown = hostMarkdown(`<div style="${declaration}"><canvas></canvas></div>`)
    await mutations()
    const marked = markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)
    runtime.dispose()
    expect(marked).toBe(wide)
  })

  it('rechecks when a late stylesheet collapses a mounted surface', async () => {
    const observers = stubResizeObserver()
    const markdown = hostMarkdown('<div class="late-surface"><canvas></canvas></div>')
    const runtime = installMaidMarkdownWidth({} as never)
    try {
      await mutations()
      expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)
      const [observer] = observers
      expect(observer?.targets.has(markdown)).toBe(true)

      observer!.resize(markdown, 300)
      await mutations()
      observer!.resize(markdown, 300)
      await mutations()
      expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)

      // Plugin styles land after the surface mounted: no transcript mutation.
      const style = document.createElement('style')
      style.textContent = '.late-surface { container-type: inline-size; }'
      document.head.append(style)
      observer!.resize(markdown, 64)
      await mutations()
      expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(true)
      expect(observer!.targets.has(markdown)).toBe(false)
    } finally {
      runtime.dispose()
    }
    expect(observers[0]!.targets.size).toBe(0)
  })

  it('rechecks on the first observation when styles land before it', async () => {
    const observers = stubResizeObserver()
    const markdown = hostMarkdown('<div class="late-surface"><canvas></canvas></div>')
    const runtime = installMaidMarkdownWidth({} as never)
    try {
      await mutations()
      expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)
      const style = document.createElement('style')
      style.textContent = '.late-surface { container-type: inline-size; }'
      document.head.append(style)
      // The collapsed width is the first value the observer ever reports.
      observers[0]!.resize(markdown, 64)
      await mutations()
      expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(true)
    } finally {
      runtime.dispose()
    }
  })

  it('does not watch roots without candidate elements', async () => {
    const observers = stubResizeObserver()
    const markdown = hostMarkdown('<p>short <strong>answer</strong></p>')
    const runtime = installMaidMarkdownWidth({} as never)
    try {
      await mutations()
      expect(observers[0]?.targets.has(markdown) ?? false).toBe(false)
    } finally {
      runtime.dispose()
    }
  })

  it('keeps MathML and SVG out of the style probe', async () => {
    const markdown = hostMarkdown(
      '<p><span class="katex"><math><semantics><mrow><mi>x</mi></mrow></semantics></math></span></p>'
      + '<p><svg viewBox="0 0 1 1"><path d="M0 0"></path></svg></p>',
    )
    const probed: Element[] = []
    const getComputedStyle = window.getComputedStyle.bind(window)
    const spy = vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      probed.push(element)
      return getComputedStyle(element, pseudo)
    })
    const runtime = installMaidMarkdownWidth({} as never)
    await mutations()
    const wide = markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)
    runtime.dispose()
    spy.mockRestore()
    expect(probed.filter(element => element.namespaceURI !== 'http://www.w3.org/1999/xhtml')).toEqual([])
    expect(wide).toBe(false)
  })

  it('rechecks mounted content when containment is enabled or removed', async () => {
    const markdown = hostMarkdown('<div id="embedded"><canvas></canvas></div>')
    const runtime = installMaidMarkdownWidth({} as never)
    await mutations()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)

    const embedded = markdown.querySelector<HTMLElement>('#embedded')
    expect(embedded).not.toBeNull()
    embedded!.setAttribute('style', 'container-type: inline-size')
    await mutations()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(true)

    embedded!.removeAttribute('style')
    await mutations()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)
    runtime.dispose()
  })

  it.each([
    ['inline KaTeX MathML', '<p>answer <span class="katex"><math><semantics><mrow><mi>x</mi></mrow></semantics></math></span></p>'],
    ['a short code block', '<div class="md-code-block"><pre><code>const x = 1</code></pre></div>'],
    ['a small table', '<div class="table-scroll"><table><thead><tr><th>a</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></div>'],
    ['a single image', '<p><img alt="plot" src="data:image/png;base64,x"></p>'],
  ])('keeps host Markdown compact: %s', async (_name, content) => {
    const markdown = hostMarkdown(content)
    const runtime = installMaidMarkdownWidth({} as never)
    await mutations()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)
    runtime.dispose()
  })

  it('marks rich markdown when a complete assistant step is inserted', async () => {
    const runtime = installMaidMarkdownWidth({} as never)
    const markdown = hostMarkdown('<p>chart</p><div style="container-type: inline-size"><canvas></canvas></div>')
    await mutations()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(true)
    runtime.dispose()
  })

  it('marks existing size-contained content and restores overlapping activation cleanly', async () => {
    const markdown = hostMarkdown('<p>chart</p><div style="container-type: inline-size"><canvas></canvas></div>')
    const first = installMaidMarkdownWidth({} as never)
    const second = installMaidMarkdownWidth({} as never)
    await mutations()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(true)

    first.dispose()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(true)
    second.dispose()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)
  })

  it('does not treat task-list checkboxes as embedded forms', async () => {
    const markdown = hostMarkdown('<ul><li><input type="checkbox" checked> done</li></ul>')
    const runtime = installMaidMarkdownWidth({} as never)
    await mutations()
    expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)
    runtime.dispose()
  })

  it('restores a pre-existing attribute value on dispose', async () => {
    const markdown = hostMarkdown('<div style="container-type: inline-size"><canvas></canvas></div>')
    markdown.setAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE, 'host')
    const runtime = installMaidMarkdownWidth({} as never)
    await mutations()
    expect(markdown.getAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe('')
    runtime.dispose()
    expect(markdown.getAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe('host')
  })

  it('re-probes a cached descendant when a wrapper class turns containment on', async () => {
    const style = document.createElement('style')
    style.textContent = '.open .inner { container-type: inline-size; }'
    document.head.append(style)
    const markdown = hostMarkdown('<section id="wrapper"><section class="inner"></section></section>')
    const runtime = installMaidMarkdownWidth({} as never)
    try {
      await mutations()
      expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(false)
      markdown.querySelector('#wrapper')!.className = 'open'
      await mutations()
      expect(markdown.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(true)
    } finally {
      runtime.dispose()
    }
  })

  it('caches hasSizeContainment results per element and skips unchanged nodes across rescans', async () => {
    const markdown = hostMarkdown('<div id="stable-box"><canvas></canvas></div>')
    const stableBox = markdown.querySelector('#stable-box')!
    const origGetComputedStyle = window.getComputedStyle.bind(window)
    const probed = new Map<Element, number>()
    const spy = vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      probed.set(element, (probed.get(element) ?? 0) + 1)
      return origGetComputedStyle(element, pseudo)
    })
    const runtime = installMaidMarkdownWidth({} as never)
    try {
      await mutations()
      expect(probed.get(stableBox)).toBe(1)

      // Streaming another sibling candidate triggers a rescan of markdown,
      // but the unchanged stableBox should hit the WeakMap cache.
      const extra = document.createElement('div')
      extra.innerHTML = '<canvas></canvas>'
      markdown.append(extra)
      await mutations()
      expect(probed.get(stableBox)).toBe(1)
      expect(probed.get(extra)).toBe(1)
    } finally {
      spy.mockRestore()
      runtime.dispose()
    }
  })

  it('batches reads before writes across multiple pending roots', async () => {
    const first = hostMarkdown('<div style="container-type: inline-size"><canvas></canvas></div>')
    const second = hostMarkdown('<div style="container-type: inline-size"><canvas></canvas></div>')
    const events: string[] = []
    const origGetComputedStyle = window.getComputedStyle.bind(window)
    const spy = vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      events.push('read')
      return origGetComputedStyle(element, pseudo)
    })
    const origSetAttr = Element.prototype.setAttribute
    const attrSpy = vi.spyOn(Element.prototype, 'setAttribute').mockImplementation(function (this: Element, name: string, value: string) {
      if (name === MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE) events.push('write')
      return origSetAttr.call(this, name, value)
    })
    const runtime = installMaidMarkdownWidth({} as never)
    try {
      await mutations()
      expect(first.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(true)
      expect(second.hasAttribute(MAID_MARKDOWN_FULL_WIDTH_ATTRIBUTE)).toBe(true)
      const firstWrite = events.indexOf('write')
      const lastRead = events.lastIndexOf('read')
      expect(firstWrite).toBeGreaterThan(-1)
      expect(lastRead).toBeGreaterThan(-1)
      expect(lastRead).toBeLessThan(firstWrite)
    } finally {
      spy.mockRestore()
      attrSpy.mockRestore()
      runtime.dispose()
    }
  })
})

describe('full-width markdown rule', () => {
  it('overrides only the projected Markdown bubble width', () => {
    const rule = css.match(
      /div\[class\*='markdown'\]\[data-maid-markdown-full-width\]\s*\{([^}]*)\}/s,
    )?.[1] ?? ''
    expect(rule).toContain('align-self: stretch')
    expect(rule).toContain('width: auto')
    expect(css).not.toContain("[data-chat-flow-kind='assistant-step'] > * > * > * > div[class*='markdown']:has")
  })
})
