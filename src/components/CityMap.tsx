import { useMemo } from 'react'

// A procedural dark city map: a jittered grid of junctions joined by
// slightly curved streets, plus a few bolder arterial roads.

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const VW = 300
const VH = 140

export default function CityMap({ seed = 7 }: { seed?: number }) {
  const { streets, arterials } = useMemo(() => {
    const r = rng(seed)
    const cols = 11
    const rows = 6
    const pts: [number, number][][] = []
    for (let j = 0; j <= rows; j++) {
      const row: [number, number][] = []
      for (let i = 0; i <= cols; i++) {
        row.push([
          (i / cols) * VW + (r() - 0.5) * 22,
          (j / rows) * VH + (r() - 0.5) * 20,
        ])
      }
      pts.push(row)
    }
    const curve = (a: [number, number], b: [number, number]) => {
      const mx = (a[0] + b[0]) / 2 + (r() - 0.5) * 10
      const my = (a[1] + b[1]) / 2 + (r() - 0.5) * 10
      return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`
    }
    const s: string[] = []
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        if (i < cols && r() > 0.12) s.push(curve(pts[j][i], pts[j][i + 1]))
        if (j < rows && r() > 0.12) s.push(curve(pts[j][i], pts[j + 1][i]))
        if (i < cols && j < rows && r() > 0.72) s.push(curve(pts[j][i], pts[j + 1][i + 1]))
      }
    }
    // ring-road style arterials
    const a: string[] = [
      `M-10 ${VH * 0.62} C ${VW * 0.3} ${VH * 0.2}, ${VW * 0.6} ${VH * 0.95}, ${VW + 10} ${VH * 0.35}`,
      `M${VW * 0.35} -10 C ${VW * 0.5} ${VH * 0.4}, ${VW * 0.62} ${VH * 0.6}, ${VW * 0.58} ${VH + 10}`,
    ]
    return { streets: s, arterials: a }
  }, [seed])

  return (
    <svg className="city-map" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="mapFade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="mapMask">
          <rect width={VW} height={VH} fill="url(#mapFade)" />
        </mask>
        <radialGradient id="pinGlow">
          <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g mask="url(#mapMask)">
        <g fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9">
          {streets.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        <g fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.6">
          {arterials.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        <circle className="map-pulse" cx={VW * 0.72} cy={VH * 0.5} r="26" fill="url(#pinGlow)" />
        <circle cx={VW * 0.72} cy={VH * 0.5} r="6" fill="#fff" />
      </g>
    </svg>
  )
}
