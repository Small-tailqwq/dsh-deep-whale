// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installMaidComposerCapsule } from '../src/client/composer-capsule.ts'

const MODE = 'data-maid-composer-mode'
const CAPSULE = 'data-maid-composer-capsule'

const EMBEDDED = 'data-maid-composer-embedded'

function todoPanel() {
  const panel = document.createElement('section')
  panel.dataset.testid = 'todo-panel'
  panel.innerHTML = '<div><button type="button" aria-expanded="false">展开 TODO</button></div>'
  return { panel, toggle: panel.querySelector('button')! }
}

interface Fixture {
  root: HTMLElement
  scrollport: HTMLElement
  seat: HTMLElement
  card: HTMLElement
  input: HTMLElement
  dispose: () => void
}

function mount(mode: string = 'capsule'): Fixture {
  const root = document.createElement('div')
  root.dataset.phase = 'active'
  const scrollport = document.createElement('div')
  scrollport.dataset.conversationScroll = ''
  const phaseBody = document.createElement('div')
  const flow = document.createElement('div')
  flow.dataset.chatFlow = ''
  const seat = document.createElement('div')
  seat.dataset.composerSeat = ''
  const card = document.createElement('div')
  card.dataset.composerCard = ''
  const input = document.createElement('div')
  input.dataset.composerInput = ''
  input.setAttribute('contenteditable', 'true')
  card.append(input)
  seat.append(card)
  scrollport.append(flow, seat)
  phaseBody.append(scrollport)
  root.append(phaseBody)
  document.body.append(root)
  document.documentElement.setAttribute(MODE, mode)
  return { root, scrollport, seat, card, input, dispose: installMaidComposerCapsule(document.body) }
}

function nextMicrotask(): Promise<void> {
  return new Promise(resolve => { setTimeout(resolve, 0) })
}

beforeEach(() => {
  document.body.innerHTML = ''
  document.documentElement.removeAttribute(MODE)
})

afterEach(() => {
  document.documentElement.removeAttribute(MODE)
  document.documentElement.removeAttribute(EMBEDDED)
  vi.useRealTimers()
})

