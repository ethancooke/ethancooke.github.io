// The illustration stays still. Individual leaves and lights move through the garden.
;(() => {
  const canvas = document.querySelector('canvas')
  const context = canvas.getContext('2d')
  const hero = canvas.parentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const smallScreen = matchMedia('(max-width:760px)')
  const pointer = { x: -300, y: -300 }
  let width,
    height,
    request,
    previous,
    time = 0,
    visible = false
  const random = Math.random
  const leaves = Array.from({ length: 9 }, (_, i) => ({
    x: 0.54 + random() * 0.47,
    y: random(),
    speed: 0.028 + random() * 0.033,
    phase: i * 3.7,
    size: 5 + random() * 6,
    dx: 0,
    dy: 0,
    color: ['#916015', '#af7617', '#77832a', '#bca039', '#71661a'][i % 5],
  }))
  const lights = Array.from({ length: 52 }, () => ({
    x: random(),
    y: random(),
    phase: random() * 6.28,
    size: 0.7 + random() * 1.35,
  }))
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(devicePixelRatio, 1.6)
    canvas.width = width * scale
    canvas.height = height * scale
    context.setTransform(scale, 0, 0, scale, 0, 0)
  }
  new ResizeObserver(resize).observe(canvas)
  hero.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect()
    pointer.x = event.clientX - rect.left
    pointer.y = event.clientY - rect.top
  })
  hero.addEventListener('pointerleave', () => {
    pointer.x = pointer.y = -300
  })
  function leaf(item, dt, night, mobile) {
    item.y += item.speed * dt
    if (item.y > 1.04) {
      item.y = -0.04
      item.x = 0.54 + random() * 0.47
    }
    const t = time + item.phase
    const x = (item.x - 0.13 * item.y) * width + Math.sin(t * 0.72) * width * 0.036
    const y =
      (mobile ? height - width * 0.77 : 0) +
      item.y * (mobile ? width * 0.77 : height) +
      8 * Math.cos(t * 1.1)
    const dx = x - pointer.x,
      dy = y - pointer.y
    const force = Math.max(0, 1 - Math.hypot(dx, dy) / 120)
    item.dx += (dx * force * 1.8 - item.dx) * dt * 4
    item.dy += (dy * force * 1.8 - item.dy) * dt * 4
    context.save()
    context.translate(x + item.dx, y + item.dy)
    context.rotate(t * 0.48 + Math.sin(t) * 0.85)
    const size = item.size * (mobile ? 0.66 : 1)
    context.scale(size, size * (0.22 + 0.78 * Math.cos(t * 1.24)))
    context.globalAlpha = night ? 0.34 : 0.82
    context.fillStyle = item.color
    context.beginPath()
    context.moveTo(-1, 0)
    context.bezierCurveTo(-0.45, -0.64, 0.65, -0.6, 1, 0)
    context.bezierCurveTo(0.4, 0.46, -0.4, 0.68, -1, 0)
    context.fill()
    context.strokeStyle = '#f8dc8088'
    context.lineWidth = 0.085
    context.beginPath()
    context.moveTo(-1.35, 0)
    context.quadraticCurveTo(-0.65, 0.07, 0.89, 0)
    context.stroke()
    context.restore()
  }
  function render(stamp) {
    request = requestAnimationFrame(render)
    if (stamp - previous < 1000 / (smallScreen.matches ? 30 : 45)) return
    const dt = Math.min((stamp - previous) / 1000, 0.05)
    time += dt
    previous = stamp
    context.clearRect(0, 0, width, height)
    const night = document.documentElement.dataset.scene === 'night'
    const mobile = smallScreen.matches
    for (const item of leaves) leaf(item, dt, night, mobile)
    for (const p of lights) {
      const t = time * 0.63 + p.phase
      const x = p.x * width + 17 * Math.sin(t + p.x * 8)
      const y =
        height -
        (0.02 + p.y * (p.x < 0.5 ? 0.31 : 0.67)) * (mobile ? width : height) +
        12 * Math.cos(t * 1.27)
      const pulse = (0.5 + 0.5 * Math.sin(t * 2 + p.y * 20)) ** 2
      context.fillStyle = 'rgba(255,244,160,' + pulse * (night ? 0.95 : 0.65) + ')'
      context.beginPath()
      context.arc(x, y, p.size, 0, Math.PI * 2)
      context.fill()
      if (night && pulse > 0.1) {
        const glow = context.createRadialGradient(x, y, 0, x, y, 6 * p.size)
        glow.addColorStop(0, 'rgba(255,205,54,' + pulse * 0.6 + ')')
        glow.addColorStop(1, 'transparent')
        context.fillStyle = glow
        context.fillRect(x - 14, y - 14, 28, 28)
      }
    }
  }
  function sync() {
    cancelAnimationFrame(request)
    if (visible && !document.hidden && !reduced.matches) {
      previous = performance.now()
      request = requestAnimationFrame(render)
    } else context.clearRect(0, 0, width, height)
  }
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(hero)
})()

