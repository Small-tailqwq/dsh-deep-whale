// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { installOrcaIcons } from '../src/client/icons.ts'

interface IconFixture { component: string; name: string | null; svg: string; symbolId?: string }
interface LoaderFixture { component: string; name: string; html: string; sources: Record<string, string> }
const target: {
  hostVersion: string; hostCommit: string; icons: IconFixture[]; symbols: Record<string, string>
  sources: Record<string, string>; loaders: LoaderFixture[]
} = JSON.parse(readFileSync(process.env.DSH_ICON_FIXTURE ?? resolve('tests/fixtures/dsh-icons.json'), 'utf8'))
let dispose: (() => void) | undefined
afterEach(() => { vi.restoreAllMocks(); dispose?.(); dispose = undefined; document.body.innerHTML = '' })

it('pins icon fixtures to the verified host baseline', () => {
  const manifest = JSON.parse(readFileSync(resolve('skin.json'), 'utf8'))
  // The manifest schema records RC builds; alpha verification lives in this fixture.
  if (!process.env.DSH_ICON_FIXTURE && target.hostVersion.includes('-rc.')) {
    expect(target.hostVersion.replace('-rc.', 'rc')).toBe(manifest.dshCompatibility)
  }
  expect(target.hostCommit).toMatch(/^[a-f0-9]{40}$/)
})

it('decorates auto-review permission controls and releases their marker', () => {
  const glyph = target.icons.find(icon => icon.component === 'PermissionIconAutoReviewRegular')!
  document.body.innerHTML = `<div data-composer-seat><button>${glyph.svg}</button></div><div role="menuitem">${glyph.svg}</div>`
  dispose = installOrcaIcons(document.body)
  const controls = Array.from(document.querySelectorAll('button, [role="menuitem"]'))
  expect(controls.map(control => control.getAttribute('data-orca-permission'))).toEqual(['auto', 'auto'])
  dispose()
  dispose = undefined
  expect(document.querySelector('[data-orca-permission]')).toBeNull()
})

it('redraws the connected timeline glyph and restores its native nodes', () => {
  document.body.innerHTML = target.icons.find(icon => icon.component === 'TimelineIcon')!.svg
  const host = document.querySelector('svg')!
  const original = host.outerHTML
  const nodes = Array.from(host.childNodes)
  dispose = installOrcaIcons(document.body)
  expect(host.getAttribute('data-orca-link-icon')).toBe('timeline')
  expect(host.querySelector('[data-orca-link-icon-art]')?.innerHTML).toContain('M2.25 2.25h2.5')
  dispose()
  dispose = undefined
  expect(host.outerHTML).toBe(original)
  expect(Array.from(host.childNodes)).toEqual(nodes)
})

describe('official host icon inventory', () => {
  it.each(target.icons)('$component redraws as $name and restores the original nodes', ({ component, name, svg }) => {
    expect(name, `Review semantic mapping for ${component}`).toBeTypeOf('string')
    expect(name).not.toBe('')
    document.body.innerHTML = svg
    const host = document.querySelector('svg')!
    const children = Array.from(host.childNodes)
    const original = host.innerHTML
    const originalElement = host.outerHTML
    dispose = installOrcaIcons(document.body)
    expect(host.getAttribute('data-orca-link-icon')).toBe(name)
    const art = host.querySelectorAll(':scope > g[data-orca-link-icon-art]')
    expect(art).toHaveLength(1)
    expect(art[0]!.querySelectorAll('path, rect').length).toBeGreaterThan(0)
    children.forEach((child, index) => { expect(host.childNodes[index]).toBe(child) })
    dispose()
    dispose = undefined
    expect(host.innerHTML).toBe(original)
    expect(Array.from(host.childNodes)).toEqual(children)
    expect(host.hasAttribute('data-orca-link-icon')).toBe(false)
    expect(host.outerHTML).toBe(originalElement)
  })
})

it('covers every official symbol, including compact artwork', () => {
  expect(new Set(target.icons.flatMap(icon => icon.symbolId ? [icon.symbolId] : [])))
    .toEqual(new Set(Object.keys(target.symbols)))
})

