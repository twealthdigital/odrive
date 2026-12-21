// ODrive intro: "Drive" dashes in, the tyre dashes in and jams it, then accelerates and drives it away.
const clamp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
const out3 = (t) => 1 - Math.pow(1 - t, 3)
const out4 = (t) => 1 - Math.pow(1 - t, 4)
const in2 = (t) => t * t
const in3 = (t) => t * t * t
const lerp = (a, b, t) => a + (b - a) * t

const WC = { x: 311, y: 512 } // wheel centre in logo space
const R = 85 // rim radius, links spin speed to travel speed
// all times in ms
const T = { textIn: 240, wheelStart: 120, hit: 640, rev: 1300, exit: 3000 }

function play(parts, svg, onDone) {
  const rect = svg.getBoundingClientRect()
  const unit = rect.width / 900
  const vw = window.innerWidth
  const wheelEntry = -(377 + (rect.left + 60) / unit)
  const textEntry = -(875 + (rect.left + 60) / unit)
  const exitOff = (vw + 80 - rect.left) / unit

  let angle = 0, last = performance.now(), start = last, raf, done = false

  const frame = (now) => {
    const t = now - start
    const dt = now - last
    last = now

    // 1. "Drive" dashes in from the left and settles
    const tq = clamp(t, 0, T.textIn)
    const landed = t > T.textIn ? t - T.textIn : 0
    const jolt = 16 * Math.exp(-landed / 80) * Math.sin(landed * 0.1) * (landed > 0 ? 1 : 0) // hard stop, then it vibrates
    const textX = textEntry * (1 - tq) + jolt
    const textSkew = -24 * (1 - tq)
    const stretch = 1 + 0.4 * (1 - tq)

    // 2. tyre dashes in, getting faster until it jams into the text
    const wq = clamp(t, T.wheelStart, T.hit)
    const wheelX = wheelEntry * (1 - in2(wq))
    const wheelSpeed = (-wheelEntry * 2 * wq) / (T.hit - T.wheelStart) // units per ms

    // 3. impact: squash, recoil and the text gets kicked forward
    const hq = clamp(t, T.hit, T.rev)
    const bumpOf = (q) => Math.sin(Math.PI * Math.min(q * 1.6, 1)) * (1 - q)
    const bump = bumpOf(hq) // tyre rams the D
    const late = bumpOf(clamp(hq - 0.12, 0, 1)) // wave travels on into "rive"
    const kick = 26 * late
    const recoil = 14 * bump - 8 * late

    // 4. lean back, then accelerate away pushing "Drive"
    const lean = Math.sin((Math.PI / 2) * clamp(t, 800, 1300))
    const eq = clamp(t, T.rev, T.exit)
    const stageX = -22 * lean + (exitOff + 22) * in3(eq)
    const stageSpeed = ((exitOff + 22) * 3 * eq * eq) / (T.exit - T.rev)

    // spin speed in deg per ms
    let w = (wheelSpeed / R) * 57.3
    if (t >= T.hit) w = lerp(0.55, 1.7, clamp(t, T.hit, T.rev)) + 0.1 * Math.sin(t * 0.03)
    if (t >= T.rev) w = 1.7 + (stageSpeed / R) * 57.3
    angle += w * dt
    const blur = Math.min(1, w / 0.9)

    const sqW = 1 - 0.06 * bump + 0.03 * Math.sin(t * 0.05) * lean
    const sqH = 1 + 0.05 * bump
    const sqD = 1 - 0.13 * bump // D body squashes against the tyre
    const sqR = 1 - 0.05 * late
    const skewT = `translate(925 590) scale(${stretch} 1) translate(-925 -590) translate(429 590) skewX(${textSkew}) translate(-429 -590)`
    const shake = t > T.hit ? Math.sin(t * 0.09) * (1.4 * (1 - eq) + eq * 0.8) : 0
    const skew = -14 * in2(eq)

    parts.stage.setAttribute('transform', `translate(${stageX} 0) translate(${WC.x} ${WC.y}) skewX(${skew}) translate(${-WC.x} ${-WC.y})`)
    parts.wheel.setAttribute('transform', `translate(${wheelX + recoil} ${shake}) translate(${WC.x} ${WC.y + 110}) scale(${sqW} ${sqH}) translate(${-WC.x} ${-(WC.y + 110)})`)
    parts.textD.setAttribute('transform', `translate(${textX + kick} 0) ${skewT} translate(557 590) scale(${sqD} ${1 + 0.06 * bump}) translate(-557 -590)`)
    parts.textR.setAttribute('transform', `translate(${textX + kick} 0) ${skewT} translate(557 590) scale(${sqR} ${1 + 0.03 * late}) translate(-557 -590)`)
    parts.spin.setAttribute('transform', `rotate(${angle})`)
    parts.ghost1.setAttribute('transform', `rotate(${angle - 16})`)
    parts.ghost2.setAttribute('transform', `rotate(${angle - 32})`)
    parts.blur.setAttribute('opacity', (blur * 0.55).toFixed(3))
    parts.spin.setAttribute('opacity', (1 - blur * 0.45).toFixed(3))
    parts.streaks.setAttribute('opacity', Math.min(1, (t > T.wheelStart ? 0.25 : 0) + eq * 1.2).toFixed(3))
    parts.streaks.setAttribute('transform', `translate(${wheelX + recoil - 60 * eq} 0) scale(${1 + eq * 2.2} 1)`)

    if (t > T.exit - 450 && !done) { done = true; onDone() }
    if (t < T.exit) raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(raf)
}
