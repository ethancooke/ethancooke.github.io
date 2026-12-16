const root = document.documentElement
const theme = document.querySelector('#theme')
// Keep both layers in paint order for the crossfade, but only request a scene when needed.
function loadScene(name, scope = document) {
  scope.querySelectorAll(`template[data-scene="${name}"]`).forEach((template) => {
    if (template.closest('[data-deferred]')) return
    template.replaceWith(template.content)
  })
}
// Native lazy loading can fetch the entire page on first paint. Give the two large
// landscapes a shorter lead and keep their space reserved in CSS.
const landscapes = document.querySelectorAll('[data-deferred]')
if ('IntersectionObserver' in window) {
  const approaching = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      approaching.unobserve(entry.target)
      entry.target.removeAttribute('data-deferred')
      loadScene(root.dataset.scene || 'day', entry.target)
    }
  }, { rootMargin: '400px 0px' })
  landscapes.forEach((element) => approaching.observe(element))
} else {
  landscapes.forEach((element) => element.removeAttribute('data-deferred'))
}
loadScene(root.dataset.scene || 'day')
function syncTheme() {
  const label = root.dataset.scene === 'night' ? 'Switch to day' : 'Switch to night'
  theme.title = label
  theme.setAttribute('aria-label', label)
  const paper = getComputedStyle(root).getPropertyValue('--paper').trim()
  document.querySelector('meta[name="theme-color"]').content = paper
}
syncTheme()
theme.onclick = async () => {
  const next = root.dataset.scene === 'night' ? 'day' : 'night'
  loadScene(next)
  const image = document.querySelector('.scene .' + next)
  try {
    await image.decode()
  } catch {
    if (!image.naturalWidth) return
  }
  root.dataset.scene = next
  // A landscape may have entered the viewport while the hillside was decoding.
  loadScene(next)
  try {
    localStorage.setItem('scene', root.dataset.scene)
  } catch {}
  syncTheme()
}

const nav = document.querySelector('nav')
const menu = document.querySelector('#menu')
function setMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.onclick = () => {
  const open = !nav.classList.contains('open')
  setMenu(open)
  if (open) nav.querySelector('a').focus({ preventScroll: true })
}
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) setMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
document.addEventListener('focusin', (e) => {
  if (!nav.contains(e.target) && e.target !== menu) setMenu(false)
})
const links = [...nav.querySelectorAll('a')]
const sections = links.map((link) => document.querySelector(link.hash))
let current = 0
function trackSection() {
  const atBottom = window.scrollY + innerHeight >= root.scrollHeight - 4
  const targeted = links.findIndex((link) => link.hash === location.hash)
  const reached = targeted > 0 && sections[targeted].getBoundingClientRect().top >= -1
  const active = atBottom
    ? reached
      ? targeted
      : links.length - 1
    : Math.max(
        0,
        sections.findLastIndex((section) => section.getBoundingClientRect().top < innerHeight * 0.32),
      )
  if (active === current) return
  links[current].removeAttribute('aria-current')
  links[active].setAttribute('aria-current', 'location')
  current = active
}
addEventListener('scroll', trackSection, { passive: true })
addEventListener('resize', trackSection)
addEventListener('hashchange', trackSection)
trackSection()

const projects = [
  {
    type: 'Audio · Swift & Core Audio',
    color: '#f8e4bd',
    description:
      'I wanted the same headphone correction in every app. SonarForge uses Core Audio taps to process system output on Apple Silicon, so it works across music players, browsers, and calls.',
    features: [
      'Shape individual frequency bands while watching a live spectrum.',
      'Import AutoEQ profiles for your headphones and compare two settings instantly.',
    ],
  },
  {
    type: 'Build tools · Swift & SQLite',
    color: '#e0edda',
    description:
      'When a build gets slower, GradleLens shows where the extra time went. It reads local Gradle profile reports and indexes them in SQLite without running a build or uploading your data.',
    features: [
      'Compare task durations and cache hits across two builds.',
      'Trace performance over time and inspect the local build cache.',
    ],
  },
  {
    type: 'File recovery · SwiftUI',
    color: '#f7dfc7',
    description:
      'RecoverD scans external storage for deleted files. It keeps the results in memory until you choose which files to export to your Mac.',
    features: [
      'Inspect USB drives, SD cards, and external SSDs.',
      'Look for recognizable file signatures when directory information is missing.',
    ],
  },
]
const dialog = document.querySelector('#project')
const cards = document.querySelectorAll('article')
let selected = 0
function selectProject(index) {
  selected = (index + projects.length) % projects.length
  const data = projects[selected]
  const card = cards[selected]
  const name = card.querySelector('h3').textContent
  const preview = dialog.querySelector('.preview')
  const night = root.dataset.scene === 'night'
  preview.style.backgroundColor = night ? 'var(--paper)' : data.color
  preview.querySelector('img').src = card.querySelector(night ? '.art .night' : '.art .day').src
  dialog.querySelector('h3').textContent = name
  dialog.querySelector('p').textContent = data.description
  dialog.querySelector('.eyebrow').textContent = data.type
  dialog.querySelector('ul').replaceChildren(
    ...data.features.map((feature) => {
      const item = document.createElement('li')
      item.textContent = feature
      return item
    }),
  )
  dialog.querySelector('a').href = 'https://github.com/ethancooke/' + name
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    preview.querySelector('img').animate(
      [
        { opacity: 0, transform: 'translateY(8px) rotate(-4deg)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 420, easing: 'ease-out' },
    )
  }
}
document.querySelectorAll('[data-project]').forEach((button) => {
  button.onclick = () => selectProject(Number(button.dataset.project))
})
dialog.querySelector('.previous').onclick = () => selectProject(selected - 1)
dialog.querySelector('.next').onclick = () => selectProject(selected + 1)
dialog.onkeydown = (event) => {
  if (event.key === 'ArrowRight') selectProject(selected + 1)
  if (event.key === 'ArrowLeft') selectProject(selected - 1)
}
document.querySelectorAll('[data-dialog]').forEach((button) => {
  button.onclick = () => {
    const target = document.getElementById(button.dataset.dialog)
    target.showModal()
    target.scrollTop = 0
  }
})
document.querySelectorAll('dialog').forEach((modal) => {
  modal.querySelector('.close').onclick = () => modal.close()
  modal.onclick = (e) => {
    if (e.target !== modal) return
    const rect = modal.getBoundingClientRect()
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      modal.close()
  }
})

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      let order = 0
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.style.setProperty('--delay', order++ * 85 + 'ms')
        entry.target.classList.add('arrived')
        observer.unobserve(entry.target)
      }
    },
    { threshold: 0.06 },
  )
  document.querySelectorAll('article, .journey').forEach((element) => observer.observe(element))
}