it('keeps the shared sprite untouched during mounting, replacement and disposal', async () => {
  const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  sprite.setAttribute('data-dsh-icon-sprite', '')
  for (const [id, markup] of Object.entries(target.symbols)) {
    const root = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement
    const symbol = document.createElementNS('http://www.w3.org/2000/svg', 'symbol')
    symbol.id = id
    symbol.innerHTML = root.innerHTML
    sprite.append(symbol)
  }
  document.body.append(sprite)
  const original = sprite.outerHTML
  dispose = installOrcaIcons(document.body)
  expect(sprite.outerHTML).toBe(original)
  const replacement = sprite.firstElementChild!.cloneNode(true)
  sprite.firstElementChild!.replaceWith(replacement)
  await nextMutation()
  expect(sprite.outerHTML).toBe(original)
  dispose()
  dispose = undefined
  expect(sprite.outerHTML).toBe(original)
})

it('retains native symbol geometry, handles href changes and yields unknown symbols', async () => {
  document.body.innerHTML = target.icons.find(icon => icon.component === 'IconClockOutlineRegular')!.svg
  const host = document.querySelector('svg')!
  host.setAttribute('width', '28')
  host.setAttribute('height', '28')
  const use = host.querySelector('use')!
  dispose = installOrcaIcons(document.body)
  expect(host.getAttribute('viewBox')).toBeNull()
  expect(host.getAttribute('width')).toBe('28')
  expect(host.getAttribute('height')).toBe('28')
  expect(host.querySelector('[data-orca-link-icon-art] > svg')?.getAttribute('viewBox')).toBe('0 0 16 16')
  for (const [component, name] of [['Clock', 'clock'], ['User', 'user'], ['Users', 'users']]) {
    const id = target.icons.find(icon => icon.component === 'Icon' + component + 'OutlineMedium')!.symbolId!
    use.setAttribute('href', '#' + id)
    host.setAttribute('data-icon', id)
    await nextMutation()
    expect(host.getAttribute('data-orca-link-icon')).toBe(name)
  }
  const plus = target.icons.find(icon => icon.component === 'IconPlusOutlineRegular')!.symbolId!
  use.setAttribute('href', '#' + plus)
  await nextMutation()
  expect(host.hasAttribute('data-orca-link-icon')).toBe(false)
  host.setAttribute('data-icon', plus)
  await nextMutation()
  expect(host.getAttribute('data-orca-link-icon')).toBe('plus')
  host.setAttribute('data-icon', 'dsw-icon-unknown-regular')
  use.setAttribute('href', '#dsw-icon-unknown-regular')
  await nextMutation()
  expect(host.hasAttribute('data-orca-link-icon')).toBe(false)
  expect(host.children).toHaveLength(1)
  expect(host.firstElementChild).toBe(use)
})

it('restores symbol callers when drawing fails after a previous icon was decorated', () => {
  document.body.innerHTML = target.icons.filter(icon => icon.symbolId).slice(0, 2).map(icon => icon.svg).join('')
  const original = document.body.innerHTML
  const append = SVGElement.prototype.append
  let appended = 0
  vi.spyOn(SVGElement.prototype, 'append').mockImplementation(function (this: SVGElement, ...nodes) {
    if (this.hasAttribute('data-icon') && ++appended === 2) throw new Error('Symbol drawing failed')
    append.apply(this, nodes)
  })
  expect(() => installOrcaIcons(document.body)).toThrow('Symbol drawing failed')
  expect(document.body.innerHTML).toBe(original)
})

it.each(target.loaders)('$component loader fixtures pin their native DOM and CSS contracts', ({ sources }) => {
  for (const [path, blob] of Object.entries(sources)) expect(target.sources[path], `Review loader contract: ${path}`).toBe(blob)
})

const fileLoading = target.loaders.find((loader: LoaderFixture) => loader.component === 'FileUpload')!.html
const platformLoading = target.loaders.find((loader: LoaderFixture) => loader.component === 'PlatformAuthorization')!.html
const nextMutation = () => new Promise(resolve => setTimeout(resolve, 0))

