import { useState } from 'react'
import { motion } from 'motion/react'
import { FaGithub, FaLinkedin, FaKaggle, FaMedium } from 'react-icons/fa6'
import { SiLeetcode } from 'react-icons/si'
import { HiOutlineMail } from 'react-icons/hi'
import type { IconType } from 'react-icons'
import type { Social, SocialKey } from '../data/profile'

const ICONS: Record<SocialKey, IconType> = {
  github: FaGithub,
  linkedin: FaLinkedin,
  kaggle: FaKaggle,
  leetcode: SiLeetcode,
  medium: FaMedium,
  email: HiOutlineMail,
}

// Pointy-top honeycomb
const R = 50 // circumradius
const W = Math.sqrt(3) * R
const VB_W = 360
const VB_H = 330
const CX = VB_W / 2
const CY = VB_H / 2

function hexPoints(cx: number, cy: number, r: number) {
  const pts: string[] = []
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 90)
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

// Positions for the six socials + centre, matching the reference layout
const SLOTS: [number, number][] = [
  [-W / 2, -1.5 * R],
  [W / 2, -1.5 * R],
  [-W, 0],
  [W, 0],
  [-W / 2, 1.5 * R],
  [W / 2, 1.5 * R],
]

// Background honeycomb lines that fade out toward the edges
const GRID: [number, number][] = (() => {
  const out: [number, number][] = []
  for (let row = -3; row <= 3; row++) {
    for (let col = -4; col <= 4; col++) {
      const x = col * W + (Math.abs(row) % 2 ? W / 2 : 0)
      const y = row * 1.5 * R
      out.push([x, y])
    }
  }
  return out
})()

interface Props {
  socials: Social[]
  status: string
}

export default function SocialHex({ socials, status }: Props) {
  const [hover, setHover] = useState<number | null>(null)

  const cells = [
    ...socials.slice(0, 6).map((s, i) => ({ ...s, pos: SLOTS[i], center: false })),
    { key: 'status' as const, label: status, href: '#', pos: [0, 0] as [number, number], center: true },
  ]

  return (
    <svg className="hex" viewBox={`0 0 ${VB_W} ${VB_H}`} role="list" aria-label="Social links">
      <defs>
        <radialGradient id="hexFade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="60%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="hexMask">
          <rect width={VB_W} height={VB_H} fill="url(#hexFade)" />
        </mask>
        <linearGradient id="orb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3ddc84" />
          <stop offset="35%" stopColor="#2f6bff" />
          <stop offset="70%" stopColor="#b44dff" />
          <stop offset="100%" stopColor="#ff4f8b" />
        </linearGradient>
        <filter id="hexShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.6" />
        </filter>
      </defs>

      <g mask="url(#hexMask)" className="hex-grid">
        {GRID.map(([x, y], i) => (
          <polygon key={i} points={hexPoints(CX + x, CY + y, R)} />
        ))}
      </g>

      {cells.map((c, i) => {
        const Icon = c.center ? null : ICONS[c.key as SocialKey]
        const active = hover === i
        const [x, y] = c.pos
        return (
          <motion.a
            key={c.key}
            href={c.href}
            target={c.href.startsWith('http') ? '_blank' : undefined}
            rel="noreferrer"
            aria-label={c.label}
            role="listitem"
            className={`hex-cell${active ? ' is-active' : ''}${c.center ? ' is-center' : ''}`}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover((h) => (h === i ? null : h))}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            onClick={c.center ? (e) => e.preventDefault() : undefined}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.0 + (c.center ? 0 : 0.08 * (i + 1)), type: 'spring', stiffness: 260, damping: 20 }}
            style={{ transformOrigin: `${CX + x}px ${CY + y}px`, transformBox: 'view-box' }}
          >
            <g transform={`translate(${CX + x} ${CY + y})`}>
              <g className="hex-lift">
                <polygon className="hex-bg" points={hexPoints(0, 0, R - 1)} filter="url(#hexShadow)" />
                <g className="hex-icon">
                  {c.center ? (
                    <g className="orb">
                      <circle r="14" fill="url(#orb)" />
                      <circle r="14" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                      <ellipse cx="-4" cy="-6" rx="6" ry="3.5" fill="rgba(255,255,255,0.35)" />
                    </g>
                  ) : (
                    Icon && <Icon x={-12} y={-12} size={24} />
                  )}
                </g>
                <text className="hex-label" y={c.center ? 30 : 30} textAnchor="middle">
                  {c.label}
                </text>
              </g>
            </g>
          </motion.a>
        )
      })}
    </svg>
  )
}
