import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { launchFixtureBrowser } from './style-audit/browser.mjs'
import { repository } from './style-audit/inventory.mjs'

async function layout(t, skin, html) {
  let sheets
  const load = client => { sheets = client.meta().stylesheets }
  runInNewContext(readFileSync(join(repository, skin, 'lib/client.js'), 'utf8'), {
    window: { __ModuleLoader__: { load } },
  }, { timeout: 5000 })
  const browser = await launchFixtureBrowser()
  t.after(() => browser.close())
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.route('**/*', route => route.abort())
  await page.setContent('<!doctype html>' + html)
  await page.addStyleTag({ content: Object.values(sheets).map(sheet => sheet.text()).join('\n') })
  return page
}

test('the built lace switch reclaims the list fade and footer even after the sidebar width rule loads', async t => {
  const page = await layout(t, 'maid-atelier', [
    '<body data-dsh-maid-atelier data-maid-sidebar-size="wide"><div id="root"><div class="AppFrame_sidebarCol"><div>',
    '<div data-slot="sidebar.workspaces"><div class="x_treeBody"><div class="x_list"></div></div></div>',
    '<div data-maid-sidebar-footer><div data-slot="sidebar.footer.action"></div><div data-slot="sidebar.settings"></div></div></div></div>',
    '<div data-composer-seat><div data-composer-card><div data-skin-chrome="composer-lace">',
    '<div data-maid-composer-lace-center></div></div></div></div></div>',
  ].join(''))
  // The skin inserts this declaration into the CSSOM after bundle installation.
  await page.addStyleTag({ content: "body[data-dsh-maid-atelier] [class*='sidebarCol'] { --maid-sidebar-swag-height: clamp(54px, calc(var(--maid-sidebar-width) * 0.2575), 94px) }" })
  for (const width of [240, 430]) {
    for (const dark of [false, true]) {
      const [on, off, back] = await page.evaluate(({ width, dark }) => {
        const body = document.body
        body.toggleAttribute('data-ds-dark-theme', dark)
        body.style.setProperty('--maid-sidebar-width', width + 'px')
        body.style.setProperty('--maid-sidebar-swag-art', 'linear-gradient(blue, gold)')
        body.style.setProperty('--maid-composer-lace-art', 'linear-gradient(white, blue)')
        const foot = body.querySelector('[data-maid-sidebar-footer]')
        const lace = body.querySelector('[data-skin-chrome="composer-lace"]')
        const list = body.querySelector('.x_list')
        return ['on', 'off', 'on'].map(value => {
          document.documentElement.setAttribute('data-maid-sidebar-lace', value)
          const trim = getComputedStyle(foot, '::before')
          const composer = [getComputedStyle(lace, '::before'), getComputedStyle(lace, '::after'),
            getComputedStyle(lace.firstElementChild)].map(style => {
            return [style.backgroundImage, style.display, style.opacity, style.height]
          })
          return {
            visible: trim.backgroundImage !== 'none' && trim.display !== 'none'
              && !['none', 'normal'].includes(trim.content) && parseFloat(trim.height) > 0
              && trim.visibility !== 'hidden' && Number(trim.opacity) > 0,
            fade: getComputedStyle(list).maskImage !== 'none',
            bottom: parseFloat(getComputedStyle(list).paddingBottom),
            padding: parseFloat(getComputedStyle(foot).paddingTop),
            height: parseFloat(getComputedStyle(foot).minHeight),
            composer, lace: [getComputedStyle(lace).display, getComputedStyle(lace).visibility],
          }
        })
      }, { width, dark })
      assert.ok(on.visible && on.fade && on.bottom > 0)
      assert.ok(!off.visible && !off.fade && off.bottom === 0)
      assert.ok(on.height - off.height >= on.bottom - 0.01 && on.padding - off.padding >= on.bottom - 0.01)
      assert.ok(on.composer.every(([image]) => image !== 'none'))
      assert.deepEqual(off.composer, on.composer)
      assert.deepEqual(off.lace, on.lace)
      assert.deepEqual(back, on)
    }
  }
})

