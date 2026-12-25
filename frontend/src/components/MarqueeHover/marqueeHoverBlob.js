const BLOB_POINTS = 8

/** Closed smooth blob path centered at (cx, cy), morphing with time. */
export function blobPath(cx, cy, time, radiusScale = 1) {
  const base = 96 * radiusScale
  const pts = []

  for (let i = 0; i < BLOB_POINTS; i += 1) {
    const angle = (i / BLOB_POINTS) * Math.PI * 2 - Math.PI * 0.5
    const wobble =
      Math.sin(time * 0.0028 + i * 1.65) * (28 * radiusScale) +
      Math.cos(time * 0.0021 + i * 2.35) * (20 * radiusScale) +
      Math.sin(time * 0.0036 + i * 0.85) * (12 * radiusScale)
    const r = base + wobble
    pts.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r * 1.06,
    })
  }

  const [first, ...rest] = pts
  let d = `M ${first.x.toFixed(2)} ${first.y.toFixed(2)}`

  for (let i = 0; i < rest.length; i += 1) {
    const p0 = rest[i]
    const p1 = rest[(i + 1) % rest.length]
    const mx = (p0.x + p1.x) / 2
    const my = (p0.y + p1.y) / 2
    d += ` Q ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`
  }

  const last = rest[rest.length - 1]
  const mx0 = (last.x + first.x) / 2
  const my0 = (last.y + first.y) / 2
  d += ` Q ${last.x.toFixed(2)} ${last.y.toFixed(2)} ${mx0.toFixed(2)} ${my0.toFixed(2)} Z`

  return d
}