// Dev-only comment layer for reviewing pages in the local preview.
// Toggle with the button at the bottom left or the "C" key. When on, click
// anything on the page, type, and press Enter. Comments are saved by the
// page-comments plugin in vite.config.ts to .claude/page-comments.json.

type Comment = {
  id: string
  n: number
  createdAt: string
  page: string
  text: string
  status: 'open' | 'resolved'
  selector: string
  section: string
  elementText: string
  relX: number
  relY: number
  pageX: number
  pageY: number
  viewport: { w: number; h: number }
  reply?: string
  author?: string
  reviews?: Review[]
  editedAt?: string
}

type Review = {
  by: string
  verdict: 'approve' | 'reject' | 'feedback'
  text?: string
  at: string
}

// A person's newer ✓ or ✗ replaces their earlier one; feedback accumulates.
function mergeReview(list: Review[], r: Review): Review[] {
  if (r.verdict === 'feedback') return [...list, r]
  return [...list.filter((x) => !(x.by === r.by && x.verdict !== 'feedback')), r]
}

const API = '/__comments'
const STORE_KEY = 'ureka-comments-on'
const NAME_KEY = 'ureka-comments-name'
const ROLE_KEY = 'ureka-comments-role'

const css = `
[data-cmt-root]{position:fixed;inset:0;pointer-events:none;z-index:2147483000;font:14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#10201f}
[data-cmt-root] *{box-sizing:border-box}
.cmt-bar{position:fixed;left:16px;bottom:16px;display:flex;align-items:center;gap:8px;pointer-events:auto}
.cmt-role{display:none;padding:3px;border-radius:999px;background:#10201fcc;border:1px solid #ffffff40;backdrop-filter:blur(8px);box-shadow:0 6px 20px #0006}
.cmt-on .cmt-role{display:flex}
.cmt-role button{font:inherit;font-weight:600;font-size:13px;padding:5px 12px;border:0;border-radius:999px;background:none;color:#e8f1ef;cursor:pointer}
.cmt-role button.is-active{background:#e8f1ef;color:#10201f}
[data-role="reviewer"] .cmt-hover{display:none!important}
.cmt-box textarea.cmt-edit{min-height:72px}
.cmt-toggle{display:flex;align-items:center;gap:8px;padding:8px 14px 8px 10px;border-radius:999px;border:1px solid #ffffff40;background:#10201fcc;color:#e8f1ef;font:inherit;font-weight:600;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 6px 20px #0006}
.cmt-toggle i{width:12px;height:12px;border-radius:50%;background:#5d6f6c;display:block}
.cmt-on .cmt-toggle{background:#ffd84d;color:#10201f;border-color:#ffd84d}
.cmt-on .cmt-toggle i{background:#10201f}
.cmt-toggle small{font-weight:500;opacity:.75}
.cmt-hover{position:fixed;border:2px solid #ffd84d;border-radius:4px;background:#ffd84d14;pointer-events:none;display:none}
.cmt-on .cmt-hover{display:block}
.cmt-pin{position:fixed;width:28px;height:28px;margin:-28px 0 0 0;border-radius:14px 14px 14px 3px;background:#ffd84d;color:#10201f;font-weight:700;font-size:13px;display:none;align-items:center;justify-content:center;pointer-events:auto;cursor:pointer;border:2px solid #10201f;box-shadow:0 3px 10px #0007}
.cmt-pin.has-reply{background:#86d9cf}
.cmt-on .cmt-pin{display:flex}
.cmt-pin[data-verdict="approve"]::after,.cmt-pin[data-verdict="reject"]::after{position:absolute;right:-9px;top:-9px;width:17px;height:17px;border-radius:50%;font-size:11px;line-height:17px;text-align:center;color:#fff;border:1.5px solid #10201f}
.cmt-pin[data-verdict="approve"]::after{content:"✓";background:#2f9e5b}
.cmt-pin[data-verdict="reject"]::after{content:"✗";background:#d2463c}
.cmt-pin:not([data-feedback=""])::before{content:attr(data-feedback);position:absolute;left:-8px;bottom:-8px;min-width:16px;height:16px;padding:0 3px;border-radius:8px;background:#10201f;color:#fff;font-size:10px;line-height:16px;text-align:center}
.cmt-box .cmt-review{margin:0 0 6px;padding:6px 8px;border-radius:6px;background:#f1efe4;white-space:pre-wrap;font-size:13px}
.cmt-box .cmt-review.is-approve{background:#e2f4e8}
.cmt-box .cmt-review.is-reject{background:#fbe4e1}
.cmt-box .cmt-review-box{margin:10px 0 8px;padding-top:10px;border-top:1px solid #10201f1f}
.cmt-box .cmt-who{font-size:12px;color:#10201f99;margin-bottom:6px}
.cmt-box .cmt-who input{width:100%;font:inherit;font-size:13px;padding:5px 8px;border:1px solid #10201f33;border-radius:6px;color:#10201f;background:#fff}
.cmt-box .cmt-link{border:0;padding:0;background:none;text-decoration:underline;font-size:12px;color:#10201fcc}
.cmt-box .cmt-link:hover{background:none;color:#10201f}
.cmt-box .cmt-review-box textarea{min-height:44px;margin-bottom:6px}
.cmt-box .cmt-approve:hover{background:#2f9e5b;border-color:#2f9e5b}
.cmt-box .cmt-reject:hover{background:#d2463c;border-color:#d2463c}
.cmt-box .cmt-owner{justify-content:flex-end}
.cmt-box .cmt-owner button{font-size:12px;padding:3px 8px;color:#10201fb3}
html.cmt-mode [data-cmt-root] input{cursor:text!important}
.cmt-box{position:fixed;width:300px;pointer-events:auto;background:#fffdf3;border-radius:10px;box-shadow:0 12px 40px #000a;padding:10px;border:1px solid #10201f22}
.cmt-box textarea{width:100%;min-height:64px;resize:vertical;border:1px solid #10201f33;border-radius:6px;padding:8px;font:inherit;color:#10201f;background:#fff;outline:none}
.cmt-box textarea:focus{border-color:#10201f}
.cmt-box .cmt-hint{margin-top:6px;font-size:12px;color:#10201f99}
.cmt-box .cmt-meta{font-size:12px;color:#10201f99;margin-bottom:6px}
.cmt-box .cmt-text{white-space:pre-wrap;margin-bottom:8px}
.cmt-box .cmt-reply{white-space:pre-wrap;margin:0 0 8px;padding:8px;border-radius:6px;background:#e3f4f1}
.cmt-box .cmt-actions{display:flex;gap:6px}
.cmt-box button{font:inherit;font-size:13px;padding:5px 10px;border-radius:6px;border:1px solid #10201f33;background:#fff;color:#10201f;cursor:pointer}
.cmt-box button:hover{background:#10201f;color:#fff}
html.cmt-mode, html.cmt-mode *{cursor:crosshair!important}
html.cmt-mode [data-cmt-root] .cmt-toggle, html.cmt-mode [data-cmt-root] .cmt-pin, html.cmt-mode [data-cmt-root] button{cursor:pointer!important}
html.cmt-mode [data-comment-interactive] button{cursor:pointer!important}
html.cmt-mode [data-cmt-root] textarea{cursor:text!important}
`

