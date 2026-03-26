
import { useMemo, useState } from 'react'
import type { ConstituencyNode, ParasiteItem, TokenResponse, TokenResult } from '../../types'
import { analyzeParasites } from '../../api/hooks'
import { tokensToSemanticTree } from '../../utils/semanticTree'
import ComplexityBadge from './ComplexityBadge'
import ConstituencyTree from './ConstituencyTree'
import DependencyTree from './DependencyTree'
import HierarchicalTree from './HierarchicalTree'
import PosTable from './PosTable'

type AnyToken = TokenResponse | TokenResult

interface SentenceAnalysisPanelProps {
  index: number
  text: string
  complexityScore: number
  tokens: AnyToken[]
  constituencyTree?: ConstituencyNode | null
  onExportCsv?: () => void
}

type TabKey = 'pos' | 'tree' | 'constituency'
type TreeViewKey = 'hierarchy' | 'arc'

function purityBadge(purity: number): { tone: 'green' | 'yellow' | 'red'; label: string } {
  if (purity >= 90) return { tone: 'green', label: `🟢 Чистое предложение (${purity}%)` }
  if (purity >= 70) return { tone: 'yellow', label: `🟡 Есть улучшения (${purity}%)` }
  return { tone: 'red', label: `🔴 Много паразитов (${purity}%)` }
}

export default function SentenceAnalysisPanel({
  index,
  text,
  complexityScore,
  tokens,
  constituencyTree,
  onExportCsv,
}: SentenceAnalysisPanelProps) {
  const [tab, setTab] = useState<TabKey>('tree')
  const [treeView, setTreeView] = useState<TreeViewKey>('hierarchy')
  const [open, setOpen] = useState(index === 0)
  const [parasites, setParasites] = useState<ParasiteItem[] | null>(null)
  const [purityScore, setPurityScore] = useState<number | null>(null)
  const [loadingParasites, setLoadingParasites] = useState(false)

  const parasitesById = useMemo(() => {
    if (!parasites) return undefined
    const m: Record<string, ParasiteItem> = {}
    for (const p of parasites) {
      if (!p?.node_id) continue
      m[p.node_id] = p
    }
    return m
  }, [parasites])

  async function onFindParasites() {
    setLoadingParasites(true)
    try {
      const tree = tokensToSemanticTree(tokens)
      const res = await analyzeParasites({ sentence: text, tree })
      setParasites(res.parasites ?? [])
      setPurityScore(typeof res.purity_score === 'number' ? res.purity_score : null)
    } catch (e) {
      // API client normalises error message into err.message; avoid noisy UI here.
      setParasites([])
      setPurityScore(null)
    } finally {
      setLoadingParasites(false)
    }
  }

  return (
    <div className="card overflow-hidden">
      {/* Header — click to expand/collapse */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-start gap-3 p-4 text-left hover:bg-brand-50 transition-colors"
      >
        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-brand-100 text-brand-700 text-xs font-bold
                         flex items-center justify-center mt-0.5">
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-800 leading-snug line-clamp-2">{text}</p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <ComplexityBadge score={complexityScore} />
            <span className="text-xs text-gray-400">{tokens.length} tokens</span>
          </div>
        </div>
        <svg
          className={`w-5 h-5 text-brand-400 flex-shrink-0 transition-transform mt-0.5 ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="border-t border-brand-100">
          {/* Tab bar */}
          <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-brand-50 bg-brand-50/40">
            {([
              { key: 'tree' as TabKey, label: '🌳  Dependency Tree' },
              { key: 'constituency' as TabKey, label: '🌿  Constituency Tree' },
              { key: 'pos' as TabKey, label: '🏷️  POS Table' },
            ]).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  tab === key
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-gray-500 hover:text-brand-700 hover:bg-white/60'
                }`}
              >
                {label}
              </button>
            ))}

            {tab === 'tree' && (
              <div className="flex gap-1 ml-2 pl-2 border-l border-brand-200">
                <button
                  onClick={() => setTreeView('hierarchy')}
                  className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                    treeView === 'hierarchy'
                      ? 'bg-brand-100 text-brand-800'
                      : 'text-gray-500 hover:text-brand-600'
                  }`}
                  title="Иерархическое дерево с уровнями"
                >
                  Иерархия
                </button>
                <button
                  onClick={() => setTreeView('arc')}
                  className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                    treeView === 'arc'
                      ? 'bg-brand-100 text-brand-800'
                      : 'text-gray-500 hover:text-brand-600'
                  }`}
                  title="Дуговые связи (displaCy-style)"
                >
                  Дуги
                </button>
              </div>
            )}

            {tab === 'tree' && (
              <button
                onClick={onFindParasites}
                disabled={loadingParasites || tokens.length === 0}
                className="btn-ghost text-xs py-1"
                title="Запустить анализ семантических паразитов (Groq)"
              >
                {loadingParasites ? 'Ищем…' : 'Найти паразитов'}
              </button>
            )}

            {onExportCsv && (
              <button
                onClick={onExportCsv}
                className="ml-auto btn-ghost text-xs py-1"
                title="Download tokens as CSV"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                CSV
              </button>
            )}
          </div>

          {/* Content */}
          <div className="p-4">
            {tab === 'tree' ? (
              <>
                {typeof purityScore === 'number' && (
                  <div className="mb-3">
                    {(() => {
                      const b = purityBadge(purityScore)
                      const cls =
                        b.tone === 'green'
                          ? 'badge-green'
                          : b.tone === 'yellow'
                            ? 'badge-amber'
                            : 'badge-red'
                      return <span className={`${cls}`}>{b.label}</span>
                    })()}
                  </div>
                )}
                {treeView === 'hierarchy' ? (
                  <HierarchicalTree tokens={tokens} showLevels parasitesById={parasitesById} />
                ) : (
                  <DependencyTree tokens={tokens} />
                )}
              </>
            ) : tab === 'constituency' ? (
              <ConstituencyTree tree={constituencyTree} />
            ) : (
              <PosTable tokens={tokens} showId={'id' in (tokens[0] ?? {})} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