describe('maid composer empty-state capsule', () => {
  it('collapses an empty unfocused composer into the capsule', () => {
    const { seat, dispose } = mount()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    dispose()
  })

  it('keeps the capsule away while typing and does not re-collapse after clearing', () => {
    const { seat, input, dispose } = mount()
    input.textContent = 'hello'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    input.textContent = ''
    input.dispatchEvent(new Event('input', { bubbles: true }))
    // Typing owns the composer: clearing the draft must not fold it behind
    // the user's cursor.
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    dispose()
  })

  it('expands on focus and stays expanded after a plain blur', async () => {
    const { seat, input, dispose } = mount()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    input.focus()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    input.blur()
    await nextMicrotask()
    // Interacting with the composer owns it; a plain blur (no click on
    // transcript/todo content) must not fold it.
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    dispose()
  })

  it('does not collapse when clicking the card chrome outside the text', async () => {
    const { seat, card, input, dispose } = mount()
    input.focus()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    // Clicking a chrome control (or blank card area) blurs the editor; the
    // pointerdown re-arms the interaction so the capsule must not fold.
    card.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    input.blur()
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    dispose()
  })

  it('re-arms the automatic collapse only after clicking outside the composer', async () => {
    const { root, seat, card, input, dispose } = mount()
    input.focus()
    card.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    input.blur()
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    // Clicking transcript/todo content (an open popover excepted) re-arms.
    const { panel, toggle } = todoPanel()
    root.append(panel)
    toggle.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    dispose()
  })

  it('does not re-arm when clicking inside an open popover', async () => {
    const { root, seat, input, dispose } = mount()
    input.focus()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    const menu = document.createElement('div')
    menu.setAttribute('role', 'menu')
    root.append(menu)
    menu.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    dispose()
  })

  it('keeps the capsule away while a popover menu is open', async () => {
    const { seat, card, dispose } = mount()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    const trigger = document.createElement('button')
    trigger.setAttribute('aria-expanded', 'true')
    card.append(trigger)
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    trigger.remove()
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    dispose()
  })

  it('expands when the collapsed capsule is clicked and ends its one-shot marker', async () => {
    vi.useFakeTimers()
    const { seat, card, input, dispose } = mount()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(document.activeElement).toBe(input)
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    // The fold -> expand flip plays a single compositor-only keyframe.
    expect(seat.hasAttribute('data-maid-composer-expanding')).toBe(true)
    await vi.advanceTimersByTimeAsync(400)
    expect(seat.hasAttribute('data-maid-composer-expanding')).toBe(false)
    dispose()
  })

  it('does not expand when clicking queue content bound inside the seat', () => {
    const { seat, card, input, dispose } = mount()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    // Todo/goal/queue panels are rendered near or even inside the seat; only
    // the pill card itself may steal focus.
    const queue = document.createElement('div')
    queue.dataset.queueDock = ''
    queue.innerHTML = '<div><button type="button" aria-expanded="false" aria-controls="queue">展开队列消息</button><ul id="queue" hidden></ul></div>'
    seat.append(queue)
    queue.querySelector('button')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(document.activeElement).not.toBe(input)
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    // clicking the pill card still expands
    card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(document.activeElement).toBe(input)
    dispose()
  })

  it('does not expand when clicking todo content outside the seat', () => {
    const { root, scrollport, seat, input, dispose } = mount()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    const { panel, toggle: todo } = todoPanel()
    scrollport.insertBefore(panel, seat)
    todo.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(document.activeElement).not.toBe(input)
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    root.append(panel)
    todo.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(document.activeElement).not.toBe(input)
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    dispose()
  })

  it('does not run outside capsule mode', () => {
    const persistent = mount('persistent')
    expect(persistent.seat.hasAttribute(CAPSULE)).toBe(false)
    persistent.dispose()
    const scroll = mount('scroll')
    expect(scroll.seat.hasAttribute(CAPSULE)).toBe(false)
    scroll.dispose()
  })

  it('clears the capsule immediately when the mode flips away', async () => {
    const { seat, dispose } = mount()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    document.documentElement.setAttribute(MODE, 'persistent')
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    dispose()
  })

  it('ignores seats outside an active conversation with a chat flow', async () => {
    const { root, scrollport, seat, dispose } = mount()
    root.dataset.phase = 'hero'
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    root.dataset.phase = 'active'
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    scrollport.querySelector('[data-chat-flow]')!.remove()
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    dispose()
  })

  it('drives embedded conversations only while the embedded setting is on', async () => {
    // The sidebar chat and Forge review render ConversationContent alone: no
    // data-phase root, only the content instance's own data-content-phase.
    const fixture = mount()
    const content = document.createElement('div')
    content.dataset.conversationContent = ''
    content.dataset.contentPhase = 'active'
    const scrollport = document.createElement('div')
    scrollport.dataset.conversationScroll = ''
    const flow = document.createElement('div')
    flow.dataset.chatFlow = ''
    const seat = document.createElement('div')
    seat.dataset.composerSeat = ''
    seat.innerHTML = '<div data-composer-card><div data-composer-input contenteditable="true"></div></div>'
    scrollport.append(flow, seat)
    content.append(scrollport)
    document.body.append(content)
    await nextMicrotask()
    expect(fixture.seat.hasAttribute(CAPSULE)).toBe(true)
    expect(seat.hasAttribute(CAPSULE)).toBe(false)

    document.documentElement.setAttribute(EMBEDDED, 'on')
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)

    content.dataset.contentPhase = 'hero'
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)

    content.dataset.contentPhase = 'active'
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    document.documentElement.setAttribute(EMBEDDED, 'off')
    await nextMicrotask()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
    expect(fixture.seat.hasAttribute(CAPSULE)).toBe(true)
    fixture.dispose()
  })

  it('dispose removes every owned capsule state', () => {
    const { seat, dispose } = mount()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)
    dispose()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
  })

  it('older disposal cannot clear capsule state owned by a repeated activation', () => {
    const { seat, dispose: disposeOlder } = mount()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)

    const disposeNewer = installMaidComposerCapsule(document.body)
    disposeOlder()
    expect(seat.hasAttribute(CAPSULE)).toBe(true)

    disposeNewer()
    expect(seat.hasAttribute(CAPSULE)).toBe(false)
  })
})
