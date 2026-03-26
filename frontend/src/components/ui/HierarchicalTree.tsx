/**
 * HierarchicalTree — renders a dependency tree as a proper hierarchy.
 *
 * Layout:
 *   • Root at the top (level 0).
 *   • Each level is a horizontal row; children appear below their head.
 *   • Vertical lines connect parent to children; horizontal lines join siblings.
 *   • Dependency relation labels appear on each edge.
 *   • Clear visual levels with optional level badges.
 */

import { useMemo, useRef, useState } from 'react'
import type { ParasiteItem, TokenResponse, TokenResult } from '../../types'

type AnyToken = TokenResponse | TokenResult

// ─── POS colour theme (same as DependencyTree) ─────────────────────────────────
const POS_COLORS: Record<string, string> = {
  NOUN:  '#3b82f6',
  PROPN: '#8b5cf6',
  VERB:  '#10b981',
  AUX:   '#059669',
  ADJ:   '#f59e0b',
  ADV:   '#d97706',
  DET:   '#6b7280',
  ADP:   '#9ca3af',
  PRON:  '#60a5fa',
  CCONJ: '#9ca3af',
  SCONJ: '#6b7280',
  PART:  '#9ca3af',
  NUM:   '#a78bfa',
  PUNCT: '#d1d5db',
  INTJ:  '#ef4444',
  X:     '#d1d5db',
}

function posColor(pos: string): string {
  return POS_COLORS[pos] ?? '#9ca3af'
}

// ─── Layout constants ─────────────────────────────────────────────────────────
const NODE_WIDTH = 72
const NODE_HEIGHT = 36
const LEVEL_GAP = 48
const SIBLING_GAP = 12
const MARGIN = 20

interface TreeNode {
  index: number
  token: AnyToken
  children: TreeNode[]
  depth: number
  x: number
  y: number
}

interface HierarchicalTreeProps {
  tokens: AnyToken[]
  maxTokens?: number
  showLevels?: boolean
  parasitesById?: Record<string, ParasiteItem>
}

function parasiteSeverity(p: ParasiteItem): 'yellow' | 'red' {
  const t = (p.parasite_type ?? '').toLowerCase()
  if (t.includes('интенси') || t.includes('размыт') || t.includes('размыто')) return 'yellow'
  return 'red'
}

/** Build tree structure from flat tokens (head_index graph). */
function buildTree(tokens: AnyToken[]): TreeNode | null {
  if (tokens.length === 0) return null

  const byIndex = new Map<number, AnyToken>()
  for (const t of tokens) byIndex.set(t.index, t)

  const indices = new Set(tokens.map((t) => t.index))
  let rootIdx: number | null = null
  const childrenMap = new Map<number, number[]>()
  for (const t of tokens) {
    if (t.dep === 'ROOT') rootIdx = t.index
    else if (indices.has(t.head_index)) {
      const kids = childrenMap.get(t.head_index) ?? []
      kids.push(t.index)
      childrenMap.set(t.head_index, kids)
    }
  }
  if (rootIdx === null || !indices.has(rootIdx)) rootIdx = tokens[0].index

  function makeNode(idx: number, depth: number): TreeNode {
    const token = byIndex.get(idx)!
    const childIndices = (childrenMap.get(idx) ?? [])
      .filter((i) => byIndex.has(i))
      .sort((a, b) => a - b)
    const children = childIndices.map((i) => makeNode(i, depth + 1))
    return {
      index: idx,
      token,
      children,
      depth,
      x: 0,
      y: 0,
    }
  }

  return makeNode(rootIdx, 0)
}

/** Assign preliminary x positions (left-to-right traversal). */
function assignPreliminaryX(node: TreeNode, x: { value: number }): void {
  node.x = x.value
  x.value += NODE_WIDTH + SIBLING_GAP
  for (const child of node.children) {
    assignPreliminaryX(child, x)
  }
}

/** Calculate tree width for centering. */
function getTreeWidth(node: TreeNode): { left: number; right: number } {
  let left = node.x
  let right = node.x
  for (const child of node.children) {
    const sub = getTreeWidth(child)
    left = Math.min(left, sub.left)
    right = Math.max(right, sub.right)
  }
  return { left, right }
}

/** Center the tree and assign y by depth. */
function assignFinalPositions(node: TreeNode, depth: number, offsetX: number): void {
  node.x += offsetX
  node.y = MARGIN + depth * (NODE_HEIGHT + LEVEL_GAP)
  for (const child of node.children) {
    assignFinalPositions(child, depth + 1, offsetX)
  }
}

/** Layout: build tree, assign x, center, assign y. */
function layoutTree(root: TreeNode): { width: number; height: number } {
  const x = { value: 0 }
  assignPreliminaryX(root, x)
  const { left, right } = getTreeWidth(root)
  const treeSpan = right - left + NODE_WIDTH + SIBLING_GAP
  const offsetX = MARGIN - left
  assignFinalPositions(root, 0, offsetX)

  let maxY = root.y
  function findMaxY(n: TreeNode) {
    maxY = Math.max(maxY, n.y)
    for (const c of n.children) findMaxY(c)
  }
  findMaxY(root)

  return {
    width: Math.max(treeSpan + MARGIN * 2, 320),
    height: maxY + NODE_HEIGHT + MARGIN,
  }
}

