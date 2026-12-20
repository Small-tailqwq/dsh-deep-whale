import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Reviewed DSH plugin identities and the skin's artwork keys. */
export const PRESET_PLUGIN_ICONS = [
  { item: 'shell', art: 'terminal' },
  { item: 'agent-loop', art: 'loop' },
  { item: 'subagent', art: 'subagent' },
  { item: 'web-search', art: 'search' },
  { item: 'ui-cua', art: 'computer-use' },
  { package: '@deepseek-ai/dsh-experimental-voice-input-bundle', art: 'voice-input' },
  { package: '@deepseek-ai/dsh-experimental-plugin-market-bundle', art: 'plugin-market' },
  { package: '@deepseek-ai/dsh-experimental-auto-review', art: 'auto-review' },
  { package: '@deepseek-ai/dsh-experimental-tool-worktree', art: 'tool-worktree' },
  { package: '@deepseek-ai/dsh-personalized-recommendations', art: 'default' },
  { package: '@deepseek-ai/dsh-experimental-session-titles-bundle', art: 'session-titles' },
  { package: '@deepseek-ai/dsh-experimental-badge-skill-bundle', art: 'skill-badge' },
  { package: '@deepseek-ai/dsh-subagent-codex', art: 'subagent' },
  { package: '@deepseek-ai/dsh-subagent-claude-code', art: 'subagent' },
  { package: '@deepseek-ai/dsh-experimental-cot-translation-bundle', art: 'cot-translation' },
  { package: '@deepseek-ai/dsh-experimental-forge-bundle', art: 'tool-worktree' },
  { package: '@deepseek-ai/dsh-experimental-inspector-profile', art: 'inspector' },
  { package: '@deepseek-ai/dsh-experimental-session-search', art: 'session-search' },
  { package: '@deepseek-ai/dsh-experimental-terminal-bundle', art: 'terminal' },
  { package: '@deepseek-ai/dsh-experimental-ralph-bundle', art: 'loop' },
  { package: '@deepseek-ai/dsh-deepseek-chat-import', art: 'chat-import' },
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
    after36: [
      `body[${bodyAttr}] [${attributes[0]}] > [class$="_cardHead"] > [class$="_cardIcon"]`,
      `body[${bodyAttr}] [${attributes[1]}] > [class$="_detailTop"] > [class$="_detailHead"] > [class$="_cardIcon"]`,
    ],
    // MyPluginsWorkspace sidebar rows use a 24px icon box with 22px artwork.
    after22: [
      `body[${bodyAttr}] [${attributes[0]}] > [class$="_entry"] > [class$="_icon"]`,
    ],
    // UnifiedPluginDetail uses .icon::after for its 0.5px border, so paint artwork on ::before.
    before36: [
      `body[${bodyAttr}] [${attributes[1]}] > [class$="_hero"] > [class$="_identity"] > [class$="_icon"]`,
    ],
  }
}

/** Embed the SVG source unchanged, with each image isolated from the page's SVG ids. */
export function presetPluginIconCss(root) {
  const { bodyAttr } = JSON.parse(readFileSync(join(root, 'skin.json'), 'utf8'))
  const bindings = PRESET_PLUGIN_ICONS.map(entry => ({ art: entry.art, ...targets(entry, bodyAttr) }))
  // MarketIcon renders a direct SVG only for the default or failed-image fallback.
  bindings.push({
    art: 'default',
    after36: [
      `body[${bodyAttr}] [data-plugin-tab="discover"] [data-market-entry] > [class$="_icon"]:has(> svg[viewBox="0 0 36 36"])`,
      `body[${bodyAttr}] [data-plugin-tab="discover"] [data-market-detail] > [class$="_detailHead"] > [class$="_icon"]:has(> svg[viewBox="0 0 36 36"])`,
    ],
    after22: [],
    before36: [],
  })
  const after36 = bindings.flatMap(binding => binding.after36)
  const after22 = bindings.flatMap(binding => binding.after22)
  const before36 = bindings.flatMap(binding => binding.before36)
  const all = [...after36, ...after22, ...before36]
  const mappings = bindings.map(({ art, after36: a36, after22: a22, before36: b36 }) => {
    const svg = readFileSync(join(root, 'assets/plugin-icons', `${art}.svg`), 'utf8')
    const selectors = [...a36, ...a22, ...b36]
    return `${selectors.join(',')}{--dsh-preset-plugin-icon:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`
  })
  const pseudos = [
    ...after36.map(selector => `${selector}::after`),
    ...after22.map(selector => `${selector}::after`),
    ...before36.map(selector => `${selector}::before`),
  ]
  return `/* Generated from assets/plugin-icons/ by npm run build. */\n${mappings.join('\n')}
${all.join(',')}{position:relative}
${after22.join(',')}{--dsh-preset-plugin-size:22px}
${all.flatMap(selector => [`${selector}>svg`, `${selector}>img`]).join(',')}{visibility:var(--dsh-preset-plugin-native,visible)}
${pseudos.join(',')}{content:"";display:var(--dsh-preset-plugin-display,none);position:absolute;inset:0;margin:auto;width:var(--dsh-preset-plugin-size,36px);height:var(--dsh-preset-plugin-size,36px);pointer-events:none;background:var(--dsh-preset-plugin-icon) center/contain no-repeat}\n`
}
