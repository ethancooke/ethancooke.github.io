// A single animation clock for the garden and the valley beyond it.
;(() => {
  const canvas = document.querySelector('.hero canvas')
  const context = canvas.getContext('2d')
  if (!context || !window.ResizeObserver || !window.IntersectionObserver) return
  const hero = canvas.parentElement
  const scene = hero.querySelector('.scene')
  const intro = hero.querySelector('.expertise')
  const action = hero.querySelector('.actions a')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const smallScreen = matchMedia('(max-width:760px)')
  const pointer = { x: -300, y: -300 }
  let width,
    height,
    request,
    previous,
    time = 0,
    dayTime = 0,
    nightTime = 0,
    dusk = Number(document.documentElement.dataset.scene === 'night'),
    visible = false
  const landscape = {}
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
    if (!visible || document.hidden || reduced.matches) return
    const frame = canvas.getBoundingClientRect()
    const art = scene.getBoundingClientRect()
    width = frame.width
    height = frame.height
    const scale = Math.min(devicePixelRatio, 1.6)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    context.setTransform(scale, 0, 0, scale, 0, 0)

    // Work in the painting's 960 × 540 coordinates, including the phone crop.
    landscape.x = art.left - frame.left
    landscape.y = art.top - frame.top
    landscape.sx = art.width / 960
    landscape.sy = art.height / 540
    const text = intro.getBoundingClientRect()
    landscape.skyLeft = smallScreen.matches
      ? -landscape.x / landscape.sx
      : (action.getBoundingClientRect().right - art.left) / landscape.sx + 14
    landscape.skyTop = smallScreen.matches ? 210 : (text.bottom - art.top) / landscape.sy + 16
    landscape.textRight = smallScreen.matches
      ? landscape.skyLeft
      : (text.right - art.left) / landscape.sx + 10
  }
  const observer = new ResizeObserver(resize)
  for (const element of [canvas, scene, intro, action]) observer.observe(element)
  hero.addEventListener('pointermove', (event) => {
    if (!visible || reduced.matches) return
    const rect = canvas.getBoundingClientRect()
    pointer.x = event.clientX - rect.left
    pointer.y = event.clientY - rect.top
  })
  hero.addEventListener('pointerleave', () => {
    pointer.x = pointer.y = -300
  })
  function leaf(item, dt, mobile) {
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
    context.globalAlpha = 0.82 - dusk * 0.48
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
  // Reuse soft brushes for the smoke, reflected light and candlelit windows.
  function brush(color) {
    const paint = context.createRadialGradient(0, 0, 0, 0, 0, 1)
    paint.addColorStop(0, color)
    paint.addColorStop(1, 'transparent')
    return paint
  }
  const smoke = brush('#f5f0df')
  const candle = brush('#ffb83f')
  const silver = brush('#adeaff')
  const sunlight = brush('#ffe588')
  function dab(paint, x, y, rx, ry, opacity) {
    context.save()
    context.translate(x, y)
    context.scale(rx, ry)
    context.globalAlpha = opacity
    context.fillStyle = paint
    context.fillRect(-1, -1, 2, 2)
    context.restore()
  }

  const windows = [
    [586, 320],
    [909, 308],
  ]
  function cottage() {
    // The breeze carries each wisp along the curl already painted above the flue.
    for (let i = 0; i < 18; i++) {
      const age = (time / 4.6 + i / 18) % 1
      const x = 749 + age * (34 + 11 * Math.sin(time - age * 7)) - 7 * Math.sin(age * 7)
      const y = 88 - age * 61
      const r = 3 + age * 16
      dab(smoke, x, y, r, r * 1.25, Math.sin(age * Math.PI) * (0.13 - dusk * 0.065))
    }
    if (!dusk) return
    context.save()
    context.globalCompositeOperation = 'lighter'
    for (const [x, y] of windows) {
      const t = time + x
      const flame = 0.14 + 0.06 * Math.sin(t * 3) + 0.035 * Math.sin(t * 7) + 0.02 * Math.sin(t * 13)
      dab(candle, x, y, 52, 49, dusk * flame)
      dab(sunlight, x + 2 * Math.sin(t * 4), y, 17, 23, dusk * flame * 0.8)
    }
    context.restore()
  }

  // The river is outside the mobile crop. Keep the reflections inside its bends.
  const ripples = [
    [166, 394], [151, 397], [166, 402], [186, 405],
    [199, 409], [187, 412], [173, 414], [158, 417],
  ]
  function river() {
    if (smallScreen.matches) return
    context.save()
    context.globalCompositeOperation = 'lighter'
    ripples.forEach(([x, y], i) => {
      const t = time * (2.2 + i * 0.1) + i * 4.7
      const pulse = (0.5 + 0.5 * Math.cos(t)) ** 4
      if (pulse < 0.01) return
      const cx = x + Math.sin(t * 0.72) * 2
      dab(silver, cx, y, 8, 2.2, dusk * pulse * 0.62)
      dab(sunlight, cx, y, 11, 4, (1 - dusk) * pulse * 0.55)
      if (i === 1 || i === 5) dab(sunlight, cx, y, 1.1, 9, (1 - dusk) * pulse ** 2 * 0.8)
      dab(silver, cx, y, 6 * pulse + 1, 0.9, pulse)
    })
    context.restore()
  }

  // A few swifts alternate short wingbeats with longer glides above the ridge.
  function birds() {
    const phase = (dayTime - 1.6) % 23
    if (phase < 0 || phase > 10 || landscape.skyTop > 321) return
    const startY = Math.max(284, landscape.skyTop)
    const duration = smallScreen.matches ? 5 : 7.5
    context.save()
    context.fillStyle = '#504436'
    for (let i = 0; i < 3; i++) {
      const progress = (phase - i * 0.85) / duration
      if (progress <= 0 || progress >= 1) continue
      const x = 417 - progress * (417 - landscape.skyLeft)
      const y = startY + (321 - startY) * progress + 5 * Math.sin(phase * 1.2 + i) + [0, 9, -6][i]
      const beat = Math.sin(phase * 17 + i * 3) * Math.max(0, Math.sin(phase * 2.7 + i))
      const size = (1 - progress * 0.35) * (1 - i * 0.12)
      context.save()
      context.translate(x, y)
      context.rotate(0.2 * Math.sin(phase * 1.5 + i))
      context.scale(size, size)
      context.globalAlpha = (1 - dusk) * 0.82 * Math.min(1, progress * 8, (1 - progress) * 6)
      context.beginPath()
      context.moveTo(-8, -2 + beat * 5)
      context.quadraticCurveTo(-4, -4 + beat * 2, 0, -0.5)
      context.quadraticCurveTo(4, -4 + beat * 2, 8, -2 + beat * 5)
      context.quadraticCurveTo(3, -2 + beat * 2, 0, 1.5)
      context.quadraticCurveTo(-3, -2 + beat * 2, -8, -2 + beat * 5)
      context.fill()
      context.restore()
    }
    context.restore()
  }

  function shootingStar() {
    const phase = (nightTime - 2.6) % 25
    if (phase <= 0 || phase >= 1.15) return
    const p = phase / 1.15
    // Angle the streak through the clear sky beside the introduction.
    const dx = Math.min(
      154,
      467 - landscape.skyLeft,
      ((467 - landscape.textRight) * 132) / Math.max(1, landscape.skyTop - 188),
    )
    if (dx < 35) return
    const x = 467 - dx * p
    const y = 188 + 132 * p
    const intensity = dusk * Math.sin(p * Math.PI) ** 1.5
    context.save()
    context.translate(x, y)
    context.rotate(Math.atan2(-132, dx))
    const length = Math.min(66, p * Math.hypot(dx, 132))
    const tail = context.createLinearGradient(0, 0, length, 0)
    tail.addColorStop(0, '#fff9dc')
    tail.addColorStop(0.3, '#bdeaff9e')
    tail.addColorStop(1, 'transparent')
    context.globalAlpha = intensity
    context.fillStyle = tail
    context.beginPath()
    context.moveTo(0, -1.1)
    context.lineTo(length, 0)
    context.lineTo(0, 1.1)
    context.fill()
    dab(silver, 0, 0, 7, 6, intensity * 0.75)
    dab(sunlight, 0, 0, 2, 2, intensity)
    context.restore()
  }

  // One butterfly visits the foxgloves, lavender and daisies, resting between flights.
  const flowers = [
    [447, 368], [599, 376], [802, 489], [533, 355],
  ]
  const antennae = new Path2D('M0 -4 Q1 -8 3 -9 M0 -4 Q-1 -8 -3 -9')
  const wing = new Path2D('M0 0 Q5 -10 12 -10 Q14 -5 8 0 C12 7 4 12 0 4Z')
  const veins = new Path2D('M0 1 L9 0 M1 0 L11 -7 M1 1 L7 6 M1 1 L4 8')
  const spots = new Path2D('M8 -6 L11 -8 L10 -5 Z M7 2 L9 2 L8 4 Z')
  function butterfly() {
    const leg = Math.floor(time / 9) % flowers.length
    const [x0, y0] = flowers[leg]
    const [x1, y1] = flowers[(leg + 1) % flowers.length]
    const p = Math.min(1, (time % 9) / 5.8)
    const travel = p * p * (3 - 2 * p)
    const lift = Math.sin(p * Math.PI)
    const x = x0 + (x1 - x0) * travel + lift * 10 * Math.sin(time * 4)
    const y = y0 + (y1 - y0) * travel - lift * (65 + 18 * Math.sin(time * 3) + 4 * Math.sin(time * 9))
    const flap = Math.sin(30 * time + 2 * Math.sin(time * 5))
    const spread = 0.57 + 0.4 * (lift * flap + (1 - lift) * Math.sin(time * 3))
    context.save()
    context.translate(x, y - 6)
    context.rotate(lift * (Math.sign(x1 - x0) * 0.85 + 0.3 * Math.sin(time * 4)))
    context.globalAlpha = 1 - dusk
    context.fillStyle = context.strokeStyle = '#392416'
    context.beginPath()
    context.ellipse(0, 0, 1, 5, 0, 0, 2 * Math.PI)
    context.fill()
    context.lineWidth = 0.6
    context.stroke(antennae)
    for (const side of [-1, 1]) {
      context.save()
      context.scale(side * spread, 1)
      context.fillStyle = '#ef9528'
      context.fill(wing)
      context.lineWidth = 1.6
      context.stroke(wing)
      context.lineWidth = 0.55
      context.stroke(veins)
      context.fillStyle = '#fff2bd'
      context.fill(spots)
      context.restore()
    }
    context.restore()
  }

  function render(stamp) {
    request = requestAnimationFrame(render)
    if (stamp - previous < 1000 / (smallScreen.matches ? 30 : 45)) return
    const dt = Math.min((stamp - previous) / 1000, 0.05)
    time += dt
    previous = stamp
    context.clearRect(0, 0, width, height)
    // Fade the wildlife with the painting, even if the switch is reversed mid-transition.
    const night = document.documentElement.dataset.scene === 'night'
    dusk = Math.max(0, Math.min(1, dusk + (night ? dt : -dt) / 1.05))
    dayTime = dusk < 1 ? dayTime + dt : 0
    nightTime = dusk > 0 ? nightTime + dt : 0

    context.save()
    context.translate(landscape.x, landscape.y)
    context.scale(landscape.sx, landscape.sy)
    cottage()
    river()
    if (nightTime) shootingStar()
    if (dayTime) {
      birds()
      butterfly()
    }
    context.restore()

    const mobile = smallScreen.matches
    for (const item of leaves) leaf(item, dt, mobile)
    for (const p of lights) {
      const t = time * 0.63 + p.phase
      const x = p.x * width + 17 * Math.sin(t + p.x * 8)
      const y =
        height -
        (0.02 + p.y * (p.x < 0.5 ? 0.31 : 0.67)) * (mobile ? width : height) +
        12 * Math.cos(t * 1.27)
      const pulse = (0.5 + 0.5 * Math.sin(t * 2 + p.y * 20)) ** 2
      context.fillStyle = 'rgba(255,244,160,' + pulse * (0.33 + dusk * 0.62) + ')'
      context.beginPath()
      context.arc(x, y, p.size, 0, Math.PI * 2)
      context.fill()
      if (dusk && pulse > 0.1) dab(sunlight, x, y, 6 * p.size, 6 * p.size, pulse * dusk * 0.6)
    }
  }
  function sync() {
    cancelAnimationFrame(request)
    if (visible && !document.hidden && !reduced.matches) {
      resize()
      dusk = Number(document.documentElement.dataset.scene === 'night')
      previous = performance.now()
      request = requestAnimationFrame(render)
    } else {
      canvas.width = canvas.height = 0
    }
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
