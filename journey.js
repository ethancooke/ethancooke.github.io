// Coordinates use the same viewBoxes as the two illustrated career routes.
;(() => {
  const map = document.querySelector('.journey')
  const canvas = map.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx || !window.ResizeObserver || !window.IntersectionObserver) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const portrait = matchMedia('(max-width: 760px)')
  const layouts = {
    landscape: {
      route: '#overland',
      lastLeg: 377.47,
      // Separate reaches keep the current behind the stone bridge.
      reaches: [
        'M1028 159 C1018 171 937 180 940 197 S985 221 870 243 S773 299 831 314 S955 364 871 394',
        'M860 436 C876 480 756 477 779 534 S989 567 982 640 S799 692 788 750 Q804 783 816 810',
      ],
      windows: [
        [145, 155], [203, 143], [243, 124], [282, 157], [121, 205],
        [470, 340], [207, 605], [301, 504], [382, 637], [293, 692],
        [1231, 662], [1263, 661], [1601, 451], [1626, 198], [1662, 140], [1711, 124],
      ],
      // Hoist x/y, pennant length and a clear strip of nearby sky.
      flags: [
        [1725, 15, 80, 1636], [1632, 61, 39, 1580],
        [1521, 121, 34, 1475], [1825, 84, 41, 1868],
      ],
    },
    portrait: {
      route: '#valley',
      lastLeg: 113.85,
      reaches: [
        'M866 1028 C735 1030 805 1085 675 1074 C597 1066 603 1112 514 1096',
        'M435 1102 Q414 1095 387 1101',
        'M315 1084 C262 1081 190 1131 114 1098 S84 1081 0 1052',
      ],
      windows: [
        [103, 124], [147, 136], [205, 67], [199, 193], [259, 160],
        [608, 520], [657, 536], [706, 492], [746, 499], [784, 500], [684, 573],
        [657, 1629], [684, 1594], [729, 1560], [752, 1616],
      ],
      flags: [
        [726, 1496, 62, 653], [655, 1533, 33, 614],
        [583, 1567, 29, 546], [795, 1549, 37, 748],
      ],
    },
  }

  // Cache the curves once per orientation. The last stretch follows the actual SVG
  // trail from Skydance, so the highlight never cuts across a switchback.
  function sample(path, distance = path.getTotalLength()) {
    const start = path.getTotalLength() - distance
    const steps = Math.ceil(distance / 2)
    return Array.from({ length: steps + 1 }, (_, i) =>
      path.getPointAtLength(start + (distance * i) / steps),
    )
  }
  function pointAt(points, progress) {
    const index = progress * (points.length - 1)
    const i = Math.floor(index)
    const a = points[i]
    const b = points[i + 1] || a
    return { x: a.x + (b.x - a.x) * (index - i), y: a.y + (b.y - a.y) * (index - i) }
  }
  function prepare(layout) {
    const road = map.querySelector(layout.route)
    const { width, height } = road.ownerSVGElement.viewBox.baseVal
    const water = layout.reaches.map((d) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      path.setAttribute('d', d)
      return sample(path)
    })
    return { ...layout, width, height, water, trail: sample(road, layout.lastLeg) }
  }

  let art, picture, frame, previous
  let visible = false
  let time = 0
  let night = document.documentElement.dataset.scene === 'night'
  let darkness = Number(night)
  let lastSwitch = -1

  function resize() {
    const layout = portrait.matches ? layouts.portrait : layouts.landscape
    if (art?.route !== layout.route) art = prepare(layout)
    art.unitsPerPixel = art.width / canvas.clientWidth
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(canvas.clientWidth * scale)
    canvas.height = Math.round(canvas.clientHeight * scale)
    ctx.setTransform(canvas.width / art.width, 0, 0, canvas.height / art.height, 0, 0)
  }

  function brush(color) {
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, 'transparent')
    return gradient
  }
  const amber = brush('#ffad27')
  const gold = brush('#ffde7a')
  const foam = brush('#fffde1')
  const moon = brush('#96f8ff')
  function glow(color, x, y, w, h, opacity) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(w, h)
    ctx.fillStyle = color
    ctx.globalAlpha = opacity
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }

  function river() {
    for (const reach of art.water) {
      const count = Math.ceil(reach.length / 7)
      for (let i = 0; i < count; i++) {
        const speed = 6 + (i % 5) * 0.65
        const u = (i / count + (time * speed) / reach.length) % 1
        const wave = time * 1.8 + i * 7.9
        const ripple = (0.5 + Math.sin(wave) * 0.5) ** 2
        const opacity = ripple * Math.min(1, 12 * u, 12 * (1 - u))
        if (opacity < 0.04) continue
        const point = pointAt(reach, u)
        const x = point.x + 4 * Math.sin(i * 1.7)
        const y = point.y + 2.4 * Math.cos(i * 2.4)
        glow(darkness > 0.5 ? moon : foam, x, y, 9 + 6 * ripple, 2.4, opacity * 0.8)
        glow(foam, x + 3 * Math.sin(wave), y, 5, 1.25, opacity)
      }
    }
  }

  function lights() {
    if (!darkness) return
    for (const [x, y] of art.windows) {
      const t = time + x
      const flame = 0.51 + 0.23 * Math.sin(t * 2.1) + 0.15 * Math.sin(t * 4.7) + 0.09 * Math.cos(t * 9)
      const strength = darkness * flame
      glow(amber, x, y, 15, 13, strength * 0.7)
      glow(foam, x, y, 4, 6, strength)
    }
  }

  function pennants() {
    // Leave the painted flags intact while the two backgrounds crossfade.
    if (time - lastSwitch < 0.5) return
    const sx = picture.naturalWidth / art.width
    const sy = picture.naturalHeight / art.height
    for (const [x, y, length, sky] of art.flags) {
      const h = length * 0.14 + 2
      const w = length + 3
      const top = y - 3
      const patchHeight = h * 2 + 4
      ctx.drawImage(picture, sky * sx, top * sy, w * sx, patchHeight * sy, x, top, w, patchHeight)

      // The cloth stays pinned to its pole. Folds travel outward, catching light
      // along their crests, and the two tips move most in a gust.
      const wind = time * 3.3 + 0.6 * Math.sin(time * 1.7) - x / 80
      const gust = 0.46 + 0.12 * Math.sin(time * 1.4)
      const tone = ctx.createLinearGradient(x, y, x + length, y)
      const edge = (u) =>
        y + h * (0.65 * u + gust * u * Math.sin(10 * u - wind) + 0.13 * Math.sin(18 * u - wind) * u)
      ctx.beginPath()
      for (let i = 0; i <= 20; i++) {
        const u = i / 20
        const light = (night ? 46 : 57) + Math.cos(10 * u - wind) * 13
        tone.addColorStop(u, 'hsl(23 62% ' + light + '%)')
        ctx.lineTo(x + u * length, edge(u))
      }
      ctx.lineTo(x + length * 0.76, edge(0.76) + h * 0.35)
      for (let i = 19; i >= 0; i--) {
        const u = i / 20
        ctx.lineTo(x + u * length, edge(u) + h * (1 - 0.33 * u))
      }
      ctx.closePath()
      ctx.fillStyle = tone
      ctx.fill()
      ctx.lineWidth = 1
      ctx.strokeStyle = night ? '#ffda938c' : '#693318'
      ctx.stroke()
    }
  }

  function onward() {
    // The first pulse follows the initial 3.6s ink animation.
    const phase = (time - 3.8) % 9
    if (phase < 0 || phase > 3.5) return
    const start = art.trail[0]
    if (phase < 1.8) {
      const p = phase / 1.8
      const radius = (12 + p * 26) * art.unitsPerPixel
      const alpha = Math.sin(Math.PI * p) * (1 - p)
      glow(amber, start.x, start.y, radius, radius, alpha)
      ctx.beginPath()
      ctx.arc(start.x, start.y, radius * 0.77, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255,190,70,' + alpha + ')'
      ctx.lineWidth = 2
      ctx.stroke()
    }
    const p = (phase - 0.5) / 3
    if (p < 0 || p > 1) return
    for (let i = 0; i < 8; i++) {
      const u = p - i * 0.022
      if (u < 0) break
      const { x, y } = pointAt(art.trail, u)
      const alpha = Math.sin(p * Math.PI) * (1 - i / 8)
      glow(night ? gold : amber, x, y, 14, 14, alpha * 0.55)
      glow(foam, x, y, 5, 5, alpha)
    }
  }

  function render(now) {
    frame = requestAnimationFrame(render)
    if (now - previous < 1000 / 30) return
    const dt = Math.min((now - previous) / 1000, 0.08)
    previous = now
    time += dt
    const isNight = document.documentElement.dataset.scene === 'night'
    if (isNight !== night || !picture) {
      if (isNight !== night) lastSwitch = time
      night = isNight
      picture = map.querySelector(night ? '.night img' : '.day img')
    }
    darkness = Math.max(0, Math.min(1, darkness + (night ? dt : -dt) * 2))
    ctx.clearRect(0, 0, art.width, art.height)
    if (!picture?.naturalWidth) return
    river()
    lights()
    pennants()
    onward()
  }

  function sync() {
    cancelAnimationFrame(frame)
    if (visible && !document.hidden && !reduced.matches) {
      resize()
      darkness = Number(document.documentElement.dataset.scene === 'night')
      previous = performance.now()
      frame = requestAnimationFrame(render)
    } else {
      canvas.width = canvas.height = 0
    }
  }
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  new ResizeObserver(() => {
    if (visible && !document.hidden && !reduced.matches) resize()
  }).observe(map)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(map)
})()
