import type { Context } from '@deepseek-ai/cordis'
import { installRelationalMarkers } from '../../../shared/relational-markers.ts'

export function installMaidRelationalMarkers(ctx: Context): void {
  installRelationalMarkers(ctx, [
    {
      scope: "[class*='sidebarCol']",
      rules: [
        { selector: "[role='treeitem']:has(> [class*='folderActive'])", attribute: 'data-maid-workspace-active' },
        { selector: "div:has(> [class*='logoRow'])", attribute: 'data-maid-sidebar-root' },
      ],
    },
    {
      scope: "[data-phase='hero']",
      rules: [{ selector: "div:has(> span > [data-slot='conversation.hero.brand.mark'])", attribute: 'data-maid-hero-headline' }],
    },
    {
      scope: '[data-composer-card]',
      rules: [
        { selector: "button:has([class*='triggerIcon'])", attribute: 'data-maid-mode-trigger' },
        { selector: "button:has(> svg circle[class$='_track'])", attribute: 'data-maid-context-track' },
        { selector: "button:has(> svg circle[class$='_fill'])", attribute: 'data-maid-context-fill' },
        { selector: "span:has(> button[class$='_trigger'][aria-haspopup='dialog'] > svg circle[class$='_track'])", attribute: 'data-maid-context-meter' },
      ],
    },
    {
      scope: "[data-slot='sidebar.settings']",
      rules: [
        { selector: "button:has(> [data-slot='settings.trigger'])", attribute: 'data-maid-settings-trigger' },
        { selector: ":scope > :has(> [data-slot='settings.launcher'])", attribute: 'data-maid-settings-launcher-row' },
      ],
    },
  ])
}
