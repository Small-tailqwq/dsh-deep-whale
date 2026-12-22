/**
 * Runtime CSS Modules selector compiler for DSH skin packages.
 *
 * The skin stylesheet targets host CSS Modules using attribute substring
 * selectors (`[class*='sidebarCol']`, `[class$='_cardIcon']`) because the
 * host hashes class names per build. In Blink, those selectors bypass the
 * O(1) `class_rules_` hash bucket and fall back to linear scanning over
 * `attr_rules_["class"]` for every element on every style recalculation.
 *
 * At runtime this compiler extracts actual hashed class names from the
 * host's loaded stylesheets (cached per `CSSStyleSheet` with `WeakMap`),
 * compiles the skin's `<style>` elements in place to exact `.HASH_local`
 * selectors, watches `document.head` for newly injected styles or links,
 * and restores the original stylesheet text on dispose.
 */
import type { Context } from '@deepseek-ai/cordis'

const DEFAULT_SKIN_OWNER = 'maid-atelier'
const PRESET_PLUGIN_ICONS_MARKER = '[data-skin-manager-preset-icons]'
const MAX_RIGHTMOST_EXPANSION = 4
const MAX_EXPANSION_PREFIX_LENGTH = 80
const HIGH_FANOUT_THRESHOLD = 12
const DEFAULT_SPECIFICITY_PAD = '[data-maid-specificity-pad]'
const TERMINAL_SELECTOR = '.xterm'
const GROUP_ATRULES = new Set(['media', 'supports', 'layer', 'container', 'document', 'scope', 'starting-style'])

export interface SheetClassCacheEntry {
  ruleCount: number
  classes: Set<string>
}

export interface ClassAttrMatcher {
  raw: string
  op: '*=' | '$=' | '^=' | '~=' | '='
  value: string
  caseInsensitive: boolean
}

interface ParsedRuleNode {
  kind: 'rule'
  selectors: string[]
  body: string
  children?: ParsedNode[]
  isDynamic: boolean
  matchers: ClassAttrMatcher[]
  raw: string
}

interface ParsedAtRuleNode {
  kind: 'atrule'
  prelude: string
  children: ParsedNode[]
  isDynamic: boolean
  matchers: ClassAttrMatcher[]
  raw: string
}

interface ParsedRawNode {
  kind: 'raw'
  raw: string
  isDynamic: false
}

type ParsedNode = ParsedRuleNode | ParsedAtRuleNode | ParsedRawNode

export interface CompiledSheetTemplate {
  nodes: ParsedNode[]
  matchers: ClassAttrMatcher[]
  hasDynamic: boolean
}

/** Pure JS CSS.escape fallback matching the CSSOM serialization spec. */
export function escapeCssIdent(value: string): string {
  if (typeof globalThis.CSS?.escape === 'function') {
    return globalThis.CSS.escape(value)
  }
  const length = value.length
  let result = ''
  for (let index = 0; index < length; index++) {
    const codeUnit = value.charCodeAt(index)
    if (codeUnit === 0x0000) {
      result += '\uFFFD'
      continue
    }
    if (
      (codeUnit >= 0x0001 && codeUnit <= 0x001F) || codeUnit === 0x007F
      || (index === 0 && codeUnit >= 0x0030 && codeUnit <= 0x0039)
      || (index === 1 && codeUnit >= 0x0030 && codeUnit <= 0x0039 && value.charCodeAt(0) === 0x002D)
    ) {
      result += `\\${codeUnit.toString(16)} `
      continue
    }
    if (index === 0 && length === 1 && codeUnit === 0x002D) {
      result += `\\${value.charAt(index)}`
      continue
    }
    if (
      codeUnit >= 0x0080
      || codeUnit === 0x002D
      || codeUnit === 0x005F
      || (codeUnit >= 0x0030 && codeUnit <= 0x0039)
      || (codeUnit >= 0x0041 && codeUnit <= 0x005A)
      || (codeUnit >= 0x0061 && codeUnit <= 0x007A)
    ) {
      result += value.charAt(index)
      continue
    }
    result += `\\${value.charAt(index)}`
  }
  return result
}

function unescapeCssIdent(raw: string): string {
  let out = ''
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]!
    if (ch !== '\\') {
      out += ch
      continue
    }
    i++
    if (i >= raw.length) {
      out += '\uFFFD'
      break
    }
    const next = raw[i]!
    if (/[0-9a-fA-F]/.test(next)) {
      let hex = next
      let count = 1
      while (count < 6 && i + 1 < raw.length && /[0-9a-fA-F]/.test(raw[i + 1]!)) {
        i++
        hex += raw[i]!
        count++
      }
      // Consume one optional trailing whitespace char after hex escape.
      if (i + 1 < raw.length && /[\s]/.test(raw[i + 1]!)) {
        if (raw[i + 1] === '\r' && raw[i + 2] === '\n') i += 2
        else i++
      }
      const codePoint = Number.parseInt(hex, 16)
      out += codePoint === 0 || codePoint > 0x10FFFF || (codePoint >= 0xD800 && codePoint <= 0xDFFF)
        ? '\uFFFD'
        : String.fromCodePoint(codePoint)
    } else {
      out += next
    }
  }
  return out
}

function isIdentChar(code: number): boolean {
  return code >= 0x80
    || code === 0x2D // -
    || code === 0x5F // _
    || code === 0x5C // \
    || (code >= 0x30 && code <= 0x39)
    || (code >= 0x41 && code <= 0x5A)
    || (code >= 0x61 && code <= 0x7A)
}

