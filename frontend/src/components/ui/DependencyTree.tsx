/**
 * DependencyTree — renders a displaCy-style dependency arc diagram.
 *
 * Layout:
 *   • Tokens are laid out in a horizontal row at the bottom.
 *   • Dependency arcs are drawn as SVG quadratic Bézier curves above the tokens.
 *   • Arc height is proportional to the distance between the two tokens,
 *     so overlapping arcs are spread across different heights.
 *   • POS tags are shown below each token text in a contrasting colour.
 */

import type { TokenResponse, TokenResult } from '../../types'

type AnyToken = TokenResponse | TokenResult

// ─── POS colour theme ─────────────────────────────────────────────────────────
const POS_COLORS: Record<string, string> = {
  NOUN:  '#3b82f6',   // blue-500
  PROPN: '#8b5cf6',   // violet-500
  VERB:  '#10b981',   // emerald-500
  AUX:   '#059669',   // emerald-600
  ADJ:   '#f59e0b',   // amber-500
  ADV:   '#d97706',   // amber-600
  DET:   '#6b7280',   // gray-500
  ADP:   '#9ca3af',   // gray-400
  PRON:  '#60a5fa',   // blue-400
  CCONJ: '#9ca3af',
  SCONJ: '#6b7280',
  PART:  '#9ca3af',
  NUM:   '#a78bfa',   // violet-400
  PUNCT: '#d1d5db',   // gray-300
  INTJ:  '#ef4444',   // red-500
  X:     '#d1d5db',
}

function posColor(pos: string): string {
  return POS_COLORS[pos] ?? '#9ca3af'
}

// ─── Layout constants ─────────────────────────────────────────────────────────
const TOKEN_H_PAD   = 18   // horizontal space on each side of a token box
const TOKEN_V_PAD   = 6    // vertical padding inside token box
const FONT_SIZE     = 13   // token text font size (px)
const POS_FONT_SIZE = 11   // POS tag font size (px)
const TOKEN_HEIGHT  = FONT_SIZE + POS_FONT_SIZE + TOKEN_V_PAD * 3 + 4
const ARC_MIN_H     = 24   // minimum arc apex height
const ARC_H_FACTOR  = 22   // extra height per token gap
const MARGIN_TOP    = 20   // padding above the tallest arc
const MARGIN_H      = 10   // left/right canvas margin

/**
 * Estimate pixel width of a string in the chosen font.
 * We use a simple heuristic (avg char width ≈ 0.6 × fontSize).
 */
function estimateWidth(text: string, fontSize: number): number {
  return text.length * fontSize * 0.62
}

interface DependencyTreeProps {
  tokens: AnyToken[]
  /** Maximum tokens to render (large sentences become unreadable). */
  maxTokens?: number
}

