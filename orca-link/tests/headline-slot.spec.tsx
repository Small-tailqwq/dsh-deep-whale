// @vitest-environment jsdom
import { act, type ComponentType, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { installHeadlineSlot, type HeadlineSlots } from '../src/client/headline-slot.tsx'
import { HEADLINE_TYPEWRITER_ATTRIBUTE } from '../src/client/customization.ts'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.documentElement.removeAttribute(HEADLINE_TYPEWRITER_ATTRIBUTE)
  document.body.replaceChildren()
})

it('wraps the localized title and account greeting without writing into either host node', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers()
  vi.spyOn(Math, 'random').mockReturnValue(0.9)
  const remove = vi.fn()
  let Layer!: ComponentType<{ children?: ReactNode }>
  const dispose = installHeadlineSlot(document.body, {
    inject(name, setup) {
      expect(name).toBe('conversation.hero.headline')
      return setup()
    },
    register(options, component) {
      expect(options.name).toBe('conversation.hero.headline')
      expect(options.order).toBeLessThan(0)
      Layer = component
      return remove
    },
  })
  const container = document.createElement('span')
  document.body.append(container)
  const root = createRoot(container)
  const render = (value: string) => act(async () => {
    root.render(<Layer><span data-slot-children="conversation.hero.headline"><span>{value}</span></span></Layer>)
  })
  const output = () => container.querySelector('[data-orca-headline-typewriter]')?.textContent
  await render('探索未至之境')
  const original = container.querySelector('[data-slot-children]')!
  expect(original.textContent).toBe('探索未至之境')
  expect(output()).toBe('')
  await act(async () => { await vi.advanceTimersByTimeAsync(1500) })
  expect(output()).toBe('探索未至之境')
  await render('晚上好')
  expect(original.isConnected).toBe(true)
  expect(output()).toBe('')
  await act(async () => { await vi.advanceTimersByTimeAsync(1500) })
  expect(output()).toBe('晚上好')
  await act(async () => { document.documentElement.setAttribute(HEADLINE_TYPEWRITER_ATTRIBUTE, 'off') })
  expect(output()).toBeUndefined()
  expect(container.textContent).toBe('晚上好')
  expect(original.isConnected).toBe(true)
  expect(original.closest('[hidden]')).toBeNull()
  await act(async () => { document.documentElement.setAttribute(HEADLINE_TYPEWRITER_ATTRIBUTE, 'on') })
  expect(output()).toBe('')
  expect(original.closest('[hidden]')).not.toBeNull()
  await act(async () => { root.unmount() })
  dispose()
  expect(remove).toHaveBeenCalledOnce()
  expect(vi.getTimerCount()).toBe(0)
})

it('retires the legacy observer when the slot is declared late', () => {
  vi.useFakeTimers()
  document.body.innerHTML = '<div data-phase="hero"><span class="titleGroup"><span>Original</span></span></div>'
  let declare!: Parameters<HeadlineSlots['inject']>[1]
  const dispose = installHeadlineSlot(document.body, {
    inject(_, setup) { declare = setup; return () => {} },
    register: () => () => {},
  })
  expect(document.body.textContent).toBe('')
  declare()
  expect(document.body.textContent).toBe('Original')
  expect(vi.getTimerCount()).toBe(0)
  dispose()
})

it('types, erases and rotates the linked pair through a full slot cycle', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers()
  vi.spyOn(Math, 'random').mockReturnValue(0.9)
  let Layer!: ComponentType<{ children?: ReactNode }>
  const dispose = installHeadlineSlot(document.body, {
    inject: (_, setup) => setup(),
    register: (_, component) => { Layer = component; return () => {} },
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = () => act(async () => {
    root.render(<Layer><span data-slot-children="conversation.hero.headline"><span>探索未至之境</span></span></Layer>)
  })
  const sample = async (ms: number) => {
    await act(async () => { await vi.advanceTimersByTimeAsync(ms) })
    return container.querySelector('[data-orca-headline-typewriter]')?.textContent
  }
  try {
    await render()
    expect(await sample(340)).toBe('探')
    expect(await sample(900)).toBe('探索未至之境')
    await render()
    window.dispatchEvent(new Event('focus'))
    expect(await sample(20_000)).toBe('')
    expect(await sample(1800)).toBe('如切如磋，如琢如磨')
    expect(await sample(22_000)).toBe('不诱于誉，不恐于诽')
    expect(await sample(11_600)).toBe('率道而行，端然正己')
    expect(await sample(12_000)).toBe('探索未至之境')
  } finally {
    await act(async () => { root.unmount() })
    dispose()
  }
  expect(vi.getTimerCount()).toBe(0)
})