/**
 * Extract all class names from a CSS selector string, decoding CSS escapes
 * (e.g. `.\33 xK9a_sidebarCol` -> `3xK9a_sidebarCol`) and ignoring dots inside
 * quoted strings or `[...]` attribute selectors.
 */
export function extractClassesFromSelector(selector: string, out: Set<string>): void {
  const len = selector.length
  let i = 0
  while (i < len) {
    const ch = selector[i]!
    if (ch === '"' || ch === "'") {
      const quote = ch
      i++
      while (i < len) {
        if (selector[i] === '\\') { i += 2; continue }
        if (selector[i] === quote) { i++; break }
        i++
      }
      continue
    }
    if (ch === '[') {
      i++
      while (i < len) {
        const ac = selector[i]!
        if (ac === '\\') { i += 2; continue }
        if (ac === '"' || ac === "'") {
          const q = ac
          i++
          while (i < len) {
            if (selector[i] === '\\') { i += 2; continue }
            if (selector[i] === q) { i++; break }
            i++
          }
          continue
        }
        if (ac === ']') { i++; break }
        i++
      }
      continue
    }
    if (ch === '\\') { i += 2; continue }
    if (ch === '.') {
      i++
      let raw = ''
      while (i < len) {
        const c = selector[i]!
        if (c === '\\') {
          raw += c
          if (i + 1 < len) {
            raw += selector[i + 1]!
            i += 2
            // Keep hex escape digits together
            if (/[0-9a-fA-F]/.test(raw[raw.length - 1]!)) {
              let count = 1
              while (count < 6 && i < len && /[0-9a-fA-F]/.test(selector[i]!)) {
                raw += selector[i]!
                i++
                count++
              }
              if (i < len && /\s/.test(selector[i]!)) {
                if (selector[i] === '\r' && selector[i + 1] === '\n') { raw += '\r\n'; i += 2 }
                else { raw += selector[i]!; i++ }
              }
            }
          } else {
            i++
          }
          continue
        }
        if (!isIdentChar(selector.charCodeAt(i))) break
        raw += c
        i++
      }
      if (raw.length > 0) out.add(unescapeCssIdent(raw))
      continue
    }
    i++
  }
}

function collectClassesFromRuleList(rules: CSSRuleList, out: Set<string>): void {
  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i]!
    // CSSStyleRule = 1
    if (rule.type === 1) {
      const sel = (rule as CSSStyleRule).selectorText
      if (sel) extractClassesFromSelector(sel, out)
      // CSS nesting support
      const nested = (rule as unknown as { cssRules?: CSSRuleList }).cssRules
      if (nested && nested.length > 0) collectClassesFromRuleList(nested, out)
      continue
    }
    // Grouping rules (@media, @supports, @layer, @container, etc.)
    const nested = (rule as unknown as { cssRules?: CSSRuleList }).cssRules
    if (nested && nested.length > 0) collectClassesFromRuleList(nested, out)
  }
}

export function collectStyleSheetClasses(
  doc: Document,
  cache: WeakMap<CSSStyleSheet, SheetClassCacheEntry>,
  isIgnored: (sheet: CSSStyleSheet) => boolean,
): { classes: Set<string>; hasCrossOriginError: boolean } {
  const classes = new Set<string>()
  let hasCrossOriginError = false
  const sheets = doc.styleSheets
  for (let i = 0; i < sheets.length; i++) {
    const sheet = sheets[i]!
    if (sheet.disabled || isIgnored(sheet)) continue
    let rules: CSSRuleList
    try {
      rules = sheet.cssRules
    } catch {
      hasCrossOriginError = true
      continue
    }
    const cached = cache.get(sheet)
    if (cached && cached.ruleCount === rules.length) {
      for (const cls of cached.classes) classes.add(cls)
      continue
    }
    const sheetClasses = new Set<string>()
    collectClassesFromRuleList(rules, sheetClasses)
    cache.set(sheet, { ruleCount: rules.length, classes: sheetClasses })
    for (const cls of sheetClasses) classes.add(cls)
  }
  return { classes, hasCrossOriginError }
}

function collectDomClasses(doc: Document, out: Set<string>, skinOwner = DEFAULT_SKIN_OWNER): void {
  const nodes = doc.querySelectorAll('[class]')
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i]!
    if (el.getAttribute('data-skin-owner') === skinOwner || el.hasAttribute('data-skin-chrome')) continue
    const list = el.classList
    if (list && list.length > 0) {
      for (let j = 0; j < list.length; j++) {
        const token = list[j]!
        if (token) out.add(token)
      }
    }
  }
}

