// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { installOrcaLinkStatus, type LinkStatus } from '../src/client/link-status.ts'
import {
  installOrcaStatusCharacter,
  isLinkStatus,
  statusFrame,
  statusFrameDuration,
  statusFrameInterval,
} from '../src/client/status-character.ts'

const classes = {
  character: 'character',
  characterBubble: 'bubble',
  characterFrame: 'frame',
  characterSprite: 'sprite',
}

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
  document.body.removeAttribute('data-orca-link-status')
})

describe('ORCA LINK status character', () => {
  it('maps every link status to one stable atlas row and valid animation frames', () => {
    const statuses: LinkStatus[] = [
      'standby',
      'syncing',
      'working',
      'approval',
      'input',
      'review',
      'complete',
      'fault',
      'offline',
      'ready',
    ]
    statuses.forEach((status, row) => {
      const frames = Array.from({ length: 24 }, (_, index) => statusFrame(status, index))
      expect(new Set(frames.map(frame => frame.row))).toEqual(new Set([row]))
      expect(frames.every(frame => frame.frame >= 0 && frame.frame <= 7)).toBe(true)
    })
    expect(isLinkStatus('working')).toBe(true)
    expect(isLinkStatus('unknown')).toBe(false)
  })

  it('holds event states on a natural final frame instead of looping', () => {
    expect(statusFrame('approval', 100).frame).toBe(7)
    expect(statusFrame('input', 100).frame).toBe(7)
    expect(statusFrame('complete', 100).frame).toBe(7)
    expect(statusFrame('fault', 100).frame).toBe(5)
    expect(statusFrame('ready', 100).frame).toBe(0)

    expect(statusFrame('working', 7).frame).toBe(3)
    expect(statusFrame('working', 22).frame).toBe(0)
    expect(statusFrame('syncing', 8).frame).toBe(0)
  })

  it('plays event poses once and gives loop actions their own pacing', () => {
    expect(Array.from({ length: 12 }, (_, index) => statusFrame('input', index).frame))
      .toEqual([0, 1, 2, 3, 4, 5, 6, 7, 7, 7, 7, 7])
    expect(Array.from({ length: 12 }, (_, index) => statusFrame('approval', index).frame))
      .toEqual([0, 1, 2, 3, 4, 5, 6, 7, 7, 7, 7, 7])
    expect(statusFrameInterval('working')).toBe(83)
    expect(statusFrameInterval('offline')).toBe(83)
    expect(statusFrameInterval('standby')).toBe(240)
    expect(statusFrameInterval('standby')).toBeGreaterThan(statusFrameInterval('working'))

    // Standby uses per-frame pacing: long open-eye holds, quick blink cells.
    expect(statusFrameDuration('working', 0)).toBe(120)
    expect(statusFrameDuration('standby', 0)).toBe(700)
    expect(statusFrameDuration('standby', 4)).toBe(130)
    expect(statusFrameDuration('standby', 6)).toBe(110)
    expect(statusFrameDuration('standby', 0)).toBeGreaterThan(statusFrameDuration('standby', 6))
  })

  it('keeps the packed desk anchor fixed without translating the sprite between frames', () => {
    vi.useFakeTimers()
    document.body.innerHTML = '<div data-slot="sidebar"><div><div></div></div></div>'
    document.body.dataset.orcaLinkStatus = 'standby'
    const dispose = installOrcaStatusCharacter(document.querySelector<HTMLElement>("[data-slot='sidebar'] > :first-child")!, classes)

    const character = document.querySelector<HTMLElement>('[data-orca-link-character]')!
    const sprite = document.querySelector<HTMLElement>('[data-orca-link-character-sprite]')!
    expect(sprite.style.transform).toBe('')

    vi.advanceTimersByTime(4 * 700)
    expect(character.dataset.orcaLinkFrame).toBe('1')
    expect(sprite.style.transform).toBe('')

    dispose()
  })

  it('mounts in the sidebar stage, follows body status, and retracts cleanly', async () => {
    document.body.innerHTML = '<div data-slot="sidebar"><div><div></div></div></div>'
    document.body.dataset.orcaLinkStatus = 'working'
    const dispose = installOrcaStatusCharacter(document.querySelector<HTMLElement>("[data-slot='sidebar'] > :first-child")!, classes)

    const character = document.querySelector<HTMLElement>('[data-orca-link-character]')!
    const sprite = character.querySelector<HTMLElement>('[data-orca-link-character-sprite]')!
    expect(character.parentElement).toBe(document.querySelector("[data-slot='sidebar'] > :first-child"))
    expect(character.dataset.orcaLinkStatus).toBe('working')
    expect(sprite.style.getPropertyValue('--orca-status-row')).toBe('2')

    document.body.dataset.orcaLinkStatus = 'approval'
    await new Promise(resolve => { setTimeout(resolve, 0) })
    expect(character.dataset.orcaLinkStatus).toBe('approval')
    expect(sprite.style.getPropertyValue('--orca-status-row')).toBe('3')

    dispose()
    expect(document.querySelector('[data-orca-link-character]')).toBeNull()
  })

  it('tracks DSH 0.3.0-rc.1 sending, preparing, stopped, turn-error, workflow-run, and plan-preview signals', async () => {
    document.body.innerHTML = `
      <div data-phase="active">
        <div data-conversation-scroll>
          <div data-chat-flow>
            <div data-chat-flow-kind="assistant-step"><div data-tool="bash" data-state="preparing"></div></div>
          </div>
          <div data-composer-seat><div data-composer-input contenteditable="true" data-phase="plain"></div></div>
        </div>
      </div>
      <aside id="right-pane"><section data-plan-preview="plan-1" hidden></section></aside>
    `
    const dispose = installOrcaLinkStatus(document.body)
    const flush = async (): Promise<void> => { await new Promise(resolve => { setTimeout(resolve, 150) }) }
    const flow = document.querySelector<HTMLElement>('[data-chat-flow]')!
    const input = document.querySelector<HTMLElement>('[data-composer-input]')!
    const preview = document.querySelector<HTMLElement>('[data-plan-preview]')!

    // Tool preparing counts as working.
    expect(document.body.dataset.orcaLinkStatus).toBe('working')

    // Composer sending phase maps to syncing.
    input.dataset.phase = 'sending'
    await flush()
    expect(document.body.dataset.orcaLinkStatus).toBe('syncing')
    input.dataset.phase = 'plain'

    // Running workflow run counts as working.
    flow.innerHTML = '<div data-chat-flow-kind="workflow"><div data-workflow-run data-run-status="running"></div></div>'
    await flush()
    expect(document.body.dataset.orcaLinkStatus).toBe('working')

    // Stopped tool (0.2.x/0.3.0-rc.1 manual abort) maps to fault even with a turn-tail.
    flow.innerHTML = `
      <div data-chat-flow-kind="assistant-step"><div data-tool="bash" data-state="stopped"></div></div>
      <div data-chat-flow-kind="turn-tail"></div>
    `
    await flush()
    expect(document.body.dataset.orcaLinkStatus).toBe('fault')

    // Terminal turn-error flow kind maps to fault even without a nested StateDot.
    flow.innerHTML = `
      <div data-chat-flow-kind="turn-error"></div>
      <div data-chat-flow-kind="turn-tail"></div>
    `
    await flush()
    expect(document.body.dataset.orcaLinkStatus).toBe('fault')

    // Settled turn defaults to complete while the right-pane plan preview is hidden,
    // and enters review as soon as the plan preview becomes visible.
    flow.innerHTML = `
      <div data-chat-flow-kind="assistant-step"></div>
      <div data-chat-flow-kind="turn-tail"></div>
    `
    await flush()
    expect(document.body.dataset.orcaLinkStatus).toBe('complete')

    preview.removeAttribute('hidden')
    await flush()
    expect(document.body.dataset.orcaLinkStatus).toBe('review')

    preview.setAttribute('hidden', '')
    await flush()
    expect(document.body.dataset.orcaLinkStatus).toBe('complete')

    dispose()
  })
})
