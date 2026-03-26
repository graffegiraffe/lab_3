import type { SemanticTreeNode, TokenResponse, TokenResult } from '../types'

type AnyToken = TokenResponse | TokenResult

/**
 * Convert dependency tokens (index/head_index) into a hierarchical tree.
 *
 * node_id: token.index as string
 * word: token.text
 * role: token.dep_full (fallback dep)
 *
 * Notes:
 * - We treat the token with dep === 'ROOT' as the root.
 * - Children are sorted by token.index for stability.
 * - If root is missing, we fall back to token 0.
 */
export function tokensToSemanticTree(tokens: AnyToken[]): SemanticTreeNode {
  const byIndex = new Map<number, AnyToken>()
  for (const t of tokens) byIndex.set(t.index, t)

  let rootIdx: number | null = null
  const childrenMap = new Map<number, number[]>()
  for (const t of tokens) {
    if (t.dep === 'ROOT') rootIdx = t.index
    if (t.dep !== 'ROOT') {
      const kids = childrenMap.get(t.head_index) ?? []
      kids.push(t.index)
      childrenMap.set(t.head_index, kids)
    }
  }

  if (rootIdx === null) rootIdx = tokens[0]?.index ?? 0

  const build = (idx: number): SemanticTreeNode => {
    const tok = byIndex.get(idx)
    const kids = (childrenMap.get(idx) ?? [])
      .filter((k) => byIndex.has(k))
      .sort((a, b) => a - b)
      .map(build)
    return {
      node_id: String(idx),
      word: tok?.text ?? '',
      role: (tok as AnyToken | undefined)?.dep_full ?? tok?.dep ?? '',
      children: kids,
    }
  }

  return build(rootIdx)
}

