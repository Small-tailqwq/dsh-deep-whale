import { HEADLINE_TYPEWRITER_ATTRIBUTE, observeOrcaFeature, orcaFeatureEnabled } from './customization.ts'
import { hasMutationOutsideTranscript } from './mutation-filter.ts'

const TYPE_DELAY_MS = 105
const DELETE_DELAY_MS = 55
const OPEN_DELAY_MS = 320
const SEGMENT_GAP_MS = 420
const GROUP_GAP_MS = 640
const GROUP_HOLD_MS = 20_000

const HEADLINE_GROUPS = [
  ['如切如磋，如琢如磨'],
  ['不诱于誉，不恐于诽', '率道而行，端然正己'],
] as const

type Timer = ReturnType<typeof setTimeout>

function splitGraphemes(value: string): string[] {
  if (typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    return Array.from(segmenter.segment(value), ({ segment }) => segment)
  }
  return Array.from(value)
}

function shuffledGroupOrder(previousGroup: number, groupCount: number): number[] {
  const order = Array.from({ length: groupCount }, (_, index) => index)
  for (let index = order.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1))
    ;[order[index], order[target]] = [order[target], order[index]]
  }
  if (order.length > 1 && order[0] === previousGroup) {
    ;[order[0], order[1]] = [order[1], order[0]]
  }
  return order
}

/** Shared playback for the slot component and pre-slot clients. */
export function playHeadline(doc: Document, originalText: string, write: (text: string) => void): () => void {
  const reducedMotion = doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const headlineGroups = originalText === '' ? HEADLINE_GROUPS : [[originalText], ...HEADLINE_GROUPS]
  let renderedText = ''
  let groupOrder: number[] = []
  let previousGroup = -1
  let timer: Timer | undefined

  const schedule = (callback: () => void, delay: number): void => {
    timer = setTimeout(callback, delay)
  }

  const render = (value: string): void => {
    renderedText = value
    write(value)
  }

  const typeText = (value: string, complete: () => void): void => {
    if (reducedMotion) {
      render(value)
      complete()
      return
    }
    const graphemes = splitGraphemes(value)
    let length = 0
    const typeNext = (): void => {
      length += 1
      render(graphemes.slice(0, length).join(''))
      if (length < graphemes.length) schedule(typeNext, TYPE_DELAY_MS)
      else complete()
    }
    typeNext()
  }

  const deleteText = (complete: () => void): void => {
    if (reducedMotion) {
      render('')
      complete()
      return
    }
    const graphemes = splitGraphemes(renderedText)
    let length = graphemes.length
    const deleteNext = (): void => {
      length -= 1
      render(graphemes.slice(0, length).join(''))
      if (length > 0) schedule(deleteNext, DELETE_DELAY_MS)
      else complete()
    }
    schedule(deleteNext, DELETE_DELAY_MS)
  }

  const takeNextGroup = (): number => {
    if (groupOrder.length === 0) groupOrder = shuffledGroupOrder(previousGroup, headlineGroups.length)
    return groupOrder.shift() ?? 0
  }

  const playNextGroup = (): void => {
    const groupIndex = takeNextGroup()
    const group = headlineGroups[groupIndex]
    const segmentHold = GROUP_HOLD_MS / group.length

    const playSegment = (segmentIndex: number): void => {
      typeText(group[segmentIndex], () => {
        schedule(() => {
          deleteText(() => {
            if (segmentIndex + 1 < group.length) {
              schedule(() => playSegment(segmentIndex + 1), SEGMENT_GAP_MS)
              return
            }
            previousGroup = groupIndex
            schedule(playNextGroup, GROUP_GAP_MS)
          })
        }, segmentHold)
      })
    }

    playSegment(0)
  }

  render('')
  schedule(playNextGroup, OPEN_DELAY_MS)
  return () => clearTimeout(timer)
}

/** Older hosts render a plain title without a headline slot. */
export function installOrcaHeadlineTypewriter(body: HTMLElement): () => void {
  let headline: HTMLElement | null = null
  let originalText = ''
  let renderedText = ''
  let cancel: (() => void) | undefined

  const stop = (): void => {
    cancel?.()
    if (headline) {
      headline.removeAttribute('data-orca-headline-typewriter')
      if (headline.isConnected && headline.textContent === renderedText) headline.textContent = originalText
    }
    headline = null
  }

  const sync = (): void => {
    const found = orcaFeatureEnabled(body.ownerDocument, HEADLINE_TYPEWRITER_ATTRIBUTE)
      ? body.querySelector<HTMLElement>("[data-phase='hero'] [class*='titleGroup'] > span:not([class*='previewBadge'], [data-slot])")
      : null
    if (found === headline && (!found || found.textContent === renderedText)) return
    stop()
    if (!found || found.childElementCount) return
    headline = found
    originalText = found.textContent ?? ''
    found.dataset.orcaHeadlineTypewriter = ''
    cancel = playHeadline(body.ownerDocument, originalText, text => {
      renderedText = text
      found.textContent = text
    })
  }

  const observer = new MutationObserver((records) => {
    if (hasMutationOutsideTranscript(records)) sync()
  })
  observer.observe(body, { attributes: true, childList: true, characterData: true, subtree: true })
  const disposeSwitch = observeOrcaFeature(body.ownerDocument, [HEADLINE_TYPEWRITER_ATTRIBUTE], sync)
  sync()

  return () => {
    observer.disconnect()
    disposeSwitch()
    stop()
  }
}
