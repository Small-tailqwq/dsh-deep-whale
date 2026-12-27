import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Reviewed DSH plugin identities and the skin's artwork keys. */
export const PRESET_PLUGIN_ICONS = [
  { item: 'shell', art: 'terminal' },
  { item: 'agent-loop', art: 'loop' },
  { item: 'subagent', art: 'subagent' },
  { item: 'web-search', art: 'search' },
  { item: 'ui-cua', art: 'computer-use' },
  { item: 'auxiliary-model:session-title', art: 'session-titles' },
  { package: '@deepseek-ai/dsh-experimental-voice-input-bundle', art: 'voice-input' },
  { package: '@deepseek-ai/dsh-experimental-plugin-market-bundle', art: 'plugin-market' },
  { package: '@deepseek-ai/dsh-experimental-auto-review', art: 'auto-review' },
  { package: '@deepseek-ai/dsh-experimental-tool-worktree', art: 'tool-worktree' },
  { package: '@deepseek-ai/dsh-experimental-session-titles-bundle', art: 'session-titles' },
  { package: '@deepseek-ai/dsh-experimental-badge-skill-bundle', art: 'skill-badge' },
  { package: '@deepseek-ai/dsh-subagent-codex', art: 'subagent' },
  { package: '@deepseek-ai/dsh-subagent-claude-code', art: 'subagent' },
  { package: '@deepseek-ai/dsh-experimental-cot-translation-bundle', art: 'cot-translation' },
  { package: '@deepseek-ai/dsh-experimental-forge-bundle', art: 'tool-worktree' },
  { package: '@deepseek-ai/dsh-experimental-inspector-profile', art: 'inspector' },
  { package: '@deepseek-ai/dsh-experimental-session-search', art: 'session-search' },
  { package: '@deepseek-ai/dsh-experimental-terminal-bundle', art: 'terminal' },
  { package: '@deepseek-ai/dsh-timeline', art: 'timeline' },
  { package: '@deepseek-ai/dsh-read-aloud-bundle', art: 'read-aloud' },
  { package: '@deepseek-ai/dsh-client-ui-connectors', art: 'connectors' },
  { package: '@deepseek-ai/dsh-office-frame-forwarding-bundle', art: 'office-preview' },
  { package: '@deepseek-ai/dsh-session-auto-resume', art: 'auto-resume' },
  { package: '@deepseek-ai/dsh-experimental-liveshare', art: 'liveshare' },
]

function targets(entry, bodyAttr) {
  const attributes = entry.item
    ? [`data-plugin-item="${entry.item}"`, `data-plugin-item-detail="${entry.item}"`]
    : [`data-plugin-package="${entry.package}"`, `data-plugin-detail="${entry.package}"`]
  return {
    row: `body[${bodyAttr}] [${attributes[0]}] > [class$="_entry"] > [class$="_icon"]`,
    detail: `body[${bodyAttr}] [${attributes[1]}] > [class$="_hero"] > [class$="_identity"] > [class$="_icon"]`,
  }
}

/** Embed the SVG source unchanged, with each image isolated from the page's SVG ids. */
export function presetPluginIconCss(root) {
  const { bodyAttr } = JSON.parse(readFileSync(join(root, 'skin.json'), 'utf8'))
  const rows = [], details = []
  const bindings = PRESET_PLUGIN_ICONS.map(entry => {
    const { row, detail } = targets(entry, bodyAttr)
    rows.push(row)
    details.push(detail)
    return { art: entry.art, selectors: [row, detail] }
  })
  // MarketIcon renders a direct SVG only for the default or failed-image fallback.
  const market = [
    `body[${bodyAttr}] [data-plugin-tab="discover"] [data-market-entry] > [class$="_icon"]:has(> svg[viewBox="0 0 36 36"])`,
    `body[${bodyAttr}] [data-plugin-tab="discover"] [data-market-detail] > [class$="_detailHead"] > [class$="_icon"]:has(> svg[viewBox="0 0 36 36"])`,
  ]
  bindings.push({ art: 'default', selectors: market })
  // The detail icon reserves ::after for its hairline border. List artwork is
  // 22px in a 24px box, while details and market fallbacks use 36px.
  const artwork = [
    ...rows.map(selector => `${selector}::after`),
    ...details.map(selector => `${selector}::before`),
    ...market.map(selector => `${selector}::after`),
  ]
  const all = bindings.flatMap(binding => binding.selectors)
  const mappings = bindings.map(({ art, selectors }) => {
    const svg = readFileSync(join(root, 'assets/plugin-icons', `${art}.svg`), 'utf8')
    return `${selectors.join(',')}{--dsh-preset-plugin-icon:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`
  })
  return `/* Generated from assets/plugin-icons/ by npm run build. */\n${mappings.join('\n')}
${all.join(',')}{position:relative}
${rows.join(',')}{--dsh-preset-plugin-size:22px}
${all.flatMap(selector => [`${selector}>svg`, `${selector}>img`]).join(',')}{visibility:var(--dsh-preset-plugin-native,visible)}
${artwork.join(',')}{content:"";display:var(--dsh-preset-plugin-display,none);position:absolute;inset:0;margin:auto;width:var(--dsh-preset-plugin-size,36px);height:var(--dsh-preset-plugin-size,36px);pointer-events:none;background:var(--dsh-preset-plugin-icon) center/contain no-repeat}\n`
}
