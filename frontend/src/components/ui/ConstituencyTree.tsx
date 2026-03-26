/**
 * ConstituencyTree — SVG visualisation of a phrase-structure / constituency tree.
 *
 * Root (S) at the top, phrases (NP, VP, PP …) on intermediate levels,
 * terminal words at the bottom.  Each phrase type has a distinct colour.
 */

import { useMemo } from 'react'
import type { ConstituencyNode } from '../../types'

// ---------------------------------------------------------------------------
// Colour palette keyed by phrase label
// ---------------------------------------------------------------------------
const PHRASE_COLORS: Record<string, string> = {
  S:     '#D4A017', // gold — sentence root
  SBAR:  '#C4960F',
  SBARQ: '#C4960F',
  SQ:    '#C4960F',
  SINV:  '#C4960F',
  NP:    '#3B82F6', // blue — noun phrase
  VP:    '#10B981', // green — verb phrase
  PP:    '#F59E0B', // amber — prepositional phrase
  ADJP:  '#8B5CF6', // violet — adjective phrase
  ADVP:  '#EC4899', // pink — adverb phrase
  QP:    '#14B8A6', // teal — quantifier phrase
  WHNP:  '#6366F1', // indigo
  WHPP:  '#6366F1',
  WHADVP:'#6366F1',
  WHADJP:'#6366F1',
  FRAG:  '#9CA3AF', // gray
  INTJ:  '#9CA3AF',
  LST:   '#9CA3AF',
  UCP:   '#9CA3AF',
  PRN:   '#9CA3AF',
  CONJP: '#9CA3AF',
  X:     '#9CA3AF',
}

function phraseColor(label: string): string {
  return PHRASE_COLORS[label] ?? '#64748B' // slate fallback
}

// ---------------------------------------------------------------------------
// Layout constants
// ---------------------------------------------------------------------------
const LEAF_WIDTH    = 68
const LEAF_HEIGHT   = 28
const PHRASE_HEIGHT  = 26
const LEVEL_GAP     = 44
const SIBLING_GAP   = 8
const MARGIN        = 24
const FONT_SIZE     = 11
const LEAF_FONT     = 11

// ---------------------------------------------------------------------------
// Internal layout node
// ---------------------------------------------------------------------------
interface LayoutNode {
  label: string
  text: string
  isLeaf: boolean
  children: LayoutNode[]
  // assigned during layout
  x: number
  y: number
  width: number
  depth: number
}

function buildLayout(node: ConstituencyNode, depth: number): LayoutNode {
  const isLeaf = !node.children || node.children.length === 0

  if (isLeaf) {
    return {
      label: node.label,
      text: node.text,
      isLeaf: true,
      children: [],
      x: 0,
      y: 0,
      width: LEAF_WIDTH,
      depth,
    }
  }

  const children = node.children.map((c) => buildLayout(c, depth + 1))

  // Width = sum of children widths + gaps
  const totalWidth =
    children.reduce((sum, c) => sum + c.width, 0) +
    SIBLING_GAP * (children.length - 1)

  return {
    label: node.label,
    text: node.text,
    isLeaf: false,
    children,
    x: 0,
    y: 0,
    width: Math.max(totalWidth, LEAF_WIDTH),
    depth,
  }
}

function assignPositions(node: LayoutNode, left: number, top: number): void {
  node.y = top

  if (node.isLeaf) {
    node.x = left + node.width / 2
    return
  }

  // Distribute children horizontally
  let cursor = left
  // If children total width < node width, center them
  const childrenTotalWidth =
    node.children.reduce((s, c) => s + c.width, 0) +
    SIBLING_GAP * (node.children.length - 1)
  const extraPadding = Math.max(0, (node.width - childrenTotalWidth) / 2)
  cursor += extraPadding

  const childY = top + (node.isLeaf ? 0 : PHRASE_HEIGHT + LEVEL_GAP)

  for (const child of node.children) {
    assignPositions(child, cursor, childY)
    cursor += child.width + SIBLING_GAP
  }

  // Center this node over its children
  const firstChild = node.children[0]
  const lastChild = node.children[node.children.length - 1]
  node.x = (firstChild.x + lastChild.x) / 2
}

