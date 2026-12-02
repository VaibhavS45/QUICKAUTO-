import { useEffect, useRef, useState } from 'react'
import { Calendar, ChevronDown, Code2, Mail, Search, Table2, Workflow, Zap, type LucideIcon } from 'lucide-react'
import { CANVAS_DEMO_TEMPLATES, type CanvasDemoTemplate } from './canvas-templates.js'
import { triggerApp } from '../trigger/trigger-events.js'
import { TriggerAppIcon } from '../trigger/trigger-icons.js'

const TEMPLATE_ICONS: Record<CanvasDemoTemplate['icon'], LucideIcon> = {
  github: Zap,
  code: Code2,
  mail: Mail,
  calendar: Calendar,
  search: Search,
  sheets: Table2
}

/** The 17px icon in the menu: the GitHub brand logo for GitHub flows, else the matching tool glyph. */
function TemplateIcon({ icon }: { icon: CanvasDemoTemplate['icon'] }): React.JSX.Element {
  if (icon === 'github') {
    const app = triggerApp('github')
    if (app) return <TriggerAppIcon app={app} size={17} />
  }
  const Icon = TEMPLATE_ICONS[icon]
  return <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
}

/**
 * The menu panel itself, separate from the trigger so tests can render it
 * without a DOM.
 */
export function TemplatesMenuList({ onLoad }: { onLoad(template: CanvasDemoTemplate): void }): React.JSX.Element {
  return (
    <div className="n8n-templates-menu" role="menu" aria-label="Demo workflows">
      {CANVAS_DEMO_TEMPLATES.map((tmpl) => (
        <button
          key={tmpl.id}
          type="button"
          role="menuitem"
          className="n8n-templates-menu-item"
          title={tmpl.description}
          onClick={() => onLoad(tmpl)}
        >
          <span className="n8n-templates-menu-icon" aria-hidden="true">
            <TemplateIcon icon={tmpl.icon} />
          </span>
          <span className="n8n-templates-menu-text">
            <strong>{tmpl.title}</strong>
            <small>{tmpl.tagline}</small>
          </span>
          <span className="canvas-template-badge">{tmpl.badge}</span>
        </button>
      ))}
    </div>
  )
}

/**
 * The canvas toolbar's demo-workflows dropdown, same behaviour as the
 * automation actions menu: opens with keyboard focus inside, Esc/Tab/outside
 * click closes it, arrows and Home/End walk the entries, focus returns to the
 * trigger. Picking a workflow loads it into the canvas and closes the menu.
 */
export function CanvasTemplatesMenu({ onLoad }: { onLoad(template: CanvasDemoTemplate): void }): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  function close(): void {
    setOpen(false)
    triggerRef.current?.focus()
  }

  function focusItem(index: number): void {
    const nodes = wrapRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')
    if (!nodes || nodes.length === 0) return
    const next = (index + nodes.length) % nodes.length
    nodes[next]?.focus()
  }

  useEffect(() => {
    if (!open) return
    focusItem(0)
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        close()
        return
      }
      if (event.key === 'Tab') {
        setOpen(false)
        return
      }
      const items = wrapRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')
      if (!items) return
      const current = Array.from(items).findIndex((node) => node === document.activeElement)
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        focusItem(current + 1)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        focusItem(current - 1)
      } else if (event.key === 'Home') {
        event.preventDefault()
        focusItem(0)
      } else if (event.key === 'End') {
        event.preventDefault()
        focusItem(items.length - 1)
      }
    }
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as HTMLElement | null
      if (target && wrapRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  return (
    <div className="n8n-toolbar-menu-anchor" ref={wrapRef}>
      <button
        type="button"
        ref={triggerRef}
        className={`n8n-toolbar-action${open ? ' is-active' : ''}`}
        title="Load a pre-configured demo workflow"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Workflow size={15} strokeWidth={1.75} aria-hidden="true" />
        Demo Workflows
        <ChevronDown className={`n8n-toolbar-chevron${open ? ' is-open' : ''}`} size={14} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {open && (
        <TemplatesMenuList
          onLoad={(tmpl) => {
            setOpen(false)
            triggerRef.current?.focus()
            onLoad(tmpl)
          }}
        />
      )}
    </div>
  )
}
