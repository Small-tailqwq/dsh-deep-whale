// @vitest-environment jsdom
import { act, type ComponentType, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { installOrcaScene } from '../src/client/scene.tsx'

afterEach(() => {
  document.body.replaceChildren()
  delete document.body.dataset.orcaScene
  vi.unstubAllGlobals()
})

it('uses host hero state, keeps the composer mounted, and ignores embedded sessions', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let Layer!: ComponentType<{ hero: boolean, children?: ReactNode }>
  installOrcaScene({
    inject(name, setup) {
      expect(name).toBe('conversation.hero.frame')
      return setup()
    },
    register(options, component) {
      expect(options).toMatchObject({ name: 'conversation.hero.frame', id: 'orca-link-scene' })
      Layer = component as typeof Layer
      return () => {}
    },
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = (hero: boolean) => act(async () => {
    root.render(<>
      <div data-conversation-variant="standalone">
        <Layer hero={hero}><div data-conversation-scroll=""><input /></div></Layer>
      </div>
      <div data-conversation-variant="embedded"><Layer hero={false}>embedded</Layer></div>
    </>)
  })
  await render(true)
  const input = container.querySelector('input')!
  input.value = 'draft'
  expect(document.body.dataset.orcaScene).toBe('hero')
  expect(container.querySelectorAll('[data-skin-chrome="standby"]:not([hidden])')).toHaveLength(1)
  await render(false)
  expect(document.body.dataset.orcaScene).toBe('active')
  expect(container.querySelector('[data-skin-chrome="standby"]:not([hidden])')).toBeNull()
  expect(container.querySelector('input')).toBe(input)
  expect(input.value).toBe('draft')
  await render(true)
  expect(document.body.dataset.orcaScene).toBe('hero')
  await act(async () => root.unmount())
  expect(document.body.dataset.orcaScene).toBeUndefined()
})