const CLASS_ATTR_RE = /^class\s*(\*=|\$=|\^=|~=|=)\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|((?:\\.|[^\s\]"'=])+))(?:\s+([iIsS]))?\s*$/

export function parseClassAttrMatcher(bracketText: string): ClassAttrMatcher | null {
  if (bracketText.length < 7 || bracketText[0] !== '[' || bracketText[bracketText.length - 1] !== ']') {
    return null
  }
  const inner = bracketText.slice(1, -1).trim()
  const match = CLASS_ATTR_RE.exec(inner)
  if (!match) return null
  const op = match[1] as ClassAttrMatcher['op']
  const rawVal = match[2] ?? match[3] ?? match[4] ?? ''
  const value = unescapeCssIdent(rawVal)
  if (value.length === 0) return null
  const flag = match[5]
  return {
    raw: bracketText,
    op,
    value,
    caseInsensitive: flag === 'i' || flag === 'I',
  }
}

export function matchClass(cls: string, matcher: ClassAttrMatcher): boolean {
  const candidate = matcher.caseInsensitive ? cls.toLowerCase() : cls
  const rawVal = matcher.caseInsensitive ? matcher.value.toLowerCase() : matcher.value
  switch (matcher.op) {
    case '*=':
      if (rawVal.endsWith(' ') && !rawVal.startsWith(' ')) {
        return candidate.endsWith(rawVal.trimEnd())
      }
      if (rawVal.startsWith(' ') && !rawVal.endsWith(' ')) {
        return candidate.startsWith(rawVal.trimStart())
      }
      if (rawVal.startsWith(' ') && rawVal.endsWith(' ')) {
        return candidate === rawVal.trim()
      }
      if (rawVal.startsWith('_')) {
        return candidate.endsWith(rawVal)
      }
      return candidate === rawVal
        || candidate.endsWith(`_${rawVal}`)
        || candidate.includes(`_${rawVal}__`)
        || candidate.startsWith(`${rawVal}__`)
    case '$=':
      return candidate.endsWith(rawVal)
    case '^=':
      return candidate.startsWith(rawVal)
    case '~=':
    case '=':
      return candidate === rawVal
  }
}

function findMatchingClasses(
  matcher: ClassAttrMatcher,
  classes: ReadonlySet<string>,
  activeDomClasses?: ReadonlySet<string>,
  watchOut?: Set<string>,
): string[] {
  const hits: string[] = []
  for (const cls of classes) {
    if (matchClass(cls, matcher)) hits.push(cls)
  }
  if (activeDomClasses && activeDomClasses.size > 0 && hits.length > HIGH_FANOUT_THRESHOLD) {
    const narrowed: string[] = []
    for (const cls of hits) {
      if (activeDomClasses.has(cls)) narrowed.push(cls)
      else if (watchOut) watchOut.add(cls)
    }
    narrowed.sort()
    return narrowed
  }
  hits.sort()
  return hits
}

function matcherKey(m: ClassAttrMatcher): string {
  return `${m.op}\0${m.caseInsensitive ? 'i' : 's'}\0${m.value}`
}

function hasClassAttrSelector(selector: string): boolean {
  return /\[class\s*(?:\*=|\$=|\^=|~=|=)/.test(selector)
}

function skipString(text: string, start: number): number {
  const quote = text[start]!
  let i = start + 1
  const len = text.length
  while (i < len) {
    const ch = text[i]!
    if (ch === '\\') { i += 2; continue }
    if (ch === quote) return i + 1
    i++
  }
  return len
}

function skipComment(text: string, start: number): number {
  const end = text.indexOf('*/', start + 2)
  return end === -1 ? text.length : end + 2
}

function findBracketEnd(text: string, start: number): number {
  let i = start + 1
  const len = text.length
  while (i < len) {
    const ch = text[i]!
    if (ch === '\\') { i += 2; continue }
    if (ch === '"' || ch === "'") { i = skipString(text, i); continue }
    if (ch === ']') return i + 1
    i++
  }
  return len
}

function findParenEnd(text: string, start: number): number {
  let depth = 1
  let i = start + 1
  const len = text.length
  while (i < len && depth > 0) {
    const ch = text[i]!
    if (ch === '\\') { i += 2; continue }
    if (ch === '"' || ch === "'") { i = skipString(text, i); continue }
    if (ch === '/' && text[i + 1] === '*') { i = skipComment(text, i); continue }
    if (ch === '[') { i = findBracketEnd(text, i); continue }
    if (ch === '(') depth++
    else if (ch === ')') depth--
    i++
  }
  return i
}

function splitTopLevelCommas(text: string): string[] {
  const parts: string[] = []
  let start = 0
  let parenDepth = 0
  let i = 0
  const len = text.length
  while (i < len) {
    const ch = text[i]!
    if (ch === '\\') { i += 2; continue }
    if (ch === '"' || ch === "'") { i = skipString(text, i); continue }
    if (ch === '/' && text[i + 1] === '*') { i = skipComment(text, i); continue }
    if (ch === '[') { i = findBracketEnd(text, i); continue }
    if (ch === '(') { parenDepth++; i++; continue }
    if (ch === ')') { if (parenDepth > 0) parenDepth--; i++; continue }
    if (ch === ',' && parenDepth === 0) {
      const part = text.slice(start, i).trim()
      if (part) parts.push(part)
      start = i + 1
    }
    i++
  }
  const tail = text.slice(start).trim()
  if (tail) parts.push(tail)
  return parts
}

function findRightmostCompoundStart(selector: string): number {
  let lastCombinatorEnd = 0
  let parenDepth = 0
  let i = 0
  const len = selector.length
  while (i < len) {
    const ch = selector[i]!
    if (ch === '\\') { i += 2; continue }
    if (ch === '"' || ch === "'") { i = skipString(textOrSel(selector), i); continue }
    if (ch === '/' && selector[i + 1] === '*') { i = skipComment(selector, i); continue }
    if (ch === '[') { i = findBracketEnd(selector, i); continue }
    if (ch === '(') { parenDepth++; i++; continue }
    if (ch === ')') { if (parenDepth > 0) parenDepth--; i++; continue }
    if (parenDepth === 0 && (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '>' || ch === '+' || ch === '~')) {
      i++
      while (i < len) {
        const c = selector[i]!
        if (c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '>' || c === '+' || c === '~') i++
        else break
      }
      if (i < len) lastCombinatorEnd = i
      continue
    }
    i++
  }
  return lastCombinatorEnd
}

function textOrSel(s: string): string {
  return s
}

function formatClassList(hits: string[]): string {
  if (hits.length === 1) return `.${escapeCssIdent(hits[0]!)}`
  return `:is(${hits.map(c => `.${escapeCssIdent(c)}`).join(',')})`
}

function collectMatchersFromSelector(selector: string, out: ClassAttrMatcher[], seen: Set<string>): void {
  let i = 0
  const len = selector.length
  while (i < len) {
    const ch = selector[i]!
    if (ch === '\\') { i += 2; continue }
    if (ch === '"' || ch === "'") { i = skipString(selector, i); continue }
    if (ch === '/' && selector[i + 1] === '*') { i = skipComment(selector, i); continue }
    if (ch === '[') {
      const end = findBracketEnd(selector, i)
      const bracket = selector.slice(i, end)
      const matcher = parseClassAttrMatcher(bracket)
      if (matcher) {
        const key = matcherKey(matcher)
        if (!seen.has(key)) {
          seen.add(key)
          out.push(matcher)
        }
      }
      i = end
      continue
    }
    if (ch === '(') {
      const end = findParenEnd(selector, i)
      collectMatchersFromSelector(selector.slice(i + 1, end - 1), out, seen)
      i = end
      continue
    }
    i++
  }
}

interface RightmostCandidate {
  start: number
  end: number
  hits: string[]
}

/**
 * Compile one selector branch against `classes`.
 * Returns an array of compiled selectors (empty if the branch cannot match).
 */
function compileSelectorBranch(
  selector: string,
  classes: ReadonlySet<string>,
  matchCache: Map<string, string[]>,
  inNot: boolean,
  isTopLevel: boolean,
  activeDomClasses?: ReadonlySet<string>,
  watchOut?: Set<string>,
  specificityPad = DEFAULT_SPECIFICITY_PAD,
): string[] {
  const getHits = (matcher: ClassAttrMatcher): string[] => {
    const key = matcherKey(matcher)
    let hits = matchCache.get(key)
    if (!hits) {
      hits = findMatchingClasses(matcher, classes, activeDomClasses, watchOut)
      matchCache.set(key, hits)
    }
    return hits
  }

  const rightmostStart = isTopLevel && !inNot ? findRightmostCompoundStart(selector) : selector.length
  const rightmostCandidates: RightmostCandidate[] = []

  let result = ''
  let dropped = false
  let i = 0
  const len = selector.length

  while (i < len) {
    const ch = selector[i]!
    if (ch === '\\') {
      result += selector.slice(i, i + 2)
      i += 2
      continue
    }
    if (ch === '"' || ch === "'") {
      const end = skipString(selector, i)
      result += selector.slice(i, end)
      i = end
      continue
    }
    if (ch === '/' && selector[i + 1] === '*') {
      const end = skipComment(selector, i)
      i = end
      continue
    }
    if (ch === '[') {
      const end = findBracketEnd(selector, i)
      const bracket = selector.slice(i, end)
      const matcher = parseClassAttrMatcher(bracket)
      if (!matcher) {
        result += bracket
        i = end
        continue
      }
      const hits = getHits(matcher)
      if (hits.length === 0) {
        if (inNot) {
          result += specificityPad
          i = end
          continue
        }
        dropped = true
        break
      }
      if (inNot) {
        // Inside :not(...), a lone matcher branch can expand to `.c1,.c2` cleanly.
        if (selector.trim() === bracket) {
          return hits.map(c => `.${escapeCssIdent(c)}`)
        }
        result += formatClassList(hits)
        i = end
        continue
      }
      if (hits.length === 1) {
        result += `.${escapeCssIdent(hits[0]!)}`
        i = end
        continue
      }
      if (
        isTopLevel
        && i >= rightmostStart
        && hits.length <= MAX_RIGHTMOST_EXPANSION
        && result.length <= MAX_EXPANSION_PREFIX_LENGTH
      ) {
        rightmostCandidates.push({
          start: result.length,
          end: result.length + 0,
          hits,
        })
        // Reserve a placeholder marker so we can expand the best candidate after scanning.
        const token = `\0RM_${rightmostCandidates.length - 1}\0`
        result += token
        rightmostCandidates[rightmostCandidates.length - 1]!.end = result.length
        i = end
        continue
      }
      result += formatClassList(hits)
      i = end
      continue
    }
    if (ch === ':') {
      const pseudoMatch = /^:([a-zA-Z-]+)\(/.exec(selector.slice(i))
      if (pseudoMatch) {
        const name = pseudoMatch[1]!.toLowerCase()
        const parenStart = i + pseudoMatch[0].length - 1
        const parenEnd = findParenEnd(selector, parenStart)
        const inner = selector.slice(parenStart + 1, parenEnd - 1)
        if (name === 'is' || name === 'where' || name === 'not' || name === 'has') {
          if (!hasClassAttrSelector(inner)) {
            result += selector.slice(i, parenEnd)
            i = parenEnd
            continue
          }
          const branches = splitTopLevelCommas(inner)
          const compiledBranches: string[] = []
          const seenBranch = new Set<string>()
          const childInNot = name === 'not' ? true : inNot
          for (const branch of branches) {
            const expanded = compileSelectorBranch(branch, classes, matchCache, childInNot, false, activeDomClasses, watchOut, specificityPad)
            for (const item of expanded) {
              if (!seenBranch.has(item)) {
                seenBranch.add(item)
                compiledBranches.push(item)
              }
            }
          }
          if (compiledBranches.length === 0) {
            if (name === 'not') {
              // :not(nothing) always matches with zero matching targets.
              i = parenEnd
              continue
            }
            if (inNot) {
              result += specificityPad
              i = parenEnd
              continue
            }
            dropped = true
            break
          }
          result += `:${pseudoMatch[1]!}(${compiledBranches.join(',')})`
          i = parenEnd
          continue
        }
        result += selector.slice(i, parenEnd)
        i = parenEnd
        continue
      }
    }
    result += ch
    i++
  }

  if (dropped) return []
  if (rightmostCandidates.length === 0) return [result]

  // Pick the candidate with the fewest hits to expand directly into O(1) class buckets.
  let bestIdx = 0
  for (let idx = 1; idx < rightmostCandidates.length; idx++) {
    if (rightmostCandidates[idx]!.hits.length < rightmostCandidates[bestIdx]!.hits.length) {
      bestIdx = idx
    }
  }

  const expandedList: string[] = []
  const best = rightmostCandidates[bestIdx]!
  for (const hit of best.hits) {
    let built = result
    for (let idx = 0; idx < rightmostCandidates.length; idx++) {
      const cand = rightmostCandidates[idx]!
      const token = `\0RM_${idx}\0`
      const replacement = idx === bestIdx ? `.${escapeCssIdent(hit)}` : formatClassList(cand.hits)
      built = built.replace(token, replacement)
    }
    expandedList.push(built)
  }
  return expandedList
}

function parseBlock(cssText: string, start: number, end: number): ParsedNode[] {
  const nodes: ParsedNode[] = []
  let i = start
  while (i < end) {
    // Skip whitespace & comments
    while (i < end) {
      const ch = cssText[i]!
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '\f') {
        i++
        continue
      }
      if (ch === '/' && cssText[i + 1] === '*') {
        i = skipComment(cssText, i)
        continue
      }
      break
    }
    if (i >= end) break

    const headerStart = i
    // Read prelude / selector up to `{` or `;`
    while (i < end) {
      const ch = cssText[i]!
      if (ch === '\\') { i += 2; continue }
      if (ch === '"' || ch === "'") { i = skipString(cssText, i); continue }
      if (ch === '/' && cssText[i + 1] === '*') { i = skipComment(cssText, i); continue }
      if (ch === '[') { i = findBracketEnd(cssText, i); continue }
      if (ch === '(') { i = findParenEnd(cssText, i); continue }
      if (ch === ';' || ch === '{') break
      i++
    }
    if (i >= end) {
      const rest = cssText.slice(headerStart, end).trim()
      if (rest) nodes.push({ kind: 'raw', raw: rest, isDynamic: false })
      break
    }

    const prelude = cssText.slice(headerStart, i).trim()
    if (cssText[i] === ';') {
      nodes.push({ kind: 'raw', raw: `${prelude};`, isDynamic: false })
      i++
      continue
    }

    // Find matching `}`
    const blockStart = i + 1
    let depth = 1
    i = blockStart
    while (i < end && depth > 0) {
      const ch = cssText[i]!
      if (ch === '\\') { i += 2; continue }
      if (ch === '"' || ch === "'") { i = skipString(cssText, i); continue }
      if (ch === '/' && cssText[i + 1] === '*') { i = skipComment(cssText, i); continue }
      if (ch === '{') depth++
      else if (ch === '}') depth--
      i++
    }
    const blockEnd = i - 1

    if (prelude.startsWith('@')) {
      const atMatch = /^@([a-zA-Z-]+)/.exec(prelude)
      const atName = atMatch ? atMatch[1]!.toLowerCase() : ''
      if (GROUP_ATRULES.has(atName)) {
        const children = parseBlock(cssText, blockStart, blockEnd)
        const matchers: ClassAttrMatcher[] = []
        const seen = new Set<string>()
        let isDynamic = false
        for (const child of children) {
          if (child.isDynamic) {
            isDynamic = true
            for (const m of child.matchers) {
              const key = matcherKey(m)
              if (!seen.has(key)) { seen.add(key); matchers.push(m) }
            }
          }
        }
        nodes.push({
          kind: 'atrule',
          prelude,
          children,
          isDynamic,
          matchers,
          raw: cssText.slice(headerStart, i),
        })
      } else {
        nodes.push({ kind: 'raw', raw: cssText.slice(headerStart, i), isDynamic: false })
      }
      continue
    }

    const body = cssText.slice(blockStart, blockEnd)
    const preludeHasDynamic = hasClassAttrSelector(prelude)
    const bodyHasNestedDynamic = body.includes('{') && hasClassAttrSelector(body)
    const children = bodyHasNestedDynamic ? parseBlock(cssText, blockStart, blockEnd) : undefined
    const childHasDynamic = children ? children.some(child => child.isDynamic) : false
    const isDynamic = preludeHasDynamic || childHasDynamic
    const selectors = preludeHasDynamic ? splitTopLevelCommas(prelude) : [prelude]
    const matchers: ClassAttrMatcher[] = []
    if (isDynamic) {
      const seen = new Set<string>()
      if (preludeHasDynamic) {
        for (const sel of selectors) collectMatchersFromSelector(sel, matchers, seen)
      }
      if (children) {
        for (const child of children) {
          if (child.isDynamic) {
            for (const m of child.matchers) {
              const key = matcherKey(m)
              if (!seen.has(key)) { seen.add(key); matchers.push(m) }
            }
          }
        }
      }
    }
    nodes.push({
      kind: 'rule',
      selectors,
      body,
      children,
      isDynamic,
      matchers,
      raw: cssText.slice(headerStart, i),
    })
  }
  return nodes
}

export function createCompiledSheetTemplate(cssText: string): CompiledSheetTemplate {
  const nodes = parseBlock(cssText, 0, cssText.length)
  const matchers: ClassAttrMatcher[] = []
  const seen = new Set<string>()
  let hasDynamic = false
  for (const node of nodes) {
    if (node.isDynamic) {
      hasDynamic = true
      for (const m of node.matchers) {
        const key = matcherKey(m)
        if (!seen.has(key)) { seen.add(key); matchers.push(m) }
      }
    }
  }
  return { nodes, matchers, hasDynamic }
}

function renderNodes(
  nodes: ParsedNode[],
  classes: ReadonlySet<string>,
  matchCache: Map<string, string[]>,
  activeDomClasses?: ReadonlySet<string>,
  watchOut?: Set<string>,
  specificityPad = DEFAULT_SPECIFICITY_PAD,
): string {
  const chunks: string[] = []
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]!
    if (!node.isDynamic) {
      chunks.push(node.raw)
      continue
    }
    if (node.kind === 'atrule') {
      const inner = renderNodes(node.children, classes, matchCache, activeDomClasses, watchOut, specificityPad)
      if (inner.length > 0) chunks.push(`${node.prelude}{${inner}}`)
      continue
    }
    if (node.kind === 'rule') {
      const compiled: string[] = []
      const seen = new Set<string>()
      for (const sel of node.selectors) {
        const expanded = hasClassAttrSelector(sel)
          ? compileSelectorBranch(sel, classes, matchCache, false, true, activeDomClasses, watchOut, specificityPad)
          : [sel]
        for (const item of expanded) {
          if (!seen.has(item)) {
            seen.add(item)
            compiled.push(item)
          }
        }
      }
      if (compiled.length > 0) {
        const innerBody = node.children
          ? renderNodes(node.children, classes, matchCache, activeDomClasses, watchOut, specificityPad)
          : node.body
        chunks.push(`${compiled.join(',')}{${innerBody}}`)
      }
    }
  }
  return chunks.join('')
}

export function compileStylesheetFromTemplate(
  template: CompiledSheetTemplate,
  classes: ReadonlySet<string>,
  matchCache: Map<string, string[]> = new Map(),
  activeDomClasses?: ReadonlySet<string>,
  watchOut?: Set<string>,
  specificityPad = DEFAULT_SPECIFICITY_PAD,
): string {
  if (!template.hasDynamic) {
    return template.nodes.map(n => n.raw).join('')
  }
  return renderNodes(template.nodes, classes, matchCache, activeDomClasses, watchOut, specificityPad)
}

export function compileStylesheetText(
  cssText: string,
  classes: ReadonlySet<string>,
  activeDomClasses?: ReadonlySet<string>,
  specificityPad = DEFAULT_SPECIFICITY_PAD,
): string {
  const template = createCompiledSheetTemplate(cssText)
  return compileStylesheetFromTemplate(template, classes, new Map(), activeDomClasses, undefined, specificityPad)
}

function buildPatternSignature(
  matchers: ClassAttrMatcher[],
  classes: ReadonlySet<string>,
  matchCache: Map<string, string[]>,
  activeDomClasses?: ReadonlySet<string>,
  watchOut?: Set<string>,
): string {
  const parts: string[] = []
  for (const matcher of matchers) {
    const key = matcherKey(matcher)
    let hits = matchCache.get(key)
    if (!hits) {
      hits = findMatchingClasses(matcher, classes, activeDomClasses, watchOut)
      matchCache.set(key, hits)
    }
    parts.push(`${key}=${hits.join('\x01')}`)
  }
  return parts.join('\x02')
}

export interface StyleCompilerOptions {
  pluginId: string
  skinOwner?: string
  specificityPad?: string
  onClassesUpdated?: (classes: ReadonlySet<string>) => void
}

interface ManagedSheet {
  original: string
  isPluginIcons: boolean
  template: CompiledSheetTemplate
  lastCompiled: string | null
  lastSignature: string | null
}

/**
 * Install the runtime stylesheet compiler on `document.head`.
 * Compiles all skin-owned `<style data-plugin="...">` tags from attribute
 * substring selectors into exact `.HASH_local` class selectors, watches for
 * dynamically added host stylesheets and `<link rel="stylesheet">` loads, and
 * restores every stylesheet verbatim when disposed.
 */
export function installSkinStyleCompiler(ctx: Context, options: StyleCompilerOptions): void {
  const {
    pluginId,
    skinOwner = DEFAULT_SKIN_OWNER,
    specificityPad = DEFAULT_SPECIFICITY_PAD,
    onClassesUpdated,
  } = options
  const doc = document
  const head = doc.head
  const sheetCache = new WeakMap<CSSStyleSheet, SheetClassCacheEntry>()
  const managed = new Map<HTMLStyleElement, ManagedSheet>()
  const watchedLinks = new WeakSet<HTMLLinkElement>()
  const linkListeners = new Map<HTMLLinkElement, () => void>()
  const observedDomClasses = new Set<string>()
  const highFanoutWatchSet = new Set<string>()
  let mutating = false
  let scheduled = false
  let disposed = false
  let lastCallbackSignature: string | null = null
  let observer: MutationObserver | undefined
  let bodyObserver: MutationObserver | undefined

  const isSkinStyleNode = (node: Node | null): node is HTMLStyleElement => (
    node instanceof HTMLStyleElement
    && (node.getAttribute('data-plugin') === pluginId || node.getAttribute('data-skin-owner') === skinOwner)
  )

  const isIgnoredSheet = (sheet: CSSStyleSheet): boolean => {
    const owner = sheet.ownerNode
    if (!(owner instanceof Element)) return false
    return owner.getAttribute('data-plugin') === pluginId
      || owner.getAttribute('data-skin-owner') === skinOwner
  }

  const registerStyle = (style: HTMLStyleElement): boolean => {
    if (managed.has(style)) return false
    // Skip runtime CSSOM-managed sheets (e.g. sidebar-width-rule) that are empty initially.
    if (style.getAttribute('data-skin-owner') === skinOwner) return false
    // Perf Flow may have optimized this sheet before the skin was activated.
    // Always build the template from the source, including currently absent classes.
    const perf = (doc.defaultView as (Window & {
      __DSH_PERF_FLOW__?: { getStylesheetSource?: (style: HTMLStyleElement) => string | undefined }
    }) | null)?.__DSH_PERF_FLOW__
    const original = perf?.getStylesheetSource?.(style) ?? style.textContent ?? ''
    if (original.length === 0) return false
    const path = style.getAttribute('data-path') ?? ''
    const isPluginIcons = path.endsWith('plugin-icons.generated.module.css')
    if (!isPluginIcons && !hasClassAttrSelector(original)) return false
    style.setAttribute('data-dsh-selector-compiler', skinOwner)
    managed.set(style, {
      original,
      isPluginIcons,
      template: createCompiledSheetTemplate(original),
      lastCompiled: null,
      lastSignature: null,
    })
    return true
  }

  const watchLink = (link: HTMLLinkElement): void => {
    if (watchedLinks.has(link)) return
    const rel = (link.getAttribute('rel') ?? '').toLowerCase()
    if (!rel.includes('stylesheet')) return
    watchedLinks.add(link)
    const onLoad = (): void => scheduleCompile()
    linkListeners.set(link, onLoad)
    link.addEventListener('load', onLoad, { once: true })
  }

  const unwatchLink = (link: HTMLLinkElement): void => {
    const onLoad = linkListeners.get(link)
    if (!onLoad) return
    link.removeEventListener('load', onLoad)
    linkListeners.delete(link)
  }

  const checkElementClasses = (el: Element): boolean => {
    if (highFanoutWatchSet.size === 0) return false
    if (el.getAttribute('data-skin-owner') === skinOwner || el.hasAttribute('data-skin-chrome')) return false
    let found = false
    const list = el.classList
    if (list && list.length > 0) {
      for (let i = 0; i < list.length; i++) {
        const token = list[i]!
        if (highFanoutWatchSet.has(token)) {
          observedDomClasses.add(token)
          highFanoutWatchSet.delete(token)
          found = true
        }
      }
    }
    return found
  }

  const runCompile = (includeDomFallback: boolean): void => {
    if (disposed) return
    const { classes, hasCrossOriginError } = collectStyleSheetClasses(doc, sheetCache, isIgnoredSheet)
    if (includeDomFallback || classes.size === 0) {
      collectDomClasses(doc, observedDomClasses, skinOwner)
      if (classes.size === 0) {
        for (const cls of observedDomClasses) classes.add(cls)
      }
    }

    const activeDom = observedDomClasses.size > 0 ? observedDomClasses : undefined
    const nextWatch = new Set<string>()
    const presetIconsEnabled = head.querySelector(PRESET_PLUGIN_ICONS_MARKER) !== null
    const matchCache = new Map<string, string[]>()

    mutating = true
    try {
      for (const [style, entry] of managed) {
        if (!style.isConnected) {
          managed.delete(style)
          continue
        }
        if (entry.isPluginIcons) {
          if (!presetIconsEnabled) {
            if (entry.lastCompiled !== '') {
              style.textContent = ''
              entry.lastCompiled = ''
              entry.lastSignature = 'off'
            }
            continue
          }
          if (hasCrossOriginError && classes.size === 0) {
            if (entry.lastCompiled !== entry.original) {
              style.textContent = entry.original
              entry.lastCompiled = entry.original
              entry.lastSignature = 'cors-fallback'
            }
            continue
          }
          const sig = `on|${buildPatternSignature(entry.template.matchers, classes, matchCache, activeDom, nextWatch)}`
          if (sig === entry.lastSignature) continue
          const compiled = compileStylesheetFromTemplate(entry.template, classes, matchCache, activeDom, nextWatch, specificityPad)
          style.textContent = compiled
          entry.lastCompiled = compiled
          entry.lastSignature = sig
          continue
        }

        if (hasCrossOriginError && classes.size === 0) {
          if (entry.lastCompiled !== entry.original) {
            style.textContent = entry.original
            entry.lastCompiled = entry.original
            entry.lastSignature = 'cors-fallback'
          }
          continue
        }

        const sig = buildPatternSignature(entry.template.matchers, classes, matchCache, activeDom, nextWatch)
        if (sig === entry.lastSignature) continue
        const compiled = compileStylesheetFromTemplate(entry.template, classes, matchCache, activeDom, nextWatch, specificityPad)
        style.textContent = compiled
        entry.lastCompiled = compiled
        entry.lastSignature = sig
      }
    } finally {
      mutating = false
    }

    let watchGrew = false
    for (const cls of nextWatch) {
      if (!highFanoutWatchSet.has(cls)) watchGrew = true
    }
    highFanoutWatchSet.clear()
    for (const cls of nextWatch) {
      if (!observedDomClasses.has(cls)) highFanoutWatchSet.add(cls)
    }
    // The body observer only reports classes that are already being watched, so
    // an element mounted before its stylesheet was compiled has gone unnoticed.
    if (watchGrew && !includeDomFallback) {
      let mounted = false
      for (const el of doc.querySelectorAll('[class]')) {
        if (checkElementClasses(el)) mounted = true
        if (highFanoutWatchSet.size === 0) break
      }
      if (mounted) {
        // Adopted classes leave the watch set for good, so this terminates.
        runCompile(false)
        return
      }
    }

    if (onClassesUpdated) {
      const cbSig = `${classes.size}`
      let fullSig = cbSig
      if (classes.size > 0) {
        // Only notify when the relevant class set actually changed.
        const keyParts: string[] = []
        for (const [, entry] of managed) {
          if (!entry.isPluginIcons && entry.lastSignature !== null) keyParts.push(entry.lastSignature)
        }
        fullSig = `${cbSig}|${keyParts.join(';')}`
      }
      if (fullSig !== lastCallbackSignature) {
        lastCallbackSignature = fullSig
        onClassesUpdated(classes)
      }
    }
  }

  const scheduleCompile = (): void => {
    if (scheduled || disposed) return
    scheduled = true
    queueMicrotask(() => {
      scheduled = false
      runCompile(false)
    })
  }

  // Register disposal before touching any stylesheet.
  ctx.effect(() => () => {
    disposed = true
    observer?.disconnect()
    bodyObserver?.disconnect()
    observedDomClasses.clear()
    highFanoutWatchSet.clear()
    for (const [link, onLoad] of linkListeners) link.removeEventListener('load', onLoad)
    linkListeners.clear()
    mutating = true
    try {
      for (const [style, entry] of managed) {
        style.removeAttribute('data-dsh-selector-compiler')
        if (style.isConnected && style.textContent !== entry.original) {
          style.textContent = entry.original
        }
      }
    } finally {
      mutating = false
      managed.clear()
    }
  }, `ui-skin-${skinOwner}: runtime stylesheet compiler`)

  for (const style of head.querySelectorAll<HTMLStyleElement>(`style[data-plugin="${pluginId}"]`)) {
    registerStyle(style)
  }
  for (const link of head.querySelectorAll<HTMLLinkElement>('link[rel~="stylesheet"]')) {
    watchLink(link)
  }
  runCompile(true)

  observer = new MutationObserver((records) => {
    if (mutating || disposed) return
    let needsCompile = false
    for (const record of records) {
      if (record.type === 'childList') {
        for (const node of record.addedNodes) {
          if (isSkinStyleNode(node)) {
            if (registerStyle(node)) needsCompile = true
          } else if (node instanceof HTMLStyleElement) {
            needsCompile = true
          } else if (node instanceof HTMLLinkElement) {
            watchLink(node)
            needsCompile = true
          }
        }
        for (const node of record.removedNodes) {
          if (node instanceof HTMLLinkElement) {
            unwatchLink(node)
            needsCompile = true
          } else if (node instanceof HTMLStyleElement) {
            const entry = managed.get(node)
            if (entry) {
              if (head.contains(node)) continue
              node.removeAttribute('data-dsh-selector-compiler')
              if (node.textContent === entry.lastCompiled) node.textContent = entry.original
              managed.delete(node)
            } else {
              needsCompile = true
            }
          }
        }
      } else if (record.type === 'characterData') {
        const parent = record.target.parentNode
        if (parent instanceof HTMLStyleElement && !managed.has(parent)) {
          needsCompile = true
        }
      } else if (record.type === 'attributes') {
        needsCompile = true
      }
    }
    if (needsCompile) scheduleCompile()
  })
  observer.observe(head, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['data-skin-manager-preset-icons', 'disabled', 'media'],
  })

  if (doc.body) {
    bodyObserver = new MutationObserver((records) => {
      if (disposed || highFanoutWatchSet.size === 0) return
      let discovered = false
      for (const record of records) {
        const target = record.target instanceof Element ? record.target : null
        if (target?.closest(TERMINAL_SELECTOR) !== null) continue
        if (record.type === 'attributes') {
          if (target !== null && checkElementClasses(target)) discovered = true
          continue
        }
        if (record.type === 'childList') {
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue
            if (checkElementClasses(node)) discovered = true
            if (highFanoutWatchSet.size === 0) break
            const descendants = node.querySelectorAll('[class]')
            for (let i = 0; i < descendants.length; i++) {
              if (checkElementClasses(descendants[i]!)) discovered = true
              if (highFanoutWatchSet.size === 0) break
            }
          }
        }
      }
      if (discovered) scheduleCompile()
    })
    bodyObserver.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    })
  }
}

export const installMaidStyleCompiler = installSkinStyleCompiler
