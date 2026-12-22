// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { installOrcaRelationalMarkers } from '../src/client/relational-markers.ts'

const css = readFileSync(
  resolve(process.cwd(), 'src/client/orca-link.module.css'),
  'utf8',
).replaceAll('\r\n', '\n')

function declarationBlock(selector: string): string {
  const selectorIndex = css.indexOf(selector)
  expect(selectorIndex).toBeGreaterThanOrEqual(0)
  const blockStart = css.indexOf('{', selectorIndex)
  const blockEnd = css.indexOf('}', blockStart)
  return css.slice(blockStart + 1, blockEnd)
}

function createMockCtx() {
  const disposers: Array<() => void> = []
  return {
    effect(fn: () => (() => void) | void): void {
      const dispose = fn()
      if (typeof dispose === 'function') disposers.push(dispose)
    },
    dispose(): void {
      while (disposers.length > 0) disposers.pop()!()
    },
  }
}

async function flushMutations(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
}

describe('workspace state styling', () => {
  it('reserves blue for the current workspace instead of every open folder', () => {
    const openBlock = declarationBlock(
      "body[data-dsh-orca-link] [data-slot='sidebar'] [role='treeitem'][aria-expanded='true']",
    )
    const currentBlock = declarationBlock(
      "body[data-dsh-orca-link] [data-slot='sidebar'] [role='treeitem'][aria-expanded][data-orca-workspace-active]",
    )

    expect(openBlock).toContain('var(--orca-graphite)')
    expect(openBlock).not.toContain('border-left: 2px solid var(--orca-blue)')
    expect(currentBlock).toContain('border-left-color: var(--orca-blue)')
    expect(css).not.toContain(":has(> [class*='folderActive'])")
  })

  it('adds an independent square marker to the current workspace', () => {
    const markerBlock = declarationBlock(
      "body[data-dsh-orca-link] [data-slot='sidebar'] [role='treeitem'][aria-expanded][data-orca-workspace-active]::after",
    )

    expect(markerBlock).toContain('width: 5px')
    expect(markerBlock).toContain('height: 5px')
    expect(markerBlock).toContain('background: var(--orca-blue)')
  })

  it('projects data-orca-workspace-active from folderActive inside the sidebar and cleans up on dispose', async () => {
    document.body.innerHTML = `
      <aside data-slot="sidebar">
        <div role="tree">
          <div id="ws" role="treeitem" aria-expanded="true">
            <span id="folder" class="Ab12_folder"></span>
          </div>
          <div id="other" role="treeitem" aria-expanded="false">
            <span class="Ab12_folder"></span>
          </div>
        </div>
      </aside>
    `
    const ws = document.getElementById('ws')!
    const other = document.getElementById('other')!
    const folder = document.getElementById('folder')!

    const ctx = createMockCtx()
    installOrcaRelationalMarkers(ctx as never)
    expect(ws.hasAttribute('data-orca-workspace-active')).toBe(false)
    expect(other.hasAttribute('data-orca-workspace-active')).toBe(false)

    folder.className = 'Ab12_folder Ab12_folderActive'
    await flushMutations()
    expect(ws.hasAttribute('data-orca-workspace-active')).toBe(true)
    expect(other.hasAttribute('data-orca-workspace-active')).toBe(false)

    folder.className = 'Ab12_folder'
    await flushMutations()
    expect(ws.hasAttribute('data-orca-workspace-active')).toBe(false)

    folder.className = 'Ab12_folderActive'
    await flushMutations()
    expect(ws.hasAttribute('data-orca-workspace-active')).toBe(true)

    ctx.dispose()
    expect(ws.hasAttribute('data-orca-workspace-active')).toBe(false)
    document.body.innerHTML = ''
  })
})
