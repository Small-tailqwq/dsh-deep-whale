// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { installMaidBootError } from '../src/client/boot-error.ts'

const mark = 'data-maid-boot-error'
const flush = async () => { await Promise.resolve(); await Promise.resolve() }

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

it('decorates only the kernel failure report and follows recovery without changing native diagnostics', async () => {
  document.body.innerHTML = [
    '<div data-dsh-boot><div data-dsh-boot-spinner></div></div>',
    '<div data-chat-flow><div>Failed to load plugins</div></div>',
  ].join('')
  const boot = document.querySelector('[data-dsh-boot]')!
  const dispose = installMaidBootError()
  try {
    expect(document.querySelector('[' + mark + ']')).toBeNull()
    boot.innerHTML = '<div><div>Failed to load plugins?</div><div>plugin-id</div><div>reason</div></div>'
    await flush()
    expect(boot.hasAttribute(mark)).toBe(false)
    const heading = boot.querySelector('div > div > div')!
    heading.firstChild!.nodeValue = 'Failed to load plugins'
    const original = boot.innerHTML
    await flush()
    expect(boot.hasAttribute(mark)).toBe(true)
    expect(boot.innerHTML).toBe(original)
    expect(boot.contains(heading)).toBe(true)
    boot.replaceChildren()
    await flush()
    expect(boot.hasAttribute(mark)).toBe(false)
    boot.innerHTML = original
    await flush()
    expect(boot.hasAttribute(mark)).toBe(true)
    boot.remove()
    await flush()
    expect(boot.hasAttribute(mark)).toBe(false)
  } finally { dispose() }
})

it('rolls back failed observation and releases only the last owned mark', () => {
  document.body.innerHTML = '<div data-dsh-boot data-maid-boot-error="prior"><div>Failed to load plugins</div></div>'
  const boot = document.body.firstElementChild!
  const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect')
  vi.spyOn(MutationObserver.prototype, 'observe').mockImplementationOnce(() => { throw new Error('observe') })
  expect(installMaidBootError).toThrow('observe')
  expect(disconnect).toHaveBeenCalledOnce()
  const first = installMaidBootError()
  const second = installMaidBootError()
  first()
  first()
  expect(boot.getAttribute(mark)).toBe('')
  second()
  expect(boot.getAttribute(mark)).toBe('prior')
  const third = installMaidBootError()
  boot.setAttribute(mark, 'later')
  third()
  expect(boot.getAttribute(mark)).toBe('later')
})
