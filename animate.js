// Timeline for the ODrive intro. One rAF loop drives everything straight on the DOM (no React re-renders).
const clamp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
const out3 = (t) => 1 - Math.pow(1 - t, 3)
const outExp = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))
const in2 = (t) => t * t
const in3 = (t) => t * t * t
const lerp = (a, b, t) => a + (b - a) * t

const WC = { x: 311, y: 512 } // wheel centre in logo space
const R = 85 // rim radius in logo units, links spin speed to travel speed
const T = { enter: 1200, rev: 2600, pump: 3350, exit: 4900 }

function play(parts, svg, onDone) {
  const rect = svg.getBoundingClientRect()
  const unit = rect.width / 900
  const vw = window.innerWidth
  const entry = -(377 + (rect.left + 60) / unit)
  const exitOff = (vw + 80 - rect.left) / unit
  const textStart = -620

  let angle = 0, last = performance.now(), start = last, raf, done = false

  const frame = (now) => {
    const t = now - start
    const dt = now - last
    last = now

    // wheel entry
    const eq = clamp(t, 0, T.enter)
    const wheelX = entry * (1 - out3(eq))
    const entrySpeed = (-entry * 3 * Math.pow(1 - eq, 2)) / T.enter // units per ms

    // revving, pump and launch
    const revQ = clamp(t, T.enter, T.rev)
    const pumpQ = clamp(t, T.rev, T.pump)
    const exitQ = clamp(t, T.pump, T.exit)

    // stage offset: lean back, then launch
    let stageX = -28 * Math.sin((Math.PI / 2) * pumpQ)
    stageX += (exitOff + 28) * in3(exitQ)
    const stageSpeed = (exitOff + 28) * 3 * Math.pow(exitQ, 2) / (T.exit - T.pump)

    // spin speed in deg per ms
    let w = (entrySpeed / R) * 57.3
    if (t >= T.enter) w = lerp(0.25, 1.1, in2(revQ))
    if (t >= T.rev) w = lerp(1.1, 1.7, pumpQ) + 0.12 * Math.sin(pumpQ * 18)
    if (t >= T.pump) w = 1.7 + (stageSpeed / R) * 57.3
    angle += w * dt
    const blur = Math.min(1, w / 0.9)

    // "Drive" slides out from behind the tyre
    const textQ = clamp(t, 1500, 2700)
    const textX = textStart * (1 - outExp(textQ))
    const textSkew = -12 * (1 - out3(textQ))

    // pumping: squash and shake while revving
    const pump = Math.sin(pumpQ * Math.PI * 3) * Math.sin(pumpQ * Math.PI)
    const sx = 1 + 0.05 * pump + 0.03 * Math.sin(revQ * 20) * revQ
    const sy = 1 - 0.035 * pump
    const shake = (t > T.enter ? 1 : 0) * (revQ * 0.8 + pumpQ * 1.2) * Math.sin(t * 0.09)
    const skew = -14 * in2(exitQ)

    parts.stage.setAttribute('transform', `translate(${stageX} 0) translate(${WC.x} ${WC.y}) skewX(${skew}) translate(${-WC.x} ${-WC.y})`)
    parts.wheel.setAttribute('transform', `translate(${wheelX} ${shake}) translate(${WC.x} ${WC.y + 110}) scale(${sx} ${sy}) translate(${-WC.x} ${-(WC.y + 110)})`)
    parts.text.setAttribute('transform', `translate(${textX} 0) translate(429 590) skewX(${textSkew}) scale(${sx} ${sy}) translate(-429 -590)`)
    parts.spin.setAttribute('transform', `rotate(${angle})`)
    parts.ghost1.setAttribute('transform', `rotate(${angle - 16})`)
    parts.ghost2.setAttribute('transform', `rotate(${angle - 32})`)
    parts.blur.setAttribute('opacity', (blur * 0.55).toFixed(3))
    parts.spin.setAttribute('opacity', (1 - blur * 0.45).toFixed(3))
    parts.streaks.setAttribute('opacity', Math.min(1, (t > 2800 ? 0.4 : 0) + exitQ * 1.2).toFixed(3))
    parts.streaks.setAttribute('transform', `translate(${-60 * exitQ} 0) scale(${1 + exitQ * 2.2} 1)`)

    if (t > T.exit - 450 && !done) { done = true; onDone() }
    if (t < T.exit) raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(raf)
}
