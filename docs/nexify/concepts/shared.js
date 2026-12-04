// Nexify concepts: shared behaviour. Small, dependency-free, and everything works without it.
;(() => {
  const root = document.documentElement
  root.classList.add('js')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)]

  // Theme: remembered choice, smooth switch where the browser supports view transitions.
  $$('[data-theme-toggle]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const dark = !root.classList.contains('dark')
      const apply = () => {
        root.classList.toggle('dark', dark)
        localStorage.setItem('theme', dark ? 'dark' : 'light')
      }
      if (document.startViewTransition && !reduce) document.startViewTransition(apply)
      else apply()
    }),
  )

  // Mobile menu
  $$('[data-menu-toggle]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const open = !document.body.classList.contains('menu-open')
      document.body.classList.toggle('menu-open', open)
      btn.setAttribute('aria-expanded', String(open))
    }),
  )
  $$('.mobile-menu a').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('menu-open')))
  addEventListener('keydown', (e) => e.key === 'Escape' && document.body.classList.remove('menu-open'))

  // Header gets a background once the page scrolls.
  const header = document.querySelector('.site-header')
  const onScroll = () => header?.classList.toggle('scrolled', scrollY > 8)
  addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  // Numbers count up when they come into view.
  const fmt = (n, dec) => n.toLocaleString('en-KE', { minimumFractionDigits: dec, maximumFractionDigits: dec })
  const countUp = (el) => {
    const end = Number(el.dataset.count)
    const dec = (el.dataset.count.split('.')[1] || '').length
    const [pre, suf] = [el.dataset.prefix || '', el.dataset.suffix || '']
    if (reduce) return void (el.textContent = pre + fmt(end, dec) + suf)
    const t0 = performance.now()
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1400)
      el.textContent = pre + fmt(end * (1 - Math.pow(1 - p, 3)), dec) + suf
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.classList.add('in')
        if (e.target.matches('[data-count]')) countUp(e.target)
        $$('[data-count]', e.target).forEach(countUp)
        io.unobserve(e.target)
      }),
    { rootMargin: '0px 0px -8% 0px' },
  )
  $$('[data-reveal], [data-count]:not([data-reveal] [data-count]), .bars').forEach((el) => io.observe(el))

  // Tabs / switches: [data-switch="scopeId"] with role=tab buttons; panels are [data-panel] inside the scope.
  $$('[data-switch]').forEach((sw) => {
    const tabs = $$('[role="tab"]', sw)
    const scope = document.getElementById(sw.dataset.switch)
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        t.setAttribute('aria-selected', String(t === tab))
        t.tabIndex = t === tab ? 0 : -1
      })
      $$('[data-panel]', scope).forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.key))
      scope.dataset.active = tab.dataset.key
      $$('[data-panel]:not([hidden]) .bars', scope).forEach((b) => {
        b.classList.remove('in')
        requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('in')))
      })
      if (focus) tab.focus()
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t))
      t.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
        if (!d) return
        e.preventDefault()
        select(tabs[(i + d + tabs.length) % tabs.length], true)
      })
    })
  })

  // Work filter
  $$('[data-filter-group]').forEach((group) => {
    const list = document.getElementById(group.dataset.filterGroup)
    $$('button', group).forEach((btn) =>
      btn.addEventListener('click', () => {
        $$('button', group).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))
        const f = btn.dataset.filter
        $$('[data-tags]', list).forEach(
          (card) => (card.hidden = f !== 'all' && !card.dataset.tags.split(' ').includes(f)),
        )
      }),
    )
  })

  // Kenya PAYE / net pay (monthly). Rates checked December 2026; verify against KRA before launch.
  const RATES = {
    bands: [
      [24000, 0.1],
      [8333, 0.25],
      [467667, 0.3],
      [300000, 0.325],
      [Infinity, 0.35],
    ],
    relief: 2400,
    shif: { rate: 0.0275, min: 300 },
    housingLevy: 0.015,
    nssf: { rate: 0.06, upper: 108000 },
  }
  const payeFor = (gross) => {
    const nssf = RATES.nssf.rate * Math.min(gross, RATES.nssf.upper)
    const shif = gross > 0 ? Math.max(RATES.shif.min, RATES.shif.rate * gross) : 0
    const ahl = RATES.housingLevy * gross
    let left = Math.max(0, gross - nssf - shif - ahl)
    let tax = 0
    for (const [size, rate] of RATES.bands) {
      const part = Math.min(left, size)
      tax += part * rate
      left -= part
      if (left <= 0) break
    }
    const paye = Math.max(0, tax - RATES.relief)
    return { nssf, shif, ahl, paye, net: gross - nssf - shif - ahl - paye }
  }
  const kes = (n) => 'KES ' + Math.round(n).toLocaleString('en-KE')
  $$('[data-paye]').forEach((box) => {
    const input = box.querySelector('input[type="text"]')
    const range = box.querySelector('input[type="range"]')
    const out = (k) => box.querySelector(`[data-out="${k}"]`)
    const render = (gross) => {
      const r = payeFor(gross)
      for (const k of ['nssf', 'shif', 'ahl', 'paye', 'net']) out(k).textContent = kes(r[k])
      const bar = box.querySelector('.paye-bar')
      if (bar && gross > 0) {
        const parts = { net: r.net, paye: r.paye, deductions: r.nssf + r.shif + r.ahl }
        for (const [k, v] of Object.entries(parts))
          bar.querySelector(`[data-part="${k}"]`).style.width = (v / gross) * 100 + '%'
      }
    }
    const parse = (v) => Math.min(5_000_000, Number(String(v).replace(/[^\d]/g, '')) || 0)
    input.addEventListener('input', () => {
      const g = parse(input.value)
      input.value = g ? g.toLocaleString('en-KE') : ''
      if (range) range.value = Math.min(g, Number(range.max))
      render(g)
    })
    range?.addEventListener('input', () => {
      input.value = Number(range.value).toLocaleString('en-KE')
      render(Number(range.value))
    })
    render(parse(input.value))
  })

  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()))
})()