it('decorates both HTML loaders while retaining progress, controls and native nodes', () => {
  document.body.innerHTML = fileLoading + platformLoading
  const original = document.body.innerHTML
  const button = document.querySelector('button')!
  const click = vi.fn()
  button.addEventListener('click', click)
  dispose = installOrcaIcons(document.body)
  expect(document.querySelectorAll('[data-orca-link-loader]')).toHaveLength(2)
  expect(document.querySelectorAll('[data-orca-link-loader-art] [data-orca-hourglass]')).toHaveLength(2)
  expect(document.querySelector('.file_progressBar')?.getAttribute('style')).toBe('width: 40%')
  expect(document.querySelector('button')).toBe(button)
  button.click()
  expect(click).toHaveBeenCalledOnce()
  dispose()
  dispose = undefined
  expect(document.body.innerHTML).toBe(original)
})

it('handles HTML loader mount, removal and reactivation without duplicate art', async () => {
  dispose = installOrcaIcons(document.body)
  document.body.insertAdjacentHTML('beforeend', fileLoading + platformLoading)
  await nextMutation()
  const card = document.querySelector('.file_card')!
  const fileSpinner = card.querySelector('.file_spinner')!
  expect(document.querySelectorAll('[data-orca-link-loader-art]')).toHaveLength(2)
  card.remove()
  await nextMutation()
  expect(fileSpinner.innerHTML).toBe('')
  expect(fileSpinner.hasAttribute('data-orca-link-loader')).toBe(false)
  document.body.append(card)
  await nextMutation()
  expect(document.querySelectorAll('[data-orca-link-loader-art]')).toHaveLength(2)
  dispose()
  dispose = installOrcaIcons(document.body)
  expect(document.querySelectorAll('[data-orca-link-loader-art]')).toHaveLength(2)
})

it('leaves unrelated spinners and another activation’s art intact', () => {
  const glyph = target.icons.find((icon: IconFixture) => icon.component === 'Calendar')!
  document.body.innerHTML = fileLoading + glyph.svg + '<button><span class="unrelated_spinner"></span></button>'
  dispose = installOrcaIcons(document.body)
  const hourglass = document.querySelector('[data-orca-link-loader-art]')!
  const calendar = document.querySelector('svg[data-orca-link-icon="calendar"]')!
  const calendarArt = calendar.querySelector('[data-orca-link-icon-art]')!
  const otherDispose = installOrcaIcons(document.body)
  otherDispose()
  expect(document.querySelector('[data-orca-link-loader-art]')).toBe(hourglass)
  expect(calendar.querySelector('[data-orca-link-icon-art]')).toBe(calendarArt)
  expect(document.querySelector('.unrelated_spinner')?.innerHTML).toBe('')
})

it('restores native HTML loaders if installation fails while creating their art', () => {
  document.body.innerHTML = fileLoading + platformLoading
  const original = document.body.innerHTML
  vi.spyOn(SVGElement.prototype, 'append').mockImplementationOnce(() => { throw new Error('Drawing failed') })
  expect(() => installOrcaIcons(document.body)).toThrow('Drawing failed')
  expect(document.body.innerHTML).toBe(original)
})

it('updates password visibility art on a retained native SVG', async () => {
  const on = target.icons.find((icon: IconFixture) => icon.component === 'ApiKeyEyeOn')!
  const off = target.icons.find((icon: IconFixture) => icon.component === 'ApiKeyEyeOff')!
  document.body.innerHTML = `<button aria-label="Show key">${on.svg}</button>`
  dispose = installOrcaIcons(document.body)
  const svg = document.querySelector('svg')!
  const path = svg.querySelector(':scope > path')!
  const holder = document.createElement('div')
  holder.innerHTML = off.svg
  path.setAttribute('d', holder.querySelector('path')!.getAttribute('d')!)
  await nextMutation()
  expect(svg.getAttribute('data-orca-link-icon')).toBe('eye-off')
  holder.innerHTML = on.svg
  path.setAttribute('d', holder.querySelector('path')!.getAttribute('d')!)
  await nextMutation()
  expect(svg.getAttribute('data-orca-link-icon')).toBe('eye')
  expect(document.querySelector('button')?.getAttribute('aria-label')).toBe('Show key')
})