test('maid reply bubbles follow the resized column after ChatView resets the inherited width', async t => {
  const page = await layout(t, 'maid-atelier', [
    '<body data-dsh-maid-atelier><div class="host_column" style="--dsh-chat-content-width:880px">',
    '<div data-slot="conversation.chat.flow" style="display:contents;--dsh-chat-content-width:initial">',
    '<div data-chat-flow-kind="assistant-step"><div data-slot="conversation.chat.node" style="display:contents">',
    '<div class="host_root"><div class="host_body" style="display:flex;flex-direction:column">',
    '<div class="host_markdown">', 'A long reply. '.repeat(40), '</div>',
    '</div></div></div></div></div></div>',
  ].join(''))
  const widths = await page.evaluate(() => {
    const column = document.querySelector('.host_column')
    const reply = document.querySelector('.host_markdown')
    return [358, 680, 880, 1112, 358].map(width => {
      column.style.width = width + 'px'
      return reply.getBoundingClientRect().width
    })
  })
  assert.deepEqual(widths, [358, 648, 848, 1080, 358])
})

test('the built portal rules stack only settings above the app and honor layout and reduced motion', async t => {
  const page = await layout(t, 'orca-link', [
    '<body data-dsh-orca-link data-orca-settings-open><div id="root"><div class="AppFrame_sidebarCol">',
    '<div data-slot="sidebar"><div><div data-orca-dialog-carrier></div></div></div></div></div>',
    '<div data-document-portal style="display:contents">',
    '<div role="presentation"><div role="dialog" data-shortcut-modal="shortcuts"></div></div>',
    '<div role="presentation" style="display:flex" data-orca-settings-overlay><div aria-hidden="true"></div>',
    '<div role="dialog" data-shortcut-modal="settings"><nav data-orca-settings-more><div></div><div></div></nav></div></div></div>',
  ].join(''))
  await page.addStyleTag({ content: '#root { position: relative; z-index: 1 }' })
  for (const width of [1440, 800]) {
    await page.setViewportSize({ width, height: 900 })
    const result = await page.evaluate(() => {
      const panel = document.querySelector('[data-shortcut-modal="settings"]')
      const mask = getComputedStyle(panel.parentElement)
      const nav = panel.querySelector('nav')
      const result = {
        active: mask.position, unrelated: getComputedStyle(document.querySelector('[role="presentation"]')).position,
        layer: Number(mask.zIndex), root: Number(getComputedStyle(document.getElementById('root')).zIndex),
        motion: [mask.animationName, getComputedStyle(panel).animationName],
        left: panel.getBoundingClientRect().left, bottom: innerHeight - panel.getBoundingClientRect().bottom,
        hint: getComputedStyle(nav, '::after').content,
      }
      document.body.setAttribute('data-orca-settings-sidebar-wide', '')
      document.body.style.setProperty('--orca-sidebar-width', '300px')
      result.wide = mask.paddingLeft
      document.documentElement.setAttribute('data-dsh-whale-orca-settings-layout', 'centered')
      result.centered = [mask.justifyContent, mask.alignItems, mask.paddingLeft]
      document.documentElement.removeAttribute('data-dsh-whale-orca-settings-layout')
      document.body.removeAttribute('data-orca-settings-sidebar-wide')
      return result
    })
    assert.equal(result.active, 'fixed')
    assert.notEqual(result.unrelated, 'fixed')
    assert.ok(result.root > 1 && result.layer > result.root && result.layer < 1000)
    assert.deepEqual(result.motion, ['none', 'none'])
    if (width === 800) assert.notEqual(result.hint, 'none')
    else {
      assert.equal(result.left, 72)
      assert.equal(result.bottom, 18)
      assert.equal(result.wide, '316px')
      assert.deepEqual(result.centered, ['center', 'center', '24px'])
    }
  }
  const layers = await page.evaluate(() => {
    document.body.setAttribute('data-orca-settings-in-sidebar', '')
    const style = selector => getComputedStyle(document.querySelector(selector))
    const pane = style('[data-slot="sidebar"] > div')
    const column = style('.AppFrame_sidebarCol')
    const released = [pane.isolation, pane.zIndex, column.position, column.zIndex,
      column.overflow, style('[data-orca-dialog-carrier]').zIndex]
    document.body.removeAttribute('data-orca-settings-in-sidebar')
    document.body.removeAttribute('data-orca-settings-open')
    return { released, restored: [pane.isolation, style('#root').zIndex] }
  })
  assert.deepEqual(layers.released, ['auto', 'auto', 'relative', 'auto', 'visible', 'auto'])
  assert.deepEqual(layers.restored, ['isolate', '1'])
})
