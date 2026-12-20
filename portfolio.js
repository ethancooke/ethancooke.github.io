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
    screenshot: {
      src: 'assets/sonar-wave.webp',
      width: 2130,
      height: 1512,
      alt: 'SonarForge showing the 16-band Sonar Wave preset over a live spectrum',
    },
    description:
      'I built a system-wide equalizer for macOS so I could tune my headphones once and use the same settings across music, calls, and games.',
    features: [
      'Adjust individual bands while watching a live spectrum.',
      'Import AutoEQ profiles for your headphones.',
    ],
  },
  {
    type: 'Voice · Swift & Core Audio',
    screenshot: {
      src: 'assets/sonarvoice-voicefx.webp',
      width: 1960,
      height: 1520,
      alt: 'SonarVoice with the Colossal Titan preset, Voice Check and live pitch controls',
    },
    description:
      'I built SonarVoice as the microphone companion to SonarForge. Choose a built-in mic, an external mic, or another audio input and use SonarVoice as a virtual mic in Zoom, Discord, OBS, etc.',
    features: [
      'Fine-tune your mic’s tone with parametric EQ.',
      'Apply real-time voice effects, from Clean Broadcast to Ancient Dragon.',
    ],
  },
  {
    type: 'Build tools · Swift & SQLite',
    screenshot: {
      src: 'assets/gradlelens-trends.webp',
      width: 2344,
      height: 1352,
      alt: 'GradleLens charting median, 90th and 99th percentile build times for simulated Gradle runs',
    },
    description:
      'When a build gets slower, GradleLens shows where the extra time went. It reads local Gradle profile reports and indexes them in SQLite without running a build or uploading your data.',
    features: [
      'Compare task durations and cache hits across two builds.',
      'Trace performance over time and inspect the local build cache.',
    ],
  },
  {
    type: 'File recovery · SwiftUI',
    screenshot: {
      src: 'assets/recoverd.webp',
      width: 1736,
      height: 1228,
      alt: 'RecoverD running a Deep Scan with file type filters and results marked Deleted, Existing or By signature',
    },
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
  // Keep arrow-key navigation active when the next project hides the screenshot button.
  if (!data.screenshot && document.activeElement === shot) {
    dialog.querySelector('.close').focus({ preventScroll: true })
  }
  dialog.classList.toggle('showcase', !!data.screenshot)
  if (data.screenshot) {
    preview.style.backgroundColor = ''
    Object.assign(shot.querySelector('img'), data.screenshot)
  } else {
    preview.style.backgroundColor = night ? 'var(--paper)' : data.color
    preview.querySelector('img').src = card.querySelector(night ? '.art .night' : '.art .day').src
  }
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
  if (!data.screenshot && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
const shot = dialog.querySelector('.screenshot')
const viewer = document.querySelector('#screenshot')
const viewport = viewer.querySelector('.magnifier')
const image = viewport.querySelector('img')
const zoom = viewer.querySelector('#zoom')
shot.onclick = () => {
  const { src, alt, width, height } = projects[selected].screenshot
  viewer.querySelector('strong').textContent = cards[selected].querySelector('h3').textContent
  image.alt = alt
  image.style.setProperty('--ratio', width / height)
  image.src = src
  viewport.classList.remove('zoomed')
  zoom.textContent = 'Zoom in'
  viewer.showModal()
}
function toggleZoom(x = 0.5, y = 0.5) {
  const enlarged = viewport.classList.toggle('zoomed')
  zoom.textContent = enlarged ? 'Fit image' : 'Zoom in'
  viewport.scrollLeft = x * image.width - viewport.clientWidth / 2
  viewport.scrollTop = y * image.height - viewport.clientHeight / 2
}
zoom.onclick = () => toggleZoom()
image.onclick = (event) => toggleZoom(event.offsetX / image.width, event.offsetY / image.height)

// The book compares both paintings without switching the site's theme or soundtrack.
const daylight = document.querySelector('.garden-compare input')
function compareGarden() {
  daylight.parentElement.style.setProperty('--split', daylight.value + '%')
  daylight.setAttribute('aria-valuetext', daylight.value + '% day, ' + (100 - daylight.value) + '% night')
}
daylight.oninput = compareGarden
compareGarden()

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

// Let the contact link navigate after the modal releases focus and scrolling.
const chapter = document.querySelector('#chapter')
chapter.querySelector('a').onclick = () => chapter.close()

// A dialog can restore both hover and focus to its opener. Light the artwork
// only on actual pointer movement or fresh keyboard navigation.
for (const button of document.querySelectorAll('.scene button')) {
  button.onpointermove = (event) => {
    if (event.pointerType !== 'touch') button.classList.add('pointed')
  }
  button.onpointerleave = () => button.classList.remove('pointed')
}
document.querySelector('.scene').addEventListener('click', (event) => {
  const button = event.target.closest('button')
  if (!button) return
  button.classList.remove('pointed')
  const modal = button.dataset.dialog ? document.getElementById(button.dataset.dialog) : dialog
  modal.addEventListener('close', () => {
    if (document.activeElement !== button) return
    button.dataset.returned = event.detail ? 'pointer' : 'keyboard'
    button.addEventListener('blur', () => delete button.dataset.returned, { once: true })
  }, { once: true })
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
