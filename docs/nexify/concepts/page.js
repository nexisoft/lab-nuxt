// Concept A: one placeholder for every inner page, so the menus can be tried. ?p=<page> picks the content.
;(() => {
  const SERVICES = {
    'custom-software': 'Custom software & automation',
    websites: 'Websites & web apps',
    'cloud-it': 'Cloud, networks & IT support',
    cybersecurity: 'Cybersecurity',
    communication: 'VoIP & communication',
    'security-systems': 'CCTV & access control',
    solar: 'Solar energy',
    accounting: 'Accounting & reporting',
    tax: 'Tax compliance & advisory',
    'statutory-audit': 'Statutory audit',
    'systems-audit': 'Systems audit & internal controls',
    'hr-payroll': 'HR & payroll',
    secretarial: 'Company secretarial',
    'data-protection': 'Data protection & ODPC',
    growth: 'Business growth',
  }
  const CASES = {
    strobell360: 'Strobell360',
    'container-yard': 'Container yard management',
    'repair-shop': 'Repair shop management',
  }
  const legal = { intro: 'A real legal page, from the boilerplate templates.', items: [] }
  const PAGES = {
    products: {
      title: 'Products',
      intro: 'Both products side by side, each with a link to its own page.',
      items: ['NexiHR: what it does, and "Request a demo"', 'NexyPOS: what it does, and "Start a free trial"'],
    },
    nexihr: {
      title: 'NexiHR',
      parent: ['Products', 'products'],
      intro: 'HR and payroll software for Kenyan and East African organisations.',
      items: [
        'What it does, with a live preview',
        'Modules',
        'Payroll and KRA compliance',
        'The employee self-service portal',
        'Questions and answers',
        'Request a demo (opens hr.nexify.co.ke)',
      ],
    },
    nexypos: {
      title: 'NexyPOS',
      parent: ['Products', 'products'],
      intro: 'Sales, stock and expenses for shops, pharmacies, salons and restaurants.',
      items: [
        'What it does, with a live preview for each business type',
        'Business types',
        'Features',
        'Questions and answers',
        'Start a free trial (opens kinlydin.co.ke/NexyPos)',
      ],
    },
    services: {
      title: 'Services',
      intro: 'All services in four groups. Each service has its own page.',
      items: ['Software & Technology', 'Accounting & Tax', 'Audit & Assurance', 'People, Data & Growth'],
    },
    work: {
      title: 'Work',
      intro: 'All case studies, with a filter by industry and service.',
      items: ['Filter by industry and service', 'One card per case study'],
    },
    about: {
      title: 'About',
      intro: 'Who we are, on one page.',
      items: [
        'Our story, mission and vision',
        'The PEACE values',
        'Catherine Mamba and Antony Kilonzo',
        'Industries we serve',
        'How a project runs',
      ],
    },
    blog: {
      title: 'Blog',
      intro: 'All posts, in four categories: Engineering, Tax & Accounting, Compliance and Company News.',
      items: ['Latest posts', 'Categories', 'Search'],
    },
    post: {
      title: 'A blog post',
      parent: ['Blog', 'blog'],
      intro: 'One article.',
      items: ['Title, author and reading time', 'Contents list', 'The article', 'Related posts'],
    },
    paye: {
      title: 'PAYE calculator',
      intro: 'Free Kenya PAYE and take-home pay calculator.',
      items: [
        'The calculator: PAYE, NSSF, SHIF and Housing Levy',
        'How it is worked out, with the current rates',
        'Links to NexiHR and our tax services',
      ],
    },
    kra: {
      title: 'KRA deadlines',
      intro: 'Free calendar of KRA filing dates.',
      items: ["This month's deadlines", 'The full year', 'Add to my calendar'],
    },
    contact: {
      title: 'Contact',
      intro: 'Every way to reach us.',
      items: [
        'Contact form',
        'WhatsApp and phones',
        'Office address and map',
        'Opening hours: Monday to Friday, 9 am to 5 pm',
      ],
    },
    privacy: { title: 'Privacy policy', ...legal },
    terms: { title: 'Terms of use', ...legal },
    cookies: { title: 'Cookie policy', ...legal },
  }

  const q = new URLSearchParams(location.search)
  let page = PAGES[q.get('p')]
  if (q.get('p') === 'service' && SERVICES[q.get('s')])
    page = {
      title: SERVICES[q.get('s')],
      parent: ['Services', 'services'],
      intro: 'One page per service, written to rank for one search phrase.',
      items: ['What we do', 'How it works', 'Related work', 'Questions and answers', 'Contact us'],
    }
  if (q.get('p') === 'case' && CASES[q.get('c')])
    page = {
      title: CASES[q.get('c')],
      parent: ['Work', 'work'],
      intro: 'One case study.',
      items: [
        'The challenge',
        'What we built, with screenshots',
        'How it works',
        'The result',
        'Behind the build: our role and the stack',
        'Related work',
      ],
    }
  page ||= { title: 'Page not found', intro: 'This link does not match a page in the concept.', items: [] }

  const crumbs = document.getElementById('crumbs')
  const add = (label, href) => {
    crumbs.append(' / ')
    const el = document.createElement(href ? 'a' : 'span')
    el.textContent = label
    if (href) el.href = `page.html?p=${href}`
    else el.setAttribute('aria-current', 'page')
    crumbs.append(el)
  }
  if (page.parent) add(...page.parent)
  add(page.title)
  document.getElementById('page-title').textContent = page.title
  document.getElementById('page-intro').textContent = page.intro
  const list = document.getElementById('page-items')
  for (const item of page.items) list.append(Object.assign(document.createElement('li'), { textContent: item }))
  list.closest('.page-plan').querySelector('.eyebrow').hidden = !page.items.length
  document.title = `${page.title} · Concept A · Nexify Solutions`
})()
