import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { CanvasTemplatesMenu, TemplatesMenuList } from '../../src/renderer/features/automations/canvas/canvas-templates-menu.js'
import { CANVAS_DEMO_TEMPLATES } from '../../src/renderer/features/automations/canvas/canvas-templates.js'

describe('canvas templates menu', () => {
  it('renders the closed trigger without the star decoration', () => {
    const rendered = renderToStaticMarkup(createElement(CanvasTemplatesMenu, { onLoad: vi.fn() }))
    expect(rendered).toContain('Demo Workflows')
    expect(rendered).toContain('aria-haspopup="menu"')
    expect(rendered).toContain('aria-expanded="false"')
    expect(rendered).not.toContain('✨')
    expect(rendered).not.toContain('▾')
    // Closed: the menu panel is not mounted.
    expect(rendered).not.toContain('role="menu"')
  })

  it('lists every demo workflow as a menu item with its title, tagline, and badge', () => {
    const rendered = renderToStaticMarkup(createElement(TemplatesMenuList, { onLoad: vi.fn() }))
    expect(rendered).toContain('role="menu"')
    expect(rendered).toContain('aria-label="Demo workflows"')
    const items = rendered.match(/role="menuitem"/g) ?? []
    expect(items.length).toBe(CANVAS_DEMO_TEMPLATES.length)
    // renderToStaticMarkup escapes text, so compare against escaped strings.
    const esc = (text: string): string =>
      text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    for (const template of CANVAS_DEMO_TEMPLATES) {
      expect(rendered).toContain(esc(template.title))
      expect(rendered).toContain(esc(template.tagline))
      expect(rendered).toContain(esc(template.badge))
    }
  })
})