function selectorFor(el: Element): string {
  const parts: string[] = []
  let node: Element | null = el
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.id) { parts.unshift(`#${CSS.escape(node.id)}`); return parts.join(' > ') }
    const tag = node.tagName.toLowerCase()
    const parent: Element | null = node.parentElement
    if (!parent) break
    const same = Array.from(parent.children).filter((c) => c.tagName === node!.tagName)
    parts.unshift(same.length > 1 ? `${tag}:nth-of-type(${same.indexOf(node) + 1})` : tag)
    node = parent
  }
  return `body > ${parts.join(' > ')}`
}

function sectionFor(el: Element): string {
  const section = el.closest('section, header, footer, nav')
  const heading = section?.querySelector('h1, h2, h3')
  return (heading?.textContent || section?.className || '').trim().replace(/\s+/g, ' ').slice(0, 120)
}

function textOf(el: Element): string {
  const alt = el.getAttribute('alt') || el.getAttribute('aria-label')
  const text = alt || (el as HTMLElement).innerText || el.textContent || ''
  return text.trim().replace(/\s+/g, ' ').slice(0, 160)
}

export function mountCommentLayer() {
  if (document.querySelector('[data-cmt-root]')) return

  const style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)

  const root = document.createElement('div')
  root.setAttribute('data-cmt-root', '')
  const hover = document.createElement('div')
  hover.className = 'cmt-hover'
  const toggle = document.createElement('button')
  toggle.className = 'cmt-toggle'
  toggle.type = 'button'
  toggle.title = 'Toggle comments (C)'
  const roleSwitch = document.createElement('div')
  roleSwitch.className = 'cmt-role'
  const roleBtn = (value: 'commenter' | 'reviewer', label: string) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = label
    b.dataset.role = value
    b.addEventListener('click', () => { role = value; localStorage.setItem(ROLE_KEY, value); closeBox(); renderToggle() })
    roleSwitch.appendChild(b)
  }
  roleBtn('commenter', 'Commenter')
  roleBtn('reviewer', 'Reviewer')
  const bar = document.createElement('div')
  bar.className = 'cmt-bar'
  bar.append(toggle, roleSwitch)
  root.append(hover, bar)
  document.body.appendChild(root)

  let enabled = localStorage.getItem(STORE_KEY) === '1'
  let reviewerName = localStorage.getItem(NAME_KEY) || ''
  let role: 'commenter' | 'reviewer' = localStorage.getItem(ROLE_KEY) === 'reviewer' ? 'reviewer' : 'commenter'
  let comments: Comment[] = []
  const pins = new Map<string, HTMLElement>()
  let box: HTMLElement | null = null
  let boxFor: string | null = null

  const inLayer = (t: EventTarget | null) => t instanceof Node && root.contains(t)
  // Approved comments (a ✓ and no ✗) are hidden from the page; they stay in the file for Claude to act on.
  const isApproved = (c: Comment) => {
    const v = (c.reviews || []).filter((r) => r.verdict !== 'feedback')
    return v.length > 0 && !v.some((r) => r.verdict === 'reject')
  }
  const pageComments = () => comments.filter((c) => c.page === location.pathname && c.status !== 'resolved' && !isApproved(c))

  function renderToggle() {
    const open = pageComments().length
    toggle.innerHTML = `<i></i>Comments ${enabled ? 'on' : 'off'} <small>${open ? `${open} open` : ''}</small>`
    root.classList.toggle('cmt-on', enabled)
    root.dataset.role = role
    for (const b of roleSwitch.querySelectorAll('button')) b.classList.toggle('is-active', b.dataset.role === role)
    document.documentElement.classList.toggle('cmt-mode', enabled && role === 'commenter')
  }

  function setEnabled(on: boolean) {
    enabled = on
    localStorage.setItem(STORE_KEY, on ? '1' : '0')
    if (!on) closeBox()
    renderToggle()
    positionPins()
  }

  function closeBox() {
    box?.remove()
    box = null
    boxFor = null
  }

  function placeBox(el: HTMLElement, x: number, y: number) {
    const w = 300
    const left = Math.min(Math.max(8, x + 12), window.innerWidth - w - 8)
    const top = Math.min(Math.max(8, y + 12), window.innerHeight - 180)
    el.style.left = `${left}px`
    el.style.top = `${top}px`
  }

  function anchorPoint(c: Comment): { x: number; y: number } {
    let target: Element | null = null
    try { target = document.querySelector(c.selector) } catch { target = null }
    if (target) {
      const r = target.getBoundingClientRect()
      if (r.width || r.height) return { x: r.left + c.relX * r.width, y: r.top + c.relY * r.height }
    }
    return { x: c.pageX - window.scrollX, y: c.pageY - window.scrollY }
  }

  function positionPins() {
    const visible = new Set(pageComments().map((c) => c.id))
    for (const [id, pin] of pins) {
      if (!visible.has(id)) { pin.remove(); pins.delete(id) }
    }
    for (const c of pageComments()) {
      let pin = pins.get(c.id)
      if (!pin) {
        pin = document.createElement('div')
        pin.className = 'cmt-pin'
        pin.textContent = String(c.n)
        pin.addEventListener('click', (e) => { e.stopPropagation(); openThread(c.id, e.clientX, e.clientY) })
        root.appendChild(pin)
        pins.set(c.id, pin)
      }
      pin.classList.toggle('has-reply', Boolean(c.reply))
      const verdicts = (c.reviews || []).filter((r) => r.verdict !== 'feedback')
      const state = verdicts.some((r) => r.verdict === 'reject') ? 'reject' : verdicts.length ? 'approve' : ''
      pin.dataset.verdict = state
      pin.dataset.feedback = String((c.reviews || []).filter((r) => r.verdict === 'feedback').length || '')
      pin.title = c.text
      const { x, y } = anchorPoint(c)
      pin.style.left = `${x}px`
      pin.style.top = `${y}px`
    }
  }

  let raf = 0
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (enabled) positionPins() }) }

  async function api(method: string, id = '', payload?: unknown) {
    const res = await fetch(`${API}/${encodeURIComponent(id)}`, {
      method,
      headers: payload ? { 'Content-Type': 'application/json' } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
    })
    return (await res.json()) as Comment[]
  }

  async function refresh() {
    try {
      const next = await api('GET')
      if (JSON.stringify(next) !== JSON.stringify(comments)) {
        comments = next
        renderToggle()
        positionPins()
      }
    } catch { /* dev server restarting */ }
  }

  function openDraft(target: Element, x: number, y: number) {
    closeBox()
    const r = target.getBoundingClientRect()
    const draft: Omit<Comment, 'id' | 'n' | 'createdAt' | 'text'> = {
      page: location.pathname,
      status: 'open',
      selector: selectorFor(target),
      section: sectionFor(target),
      elementText: textOf(target),
      relX: r.width ? (x - r.left) / r.width : 0,
      relY: r.height ? (y - r.top) / r.height : 0,
      pageX: x + window.scrollX,
      pageY: y + window.scrollY,
      viewport: { w: window.innerWidth, h: window.innerHeight },
    }
    box = document.createElement('div')
    box.className = 'cmt-box'
    box.innerHTML = `<textarea placeholder="Comment…"></textarea><div class="cmt-hint">Enter to save · Shift+Enter new line · Esc to cancel</div>`
    placeBox(box, x, y)
    root.appendChild(box)
    const area = box.querySelector('textarea')!
    area.focus()
    area.addEventListener('keydown', (e) => {
      e.stopPropagation()
      if (e.key === 'Escape') { closeBox(); return }
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault()
        const text = area.value.trim()
        if (!text) { closeBox(); return }
        const c: Comment = {
          ...draft,
          id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
          n: comments.reduce((m, x) => Math.max(m, x.n), 0) + 1,
          createdAt: new Date().toISOString(),
          text,
          author: reviewerName || undefined,
        }
        comments = [...comments, c]
        closeBox()
        renderToggle()
        positionPins()
        api('POST', '', c).then((list) => { comments = list; renderToggle(); positionPins() }).catch(() => {})
      }
    })
  }

  function addReview(id: string, verdict: Review['verdict'], text: string) {
    const r: Review = { by: reviewerName || 'Reviewer', verdict, text: text || undefined, at: new Date().toISOString() }
    comments = comments.map((k) => (k.id === id ? { ...k, reviews: mergeReview(k.reviews || [], r) } : k))
    renderToggle(); positionPins()
    fetch(`${API}/${encodeURIComponent(id)}/review`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r),
    }).then((res) => res.json()).then((list: Comment[]) => { comments = list; renderToggle(); positionPins() }).catch(() => {})
  }

  function openThread(id: string, x: number, y: number) {
    const c = comments.find((k) => k.id === id)
    if (!c) return
    closeBox()
    boxFor = id
    const panel = document.createElement('div')
    panel.className = 'cmt-box'
    box = panel
    const add = (cls: string, text: string, parent: HTMLElement = panel) => {
      const d = document.createElement('div')
      d.className = cls
      d.textContent = text
      parent.appendChild(d)
      return d
    }
    add('cmt-meta', `#${c.n}${c.author ? ` · ${c.author}` : ''} · ${new Date(c.createdAt).toLocaleString()}${c.editedAt ? ' · edited' : ''}`)
    let edit: HTMLTextAreaElement | null = null
    if (role === 'commenter') {
      // The commenter edits the comment in place: Enter saves, Esc closes.
      const ed = document.createElement('textarea')
      ed.className = 'cmt-edit'
      ed.value = c.text
      ed.addEventListener('keydown', (e) => {
        e.stopPropagation()
        if (e.key === 'Escape') { closeBox(); return }
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault()
          const text = ed.value.trim()
          if (text && text !== c.text) {
            const editedAt = new Date().toISOString()
            comments = comments.map((k) => (k.id === id ? { ...k, text, editedAt } : k))
            positionPins()
            api('PATCH', id, { text, editedAt }).catch(() => {})
          }
          closeBox()
        }
      })
      panel.appendChild(ed)
      add('cmt-hint', 'Enter to save · Shift+Enter new line · Esc to close')
      edit = ed
    } else {
      add('cmt-text', c.text)
    }
    if (c.reply) add('cmt-reply', `Claude: ${c.reply}`)
    for (const r of c.reviews || []) {
      const icon = r.verdict === 'approve' ? '✓' : r.verdict === 'reject' ? '✗' : '💬'
      add(`cmt-review is-${r.verdict}`, `${icon} ${r.by}${r.text ? `: ${r.text}` : ''}`)
    }

    // Review: one click for ✓ or ✗, or type a suggestion and press Enter.
    const review = document.createElement('div')
    if (role === 'commenter') review.hidden = true
    review.className = 'cmt-review-box'
    const who = add('cmt-who', '', review)
    const nameInput = document.createElement('input')
    nameInput.placeholder = 'Your name'
    nameInput.value = reviewerName
    const renderWho = () => {
      who.replaceChildren()
      if (reviewerName) {
        who.append(`Reviewing as ${reviewerName} · `)
        const change = document.createElement('button')
        change.type = 'button'
        change.className = 'cmt-link'
        change.textContent = 'change'
        change.addEventListener('click', (e) => { e.stopPropagation(); reviewerName = ''; renderWho(); nameInput.focus() })
        who.append(change)
      } else {
        who.append(nameInput)
      }
    }
    const saveName = () => {
      const v = nameInput.value.trim()
      if (v && v !== reviewerName) { reviewerName = v; localStorage.setItem(NAME_KEY, v); renderWho() }
    }
    nameInput.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); saveName(); area.focus() } })
    nameInput.addEventListener('blur', saveName)
    renderWho()
    const area = document.createElement('textarea')
    area.placeholder = 'Feedback or suggestion… (Enter to send)'
    area.rows = 2
    review.appendChild(area)
    const verdicts = document.createElement('div')
    verdicts.className = 'cmt-actions'
    const vbtn = (label: string, cls: string, fn: () => void) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = cls
      b.textContent = label
      b.addEventListener('click', (e) => { e.stopPropagation(); fn() })
      verdicts.appendChild(b)
    }
    const send = (verdict: Review['verdict']) => { saveName(); addReview(id, verdict, area.value.trim()); closeBox() }
    vbtn('✓ Approve', 'cmt-approve', () => send('approve'))
    vbtn('✗ Reject', 'cmt-reject', () => send('reject'))
    review.appendChild(verdicts)
    area.addEventListener('keydown', (e) => {
      e.stopPropagation()
      if (e.key === 'Escape') { closeBox(); return }
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault()
        if (area.value.trim()) send('feedback')
      }
    })
    box.appendChild(review)

    const actions = document.createElement('div')
    actions.className = 'cmt-actions cmt-owner'
    const mk = (label: string, fn: () => void) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.addEventListener('click', (e) => { e.stopPropagation(); fn() })
      actions.appendChild(b)
    }
    if (role === 'commenter') mk('Resolve', () => {
      comments = comments.map((k) => (k.id === id ? { ...k, status: 'resolved' } : k))
      closeBox(); renderToggle(); positionPins()
      api('PATCH', id, { status: 'resolved' }).catch(() => {})
    })
    if (role === 'commenter') mk('Delete', () => {
      comments = comments.filter((k) => k.id !== id)
      closeBox(); renderToggle(); positionPins()
      api('DELETE', id).catch(() => {})
    })
    mk('Close', closeBox)
    panel.appendChild(actions)
    placeBox(panel, x, y)
    root.appendChild(panel)
    if (edit) { edit.focus(); edit.setSelectionRange(edit.value.length, edit.value.length) }
    else (reviewerName ? area : nameInput).focus()
  }

  // Allow local demo controls to work while inspecting different animation states.
  const passThrough = (target: EventTarget | null) =>
    inLayer(target) || (target instanceof Element && target.closest('[data-comment-interactive] button'))

  const swallow = (e: Event) => {
    if (!enabled || passThrough(e.target)) return
    e.preventDefault()
    e.stopImmediatePropagation()
  }
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'dblclick', 'auxclick', 'contextmenu']) {
    window.addEventListener(type, swallow, true)
  }
  window.addEventListener('click', (e) => {
    if (!enabled || passThrough(e.target)) return
    e.preventDefault()
    e.stopImmediatePropagation()
    if (box && boxFor === null) {
      const area = box.querySelector('textarea')
      if (area && area.value.trim()) { area.focus(); return } // keep an unfinished comment
    }
    if (role === 'reviewer') { closeBox(); return }
    if (e.target instanceof Element) openDraft(e.target, e.clientX, e.clientY)
  }, true)

  window.addEventListener('mousemove', (e) => {
    if (!enabled || passThrough(e.target) || !(e.target instanceof Element)) { hover.style.width = '0'; return }
    const r = e.target.getBoundingClientRect()
    hover.style.left = `${r.left}px`
    hover.style.top = `${r.top}px`
    hover.style.width = `${r.width}px`
    hover.style.height = `${r.height}px`
  }, true)

  window.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement | null
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'c' || e.key === 'C') setEnabled(!enabled)
    else if (e.key === 'Escape' && box) closeBox()
  })

  toggle.addEventListener('click', () => setEnabled(!enabled))
  window.addEventListener('scroll', schedule, { passive: true, capture: true })
  window.addEventListener('resize', schedule)
  // Pick up route changes, layout shifts and replies written to the comments file.
  let lastPath = location.pathname
  setInterval(() => {
    if (location.pathname !== lastPath) { lastPath = location.pathname; closeBox(); renderToggle() }
    schedule()
  }, 500)
  setInterval(refresh, 3000)

  renderToggle()
  refresh()
}