const stateDotLoading = target.loaders.find((loader: LoaderFixture) => loader.component === 'StateDotOngoing')!.html

it('replaces the StateDot loader spans and retires the art when the host swaps in a solid dot', async () => {
  document.body.innerHTML = `<div role="status">${stateDotLoading}</div>`
  const host = document.querySelector<HTMLElement>('span[data-state]')!
  const original = host.outerHTML
  const spans = Array.from(host.children)
  dispose = installOrcaIcons(document.body)
  expect(host.hasAttribute('data-orca-link-loader')).toBe(true)
  expect(host.querySelector(':scope > [data-orca-link-loader-art]')?.getAttribute('data-orca-link-icon')).toBe('loading')
  spans.forEach((span, index) => { expect(host.children[index]).toBe(span) })
  // StateDot renders solid states from another component, so React swaps the node.
  host.replaceWith(Object.assign(document.createElement('span'), { className: 'state_dot' }))
  await nextMutation()
  expect(host.hasAttribute('data-orca-link-loader')).toBe(false)
  expect(host.outerHTML).toBe(original)
})

it('distinguishes explicit task execution from response, approval and plugin waits', () => {
  const glyph = stateDotLoading
  document.body.innerHTML = `
    <div data-testid="todo-panel"><li data-status="in_progress"><span class="todo_glyph">${glyph}</span></li></div>
    <div data-tool="bash">${glyph}</div><div data-terminal>${glyph}</div>
    <span data-activity-status-slot><span data-slot="conversation.session.panel.activity.item.status">${glyph}</span></span>
    <div role="status">${glyph}</div><div data-approval-key="request-1" aria-busy="false">${glyph}</div>
    <div data-tool="ask_user_question">${glyph}</div>
    <li data-state="running"><span class="plugins_updateStepDot">${glyph}</span></li>`
  const original = document.body.innerHTML
  dispose = installOrcaIcons(document.body)
  const states = Array.from(document.querySelectorAll('span[data-state] > [data-orca-link-loader-art]'))
  expect(states.map(svg => svg.getAttribute('data-orca-link-icon'))).toEqual([
    'task-loading', 'task-loading', 'task-loading', 'task-loading', 'loading', 'loading', 'loading', 'loading',
  ])
  expect(document.querySelectorAll('[data-orca-task-fill]')).toHaveLength(4)
  expect(document.querySelectorAll('[data-orca-hourglass]')).toHaveLength(4)
  dispose()
  dispose = undefined
  expect(document.body.innerHTML).toBe(original)
})

it('reclassifies a retained loader moved between task and waiting owners and restores it', async () => {
  document.body.innerHTML = `<div data-tool="read">${stateDotLoading}</div><div role="status"></div>`
  const host = document.querySelector<HTMLElement>('span[data-state]')!
  const original = host.outerHTML
  const art = () => host.querySelectorAll(':scope > [data-orca-link-loader-art]')
  dispose = installOrcaIcons(document.body)
  expect(art()[0]?.getAttribute('data-orca-link-icon')).toBe('task-loading')
  document.querySelector('[role="status"]')!.append(host)
  await nextMutation()
  expect(art()).toHaveLength(1)
  expect(art()[0]?.getAttribute('data-orca-link-icon')).toBe('loading')
  expect(host.querySelector('[data-orca-task-fill]')).toBeNull()
  document.querySelector('[data-tool]')!.append(host)
  await nextMutation()
  expect(art()).toHaveLength(1)
  expect(art()[0]?.getAttribute('data-orca-link-icon')).toBe('task-loading')
  dispose()
  dispose = undefined
  expect(host.outerHTML).toBe(original)
})