// Music is opt-in on every visit. Load the other scene only after playback starts.
;(() => {
  const button = document.getElementById('audio')
  if (!window.AudioContext) {
    button.style.display = 'none'
    return
  }
  const root = document.documentElement
  const tracks = {
    day: { name: 'By the Green Door', url: 'assets/by-the-green-door.mp3' },
    night: { name: 'When the Lanterns Glow', url: 'assets/when-the-lanterns-glow.mp3' },
  }
  const crossfade = 2.4
  const voices = new Set()
  let scene = root.dataset.scene || 'day'
  let audio, current
  let enabled = false
  let offset = 0
  let request = 0

  function updateButton() {
    button.setAttribute('aria-pressed', String(enabled))
    button.title = (enabled ? 'Mute ' : 'Play ') + tracks[scene].name
    button.setAttribute('aria-label', button.title)
  }

  function load(track) {
    if (!track.buffer) {
      track.buffer = fetch(track.url)
        .then((response) => {
          if (!response.ok) throw new Error('Could not load ' + track.url)
          return response.arrayBuffer()
        })
        .then((bytes) => audio.decodeAudioData(bytes))
        .catch((error) => {
          track.buffer = null
          throw error
        })
    }
    return track.buffer
  }

  // Equal-power curves keep the level steady while both tracks are audible.
  function fade(param, target, seconds) {
    const now = audio.currentTime
    const start = param.value
    param.cancelScheduledValues(now)
    param.setValueAtTime(start, now)
    const steps = seconds === crossfade ? 24 : 1
    for (let i = 1; i <= steps; i++) {
      const phase = (i / steps) * Math.PI * 0.5
      const level = start * Math.cos(phase) + target * Math.sin(phase)
      param.linearRampToValueAtTime(level, now + (seconds * i) / steps)
    }
  }

  function stop(seconds) {
    for (const voice of voices) {
      // Retire any older fading tracks promptly on rapid toggles or mute.
      const duration = voice === current ? seconds : 0.08
      fade(voice.gain.gain, 0, duration)
      voice.source.stop(audio.currentTime + duration + 0.015)
    }
    current = null
  }

  async function play() {
    const id = ++request
    try {
      if (!audio) audio = new AudioContext()
      const [buffer] = await Promise.all([load(tracks[scene]), audio.resume()])
      if (id !== request || !enabled || current?.scene === scene) return

      // Keep the previous track playing until the incoming one is ready.
      const duration = current ? crossfade : 0.09
      stop(duration)
      const source = audio.createBufferSource()
      const gain = audio.createGain()
      source.buffer = buffer
      source.loop = true
      gain.gain.value = 0
      source.connect(gain).connect(audio.destination)
      const voice = { scene, source, gain, start: audio.currentTime - offset }
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
        voices.delete(voice)
        if (!enabled && !voices.size) audio.suspend()
      }
      source.start(audio.currentTime, offset)
      current = voice
      voices.add(voice)
      fade(gain.gain, 0.78, duration)
      // A failed background load can be retried when the theme changes.
      load(scene === 'day' ? tracks.night : tracks.day).catch(() => {})
    } catch (error) {
      if (id !== request) return
      enabled = false
      stop(0.08)
      updateButton()
      console.warn('Music unavailable', error)
    }
  }

  button.onclick = () => {
    enabled = !enabled
    if (enabled) play()
    else {
      request++
      if (current?.scene === scene) {
        offset = (audio.currentTime - current.start) % current.source.buffer.duration
      }
      stop(0.08)
    }
    updateButton()
  }

  new MutationObserver(() => {
    scene = root.dataset.scene || 'day'
    offset = 0
    if (enabled) play()
    updateButton()
  }).observe(root, { attributes: true, attributeFilter: ['data-scene'] })
  updateButton()
})()
