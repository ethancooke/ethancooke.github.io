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

// Opt-in ambience generated locally. Filtered wind and short, randomized birdsong.
;(() => {
  const button = document.getElementById('audio')
  if (!window.AudioContext) {
    button.hidden = true
    button.style.display = 'none'
    return
  }
  let audio,
    master,
    timer,
    active = false
  function initialize() {
    audio = new AudioContext()
    master = audio.createGain()
    master.gain.value = 0
    master.connect(audio.destination)
    const buffer = audio.createBuffer(1, audio.sampleRate * 9, audio.sampleRate)
    const data = buffer.getChannelData(0)
    let wind = 0
    for (let i = 0; i < data.length; i++) {
      wind = wind * 0.977 + (Math.random() - 0.5) * 0.13
      data[i] = wind * Math.min(1, i / 900, (data.length - i) / 900)
    }
    const source = audio.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const filter = audio.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 650
    const lfo = audio.createOscillator()
    const depth = audio.createGain()
    depth.gain.value = 360
    lfo.frequency.value = 0.117
    lfo.connect(depth).connect(filter.frequency)
    lfo.start()
    source.connect(filter).connect(master)
    source.start()
  }
  function call() {
    const night = document.documentElement.dataset.scene === 'night'
    const pitch = (night ? 880 : 2200) + Math.random() * (night ? 120 : 600)
    const pattern = night ? [1, 0.76] : [1, 1.25, 1.07, 1.14]
    pattern.forEach((note, index) => {
      const start = audio.currentTime + 0.22 + index * (night ? 0.44 : 0.157)
      const end = start + (night ? 0.32 : 0.135)
      const tone = audio.createOscillator()
      const level = audio.createGain()
      tone.frequency.setValueAtTime(pitch * note, start)
      tone.frequency.exponentialRampToValueAtTime(
        pitch * note * (night ? 0.85 : 1.31),
        start + (end - start) * 0.55,
      )
      tone.frequency.linearRampToValueAtTime(pitch * note * 0.94, end)
      level.gain.setValueAtTime(0.00001, start)
      level.gain.exponentialRampToValueAtTime(0.049, start + 0.034)
      level.gain.exponentialRampToValueAtTime(0.00001, end)
      tone.connect(level).connect(master)
      tone.start(start)
      tone.stop(end)
    })
    timer = setTimeout(call, 5200 + Math.random() * 7000)
  }
  button.onclick = async () => {
    if (!audio) initialize()
    active = !active
    clearTimeout(timer)
    if (active) {
      await audio.resume()
      if (!active) return
      call()
    } else timer = setTimeout(() => audio.suspend(), 500)
    master.gain.setTargetAtTime(active ? 0.19 : 0, audio.currentTime, 0.085)
    button.setAttribute('aria-pressed', String(active))
    button.title = active ? 'Mute nature sounds' : 'Play nature sounds'
    button.setAttribute('aria-label', button.title)
  }
})()
