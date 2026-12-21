// ODrive intro: "Drive" slams in, the tyre slams in at the same speed and jams it,
// pulls back, then launches hard to the right while zooming out.
const clamp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
const lerp = (a, b, t) => a + (b - a) * t

const WC = { x: 311, y: 512 } // wheel centre in logo space
const R = 85 // rim radius, links spin speed to travel speed
const T = { textIn: 240 } // ms the flash takes, the tyre uses the same speed
const BACK = 60 // how far it pulls back before launching
const ZOOM = 0 // no zoom, it just speeds out

function play(parts, svg, onDone) {
  const rect = svg.getBoundingClientRect()
  const unit = rect.width / 900
  const vw = window.innerWidth
  const wheelEntry = -(377 + (rect.left + 60) / unit)
  const textEntry = -(875 + (rect.left + 60) / unit)
  const exitOff = (vw + 80 - rect.left) / unit

  const speed = -textEntry / T.textIn // units per ms, same for both
  const wheelStart = T.textIn + 60
  const hit = wheelStart + -wheelEntry / speed
  const rev = hit + 450
  const go = rev + 300
  const end = go + 800

  let angle = 0, last = performance.now(), start = last, raf, done = false

  const frame = (now) => {
    const t = now - start
    const dt = now - last
    last = now

    // 1. "Drive" flashes in: constant speed, hard stop, then a jolt
    const tq = clamp(t, 0, T.textIn)
    const landed = t > T.textIn ? t - T.textIn : 0
    const jolt = 16 * Math.exp(-landed / 80) * Math.sin(landed * 0.1)
    const textX = textEntry * (1 - tq) + jolt
    const textSkew = -24 * (1 - tq)
    const stretch = 1 + 0.4 * (1 - tq)

    // 2. tyre flashes in at the same speed, hard stop on the D
    const wq = clamp(t, wheelStart, hit)
    const wheelX = wheelEntry * (1 - wq)
    const wheelStretch = 1 + 0.35 * (1 - wq) * (t > wheelStart ? 1 : 0)

    // 3. impact: D squashes, wave runs into "rive"
    const hq = clamp(t, hit, rev)
    const bumpOf = (q) => Math.sin(Math.PI * Math.min(q * 1.6, 1)) * (1 - q)
    const bump = bumpOf(hq)
    const late = bumpOf(clamp(hq - 0.12, 0, 1))
    const kick = 20 * late
    const recoil = kick + 10 * bump // tyre stays tight against the D

    // 4. snap back, then launch hard and zoom out
    const pb = clamp(t, rev, rev + 120)
    const eq = clamp(t, go, end)
    const stageX = -BACK * pb + (exitOff + BACK) * eq * eq
    const stageSpeed = ((exitOff + BACK) * 2 * eq) / (end - go)
    const zoom = 1 - ZOOM * eq * eq

    // spin speed in deg per ms
    let w = (speed / R) * 57.3
    if (t >= hit) w = lerp(0.55, 1.7, hq) + 0.1 * Math.sin(t * 0.03)
    if (t >= rev) w = 1.7 + (stageSpeed / R) * 57.3
    angle += w * dt
    const blur = Math.min(1, w / 0.9)

    const sqW = 1 - 0.06 * bump + 0.03 * Math.sin(t * 0.05) * pb
    const sqH = 1 + 0.05 * bump
    const sqD = 1 - 0.13 * bump
    const sqR = 1 - 0.05 * late
    const skewT = `translate(925 590) scale(${stretch} 1) translate(-925 -590) translate(429 590) skewX(${textSkew}) translate(-429 -590)`
    const shake = t > hit ? Math.sin(t * 0.09) * (1.4 * (1 - eq) + 1.2 * pb * (1 - eq)) : 0
    const skew = -14 * eq * eq

    parts.stage.setAttribute('transform', `translate(${stageX} 0) translate(500 512) scale(${zoom}) translate(-500 -512) translate(${WC.x} ${WC.y}) skewX(${skew}) translate(${-WC.x} ${-WC.y})`)
    parts.wheel.setAttribute('transform', `translate(${wheelX + recoil} ${shake}) translate(427 0) scale(${wheelStretch} 1) translate(-427 0) translate(${WC.x} ${WC.y + 110}) scale(${sqW} ${sqH}) translate(${-WC.x} ${-(WC.y + 110)})`)
    parts.textD.setAttribute('transform', `translate(${textX + kick} 0) ${skewT} translate(557 590) scale(${sqD} ${1 + 0.06 * bump}) translate(-557 -590)`)
    parts.textR.setAttribute('transform', `translate(${textX + kick} 0) ${skewT} translate(557 590) scale(${sqR} ${1 + 0.03 * late}) translate(-557 -590)`)
    parts.spin.setAttribute('transform', `rotate(${angle})`)
    parts.ghost1.setAttribute('transform', `rotate(${angle - 16})`)
    parts.ghost2.setAttribute('transform', `rotate(${angle - 32})`)
    parts.blur.setAttribute('opacity', (blur * 0.55).toFixed(3))
    parts.spin.setAttribute('opacity', (1 - blur * 0.45).toFixed(3))
    parts.streaks.setAttribute('opacity', Math.min(1, (t > wheelStart ? 0.25 : 0) + eq * 1.2).toFixed(3))
    parts.streaks.setAttribute('transform', `translate(${wheelX + recoil - 60 * eq} 0) scale(${1 + eq * 2.2} 1)`)

    if (t > end - 350 && !done) { done = true; onDone() }
    if (t < end) raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(raf)
}