export default function DependencyTree({ tokens, maxTokens = 60 }: DependencyTreeProps) {
  const visible = tokens.slice(0, maxTokens)
  const n = visible.length
  if (n === 0) return null

  // ── Compute token box widths and centre x positions ────────────────────────
  const boxWidths = visible.map((t) =>
    Math.max(
      estimateWidth(t.text, FONT_SIZE) + TOKEN_H_PAD * 2,
      estimateWidth(t.pos, POS_FONT_SIZE) + TOKEN_H_PAD * 2,
    ),
  )

  const centres: number[] = []
  let x = MARGIN_H
  for (let i = 0; i < n; i++) {
    centres.push(x + boxWidths[i] / 2)
    x += boxWidths[i] + 8 // 8 px gap between boxes
  }

  const totalWidth = x - 8 + MARGIN_H

  // ── Compute arc heights ────────────────────────────────────────────────────
  type Arc = {
    from: number
    to: number
    label: string
    dep: string
    color: string
    height: number
    dir: 'left' | 'right'
  }

  const arcs: Arc[] = []
  for (const tok of visible) {
    if (tok.dep === 'ROOT') continue
    const from = tok.index < n ? tok.index : -1
    const headIdx = tok.head_index < n ? tok.head_index : -1
    if (from < 0 || headIdx < 0 || from === headIdx) continue

    const dist = Math.abs(from - headIdx)
    const height = ARC_MIN_H + dist * ARC_H_FACTOR

    arcs.push({
      from,
      to: headIdx,
      label: tok.dep,
      dep: tok.dep_full,
      color: posColor(visible[from]?.pos ?? 'X'),
      height,
      dir: from < headIdx ? 'right' : 'left',
    })
  }

  const maxArcHeight = arcs.length > 0 ? Math.max(...arcs.map((a) => a.height)) : ARC_MIN_H
  const svgHeight = MARGIN_TOP + maxArcHeight + TOKEN_HEIGHT + 8

  // ── Token baseline y (top of token boxes) ─────────────────────────────────
  const tokenBaseY = MARGIN_TOP + maxArcHeight

  return (
    <div className="overflow-x-auto">
      <svg
        width={totalWidth}
        height={svgHeight}
        style={{ minWidth: totalWidth, display: 'block' }}
        aria-label="Dependency arc diagram"
      >
        {/* ── Arcs ── */}
        {arcs.map((arc, i) => {
          const x1 = centres[arc.from]
          const x2 = centres[arc.to]
          const y  = tokenBaseY  // token top
          const apexY = y - arc.height
          const mx  = (x1 + x2) / 2

          // Quadratic Bézier: from token-top to arc apex to head-top
          const d = `M ${x1} ${y} Q ${mx} ${apexY} ${x2} ${y}`

          // Arrow head at destination
          const angle = Math.atan2(y - apexY, x2 - mx)
          const aw = 5
          const ah = 8
          const ax1 = x2 - ah * Math.cos(angle) + aw * Math.sin(angle)
          const ay1 = y  - ah * Math.sin(angle) - aw * Math.cos(angle)
          const ax2 = x2 - ah * Math.cos(angle) - aw * Math.sin(angle)
          const ay2 = y  - ah * Math.sin(angle) + aw * Math.cos(angle)

          // Label in middle of arc
          const labelX = mx
          const labelY = apexY - 4

          return (
            <g key={i}>
              <path
                d={d}
                fill="none"
                stroke={arc.color}
                strokeWidth={1.5}
                strokeOpacity={0.75}
              />
              {/* Arrowhead */}
              <polygon
                points={`${x2},${y} ${ax1},${ay1} ${ax2},${ay2}`}
                fill={arc.color}
                fillOpacity={0.85}
              />
              {/* Dep label */}
              <text
                x={labelX}
                y={labelY}
                textAnchor="middle"
                fontSize={10}
                fill={arc.color}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
              >
                <title>{arc.dep}</title>
                {arc.label}
              </text>
            </g>
          )
        })}

        {/* ── Token boxes ── */}
        {visible.map((tok, i) => {
          const bw  = boxWidths[i]
          const bx  = centres[i] - bw / 2
          const by  = tokenBaseY
          const isRoot = tok.dep === 'ROOT'
          const color = posColor(tok.pos)

          return (
            <g key={i}>
              {/* Box */}
              <rect
                x={bx}
                y={by}
                width={bw}
                height={TOKEN_HEIGHT}
                rx={6}
                ry={6}
                fill={isRoot ? '#fef3c7' : 'white'}
                stroke={isRoot ? '#f59e0b' : color}
                strokeWidth={isRoot ? 2 : 1.2}
              />
              {/* Token text */}
              <text
                x={centres[i]}
                y={by + TOKEN_V_PAD + FONT_SIZE}
                textAnchor="middle"
                fontSize={FONT_SIZE}
                fontFamily="Inter, system-ui, sans-serif"
                fontWeight={isRoot ? '700' : '500'}
                fill="#111827"
              >
                {tok.text}
              </text>
              {/* POS tag */}
              <text
                x={centres[i]}
                y={by + TOKEN_V_PAD * 2 + FONT_SIZE + POS_FONT_SIZE + 2}
                textAnchor="middle"
                fontSize={POS_FONT_SIZE}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
                fill={color}
              >
                <title>{tok.pos_full}</title>
                {tok.pos}
              </text>
            </g>
          )
        })}
      </svg>

      {tokens.length > maxTokens && (
        <p className="text-xs text-gray-400 mt-2 text-center">
          Showing first {maxTokens} of {tokens.length} tokens for readability.
        </p>
      )}
    </div>
  )
}
