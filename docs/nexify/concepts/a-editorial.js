// Concept A: dropdown menus. Click or tap opens; with a mouse, hovering does too. Escape or a click outside closes.
;(() => {
  const buttons = [...document.querySelectorAll('[data-menu]')]
  const panel = (b) => document.getElementById(b.dataset.menu)
  const set = (b, open) => {
    b.setAttribute('aria-expanded', String(open))
    panel(b).classList.toggle('open', open)
  }
  const closeAll = (except) => buttons.forEach((b) => b !== except && set(b, false))
  const hover = matchMedia('(hover: hover) and (pointer: fine)').matches

  buttons.forEach((b) => {
    const item = b.closest('li')
    b.addEventListener('click', () => {
      closeAll(b)
      set(b, b.getAttribute('aria-expanded') !== 'true')
    })
    // Tabbing out of a menu closes it.
    item.addEventListener('focusout', (e) => !item.contains(e.relatedTarget) && set(b, false))
    if (!hover) return
    let timer
    item.addEventListener('mouseenter', () => {
      clearTimeout(timer)
      closeAll(b)
      set(b, true)
    })
    item.addEventListener('mouseleave', () => {
      timer = setTimeout(() => set(b, false), 160)
    })
  })

  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    const open = buttons.find((b) => b.getAttribute('aria-expanded') === 'true')
    closeAll()
    open?.focus()
  })
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-links')) closeAll()
  })
})()