export default function HierarchicalTree({
  tokens,
  maxTokens = 60,
  showLevels = true,
  parasitesById,
}: HierarchicalTreeProps) {
  const visible = tokens.slice(0, maxTokens)
  const root = buildTree(visible)
  if (!root) return null

  const { width, height } = layoutTree(root)

  const nodes: TreeNode[] = []
  function collect(n: TreeNode) {
    nodes.push(n)
    for (const c of n.children) collect(c)
  }
  collect(root)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const [hovered, setHovered] = useState<{
    parasite: ParasiteItem
    x: number
    y: number
  } | null>(null)

  const parasitesForVisible = useMemo(() => {
    if (!parasitesById) return null
    const m: Record<string, ParasiteItem> = {}
    for (const t of visible) {
      const id = String(t.index)
      const p = parasitesById[id]
      if (p) m[id] = p
    }
    return m
  }, [parasitesById, visible])

  return (
    <div ref={containerRef} className="relative overflow-x-auto">
      <svg
        width={width}
        height={height}
        style={{ minWidth: width, display: 'block' }}
        aria-label="Hierarchical dependency tree"
      >
        {/* ── Edges (draw before nodes so they appear underneath) ── */}
        {nodes.map((node) =>
          node.children.map((child) => {
            const x1 = node.x + NODE_WIDTH / 2
            const y1 = node.y + NODE_HEIGHT
            const x2 = child.x + NODE_WIDTH / 2
            const y2 = child.y
            const midY = (y1 + y2) / 2
            const color = posColor(child.token.pos)

            return (
              <g key={`${node.index}-${child.index}`}>
                {/* Vertical line from parent down */}
                <path
                  d={`M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={1.2}
                  strokeOpacity={0.7}
                />
                {/* Dependency label */}
                <text
                  x={(x1 + x2) / 2}
                  y={midY - 4}
                  textAnchor="middle"
                  fontSize={9}
                  fill={color}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  <title>{child.token.dep_full}</title>
                  {child.token.dep}
                </text>
              </g>
            )
          }),
        )}

        {/* ── Nodes ── */}
        {nodes.map((node) => {
          const isRoot = node.token.dep === 'ROOT'
          const color = posColor(node.token.pos)
          const nodeId = String(node.index)
          const parasite = parasitesForVisible?.[nodeId]
          const sev = parasite ? parasiteSeverity(parasite) : null

          return (
            <g
              key={node.index}
              className={parasite ? `parasite-node parasite-${sev}` : undefined}
              data-parasite-type={parasite?.parasite_type}
              data-reason={parasite?.reason}
              data-suggestion={parasite?.suggestion}
              onMouseEnter={(e) => {
                if (!parasite || !containerRef.current) return
                const rect = containerRef.current.getBoundingClientRect()
                setHovered({
                  parasite,
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top,
                })
              }}
              onMouseLeave={() => setHovered(null)}
            >
              {/* Level badge (optional) */}
              {showLevels && (
                <text
                  x={node.x - 6}
                  y={node.y + NODE_HEIGHT / 2 + 4}
                  textAnchor="end"
                  fontSize={10}
                  fill="#9ca3af"
                  fontFamily="JetBrains Mono, monospace"
                >
                  L{node.depth}
                </text>
              )}
              {/* Node box */}
              <rect
                x={node.x}
                y={node.y}
                width={NODE_WIDTH}
                height={NODE_HEIGHT}
                rx={6}
                ry={6}
                fill={isRoot ? '#fef3c7' : 'white'}
                stroke={isRoot ? '#f59e0b' : color}
                strokeWidth={isRoot ? 2 : 1.2}
                className={parasite ? 'parasite-rect' : undefined}
              />
              {/* Token text */}
              <text
                x={node.x + NODE_WIDTH / 2}
                y={node.y + NODE_HEIGHT / 2 - 4}
                textAnchor="middle"
                fontSize={12}
                fontFamily="Inter, system-ui, sans-serif"
                fontWeight={isRoot ? '700' : '500'}
                fill="#111827"
              >
                {node.token.text}
              </text>
              {/* POS tag */}
              <text
                x={node.x + NODE_WIDTH / 2}
                y={node.y + NODE_HEIGHT / 2 + 10}
                textAnchor="middle"
                fontSize={10}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
                fill={color}
              >
                <title>{node.token.pos_full}</title>
                {node.token.pos}
              </text>
            </g>
          )
        })}
      </svg>

      {hovered && (
        <div
          className="parasite-tooltip"
          style={{
            left: Math.min(hovered.x + 12, width - 260),
            top: Math.max(hovered.y - 12, 8),
          }}
          role="tooltip"
        >
          <div className="parasite-tooltip-title">⚠️ {hovered.parasite.parasite_type}</div>
          <div className="parasite-tooltip-body">
            <div className="parasite-tooltip-word">“{hovered.parasite.word}” —</div>
            <div className="parasite-tooltip-reason">{hovered.parasite.reason}</div>
            <div className="parasite-tooltip-suggestion">
              Замена: <span className="parasite-tooltip-arrow">→</span>{' '}
              <span className="parasite-tooltip-sugg">{hovered.parasite.suggestion}</span>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500">
        {showLevels && (
          <span>
            <strong className="text-gray-600">L0</strong> = root,{' '}
            <strong className="text-gray-600">L1</strong> = direct dependents, etc.
          </span>
        )}
        <span>Root highlighted in gold. Hover labels for full descriptions.</span>
      </div>

      {tokens.length > maxTokens && (
        <p className="text-xs text-gray-400 mt-2 text-center">
          Showing first {maxTokens} of {tokens.length} tokens.
        </p>
      )}
    </div>
  )
}