function maxDepth(node: LayoutNode): number {
  if (node.isLeaf) return node.depth
  return Math.max(...node.children.map(maxDepth))
}

// ---------------------------------------------------------------------------
// Collect all edges and nodes for rendering
// ---------------------------------------------------------------------------
interface RenderNode {
  x: number
  y: number
  label: string
  text: string
  isLeaf: boolean
  color: string
}
interface RenderEdge {
  x1: number
  y1: number
  x2: number
  y2: number
}

function collectRenderData(
  node: LayoutNode,
  nodes: RenderNode[],
  edges: RenderEdge[],
) {
  const color = phraseColor(node.label)
  nodes.push({
    x: node.x,
    y: node.y,
    label: node.label,
    text: node.text,
    isLeaf: node.isLeaf,
    color,
  })

  const parentBottomY = node.y + (node.isLeaf ? LEAF_HEIGHT : PHRASE_HEIGHT)

  for (const child of node.children) {
    edges.push({
      x1: node.x,
      y1: parentBottomY,
      x2: child.x,
      y2: child.y,
    })
    collectRenderData(child, nodes, edges)
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
interface ConstituencyTreeProps {
  tree: ConstituencyNode | null | undefined
}

export default function ConstituencyTree({ tree }: ConstituencyTreeProps) {
  const { renderNodes, renderEdges, svgWidth, svgHeight } = useMemo(() => {
    if (!tree) return { renderNodes: [], renderEdges: [], svgWidth: 0, svgHeight: 0 }

    const root = buildLayout(tree, 0)
    assignPositions(root, MARGIN, MARGIN)

    const depth = maxDepth(root)
    const svgW = root.width + MARGIN * 2
    const svgH = MARGIN * 2 + (depth + 1) * (PHRASE_HEIGHT + LEVEL_GAP) + LEAF_HEIGHT

    const rNodes: RenderNode[] = []
    const rEdges: RenderEdge[] = []
    collectRenderData(root, rNodes, rEdges)

    return { renderNodes: rNodes, renderEdges: rEdges, svgWidth: svgW, svgHeight: svgH }
  }, [tree])

  if (!tree) {
    return (
      <div className="text-center text-sm text-gray-400 py-8">
        Constituency tree not available for this sentence.
        <br />
        <span className="text-xs">Make sure benepar is installed on the server.</span>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-brand-100 bg-white">
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="min-w-full"
      >
        {/* Edges */}
        {renderEdges.map((e, i) => (
          <line
            key={`e-${i}`}
            x1={e.x1}
            y1={e.y1}
            x2={e.x2}
            y2={e.y2}
            stroke="#CBD5E1"
            strokeWidth={1.5}
          />
        ))}

        {/* Nodes */}
        {renderNodes.map((n, i) => {
          if (n.isLeaf) {
            // Terminal word — show text below a small tag
            return (
              <g key={`n-${i}`}>
                {/* POS tag pill */}
                <rect
                  x={n.x - 24}
                  y={n.y}
                  width={48}
                  height={18}
                  rx={4}
                  fill={n.color}
                  opacity={0.15}
                />
                <text
                  x={n.x}
                  y={n.y + 13}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={600}
                  fill={n.color}
                >
                  {n.label}
                </text>
                {/* Word */}
                <text
                  x={n.x}
                  y={n.y + 18 + LEAF_FONT + 2}
                  textAnchor="middle"
                  fontSize={LEAF_FONT}
                  fontWeight={500}
                  fill="#334155"
                >
                  {n.text.length > 10 ? n.text.slice(0, 9) + '\u2026' : n.text}
                </text>
              </g>
            )
          }

          // Phrase node
          const labelW = Math.max(n.label.length * 8 + 16, 36)
          return (
            <g key={`n-${i}`}>
              <rect
                x={n.x - labelW / 2}
                y={n.y}
                width={labelW}
                height={PHRASE_HEIGHT}
                rx={6}
                fill={n.color}
                opacity={0.9}
              />
              <text
                x={n.x}
                y={n.y + PHRASE_HEIGHT / 2 + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={FONT_SIZE}
                fontWeight={700}
                fill="white"
              >
                {n.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
