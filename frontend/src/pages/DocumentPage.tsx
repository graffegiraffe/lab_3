import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { exportDocumentUrl, exportTokensCsvUrl, getDocument, getSentence, listSentences } from '../api/hooks'
import SentenceAnalysisPanel from '../components/ui/SentenceAnalysisPanel'
import { Skeleton, SkeletonText } from '../components/ui/Skeleton'
import type { DocumentResponse, SentenceListItem, SentenceResponse } from '../types'

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-brand-50 rounded-xl px-5 py-4 text-center">
      <p className="text-xs text-brand-600 font-semibold uppercase tracking-wide mb-0.5">{label}</p>
      <p className="text-xl font-bold text-gray-900">{typeof value === 'number' ? value.toLocaleString() : value}</p>
    </div>
  )
}

export default function DocumentPage() {
  const { id } = useParams<{ id: string }>()
  const docId = Number(id)

  const [doc, setDoc] = useState<DocumentResponse | null>(null)
  const [sentences, setSentences] = useState<SentenceListItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const pageSize = 10
  const [keyword, setKeyword] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [loadedTokens, setLoadedTokens] = useState<Record<number, SentenceResponse>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Debounce keyword input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedKeyword(keyword), 400)
    return () => clearTimeout(t)
  }, [keyword])

  const loadSentences = useCallback(async () => {
    if (!docId) return
    setLoading(true)
    setError(null)
    try {
      const [docData, sentData] = await Promise.all([
        getDocument(docId),
        listSentences(docId, {
          offset: page * pageSize,
          limit: pageSize,
          keyword: debouncedKeyword || undefined,
        }),
      ])
      setDoc(docData)
      setSentences(sentData.items)
      setTotal(sentData.total)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load document.')
    } finally {
      setLoading(false)
    }
  }, [docId, page, debouncedKeyword])

  useEffect(() => { void loadSentences() }, [loadSentences])

  // Lazy-load tokens when a sentence panel is first opened
  async function ensureTokens(sentenceId: number) {
    if (loadedTokens[sentenceId]) return
    try {
      const sent = await getSentence(sentenceId)
      setLoadedTokens((prev) => ({ ...prev, [sentenceId]: sent }))
    } catch {
      // Silently fail — the panel will show empty
    }
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/library" className="hover:text-brand-600 transition-colors">Library</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium truncate max-w-xs">
          {doc?.filename ?? `Document #${docId}`}
        </span>
      </nav>

      {/* Document header */}
      <div className="card p-6 mb-6">
        {loading && !doc ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-1/2" />
            <SkeletonText lines={1} />
          </div>
        ) : doc ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-xl font-bold text-gray-900">{doc.filename}</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  Uploaded {new Date(doc.uploaded_at).toLocaleDateString('en-GB', {
                    day: '2-digit', month: 'long', year: 'numeric',
                  })}
                </p>
              </div>
              {/* Export buttons */}
              <div className="flex items-center gap-2">
                <a
                  href={exportDocumentUrl(docId, 'json')}
                  download
                  className="btn-secondary text-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export JSON
                </a>
                <a
                  href={exportDocumentUrl(docId, 'txt')}
                  download
                  className="btn-secondary text-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export TXT
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Words" value={doc.word_count} />
              <StatCard label="Sentences" value={doc.sentence_count} />
              <StatCard label="Format" value={`.${doc.original_format}`} />
              <StatCard label="ID" value={`#${doc.id}`} />
            </div>
          </div>
        ) : null}
      </div>

      {/* Search / filter bar */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={keyword}
            onChange={(e) => { setKeyword(e.target.value); setPage(0) }}
            placeholder="Search sentences…"
            className="input pl-9"
          />
        </div>
        <span className="text-sm text-gray-500 whitespace-nowrap">
          {total} sentence{total !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Sentence panels */}
      <div className="space-y-3">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card p-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            ))
          : sentences.map((sent) => {
              const loaded = loadedTokens[sent.id]
              return (
                <div key={sent.id} onClick={() => void ensureTokens(sent.id)}>
                  <SentenceAnalysisPanel
                    index={sent.index}
                    text={sent.text}
                    complexityScore={sent.complexity_score}
                    tokens={loaded?.tokens ?? []}
                    onExportCsv={() => window.open(exportTokensCsvUrl(sent.id), '_blank')}
                  />
                </div>
              )
            })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0 || loading}
            className="btn-secondary px-3 py-1.5 text-sm"
          >
            ← Prev
          </button>
          <span className="text-sm text-gray-600">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1 || loading}
            className="btn-secondary px-3 py-1.5 text-sm"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}
