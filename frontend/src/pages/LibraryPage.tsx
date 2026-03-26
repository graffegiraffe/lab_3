import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteDocument, listDocuments } from '../api/hooks'
import PageHeader from '../components/ui/PageHeader'
import { SkeletonCard } from '../components/ui/Skeleton'
import type { DocumentListItem } from '../types'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function ComplexityBar({ value }: { value: number }) {
  const pct = Math.min(100, value)
  const color = pct < 25 ? '#4ade80' : pct < 50 ? '#fbbf24' : pct < 75 ? '#fb923c' : '#f87171'
  return (
    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
      <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  )
}

export default function LibraryPage() {
  const [docs, setDocs] = useState<DocumentListItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [page, setPage] = useState(0)
  const pageSize = 12

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await listDocuments(page * pageSize, pageSize)
      setDocs(data.items)
      setTotal(data.total)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load documents.')
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { void load() }, [load])

  async function handleDelete(id: number, filename: string) {
    if (!window.confirm(`Delete "${filename}"? This cannot be undone.`)) return
    setDeletingId(id)
    try {
      await deleteDocument(id)
      await load()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Delete failed.')
    } finally {
      setDeletingId(null)
    }
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <PageHeader
        title="Document Library"
        subtitle={total > 0 ? `${total} document${total !== 1 ? 's' : ''} analysed` : 'No documents yet'}
        actions={
          <Link to="/" className="btn-primary">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
            </svg>
            New Analysis
          </Link>
        }
      />

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : docs.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 mx-auto rounded-full bg-brand-100 flex items-center justify-center mb-4">
            <svg className="w-10 h-10 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-700">No documents yet</h3>
          <p className="mt-1 text-sm text-gray-500">Upload a .txt file from the Dashboard to get started.</p>
          <Link to="/" className="btn-primary mt-4 inline-flex">Go to Dashboard</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {docs.map((doc) => (
              <div key={doc.id} className="card p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                {/* Title row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate" title={doc.filename}>
                      {doc.filename}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(doc.uploaded_at)}</p>
                  </div>
                  <span className="badge badge-amber flex-shrink-0">.{doc.original_format}</span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: 'Words', value: doc.word_count.toLocaleString() },
                    { label: 'Sentences', value: doc.sentence_count.toLocaleString() },
                    { label: 'Tokens', value: doc.total_tokens.toLocaleString() },
                  ].map((s) => (
                    <div key={s.label} className="bg-brand-50 rounded-lg px-2 py-1.5">
                      <p className="text-xs text-brand-600 font-medium">{s.label}</p>
                      <p className="text-sm font-bold text-gray-800">{s.value}</p>
                    </div>
                  ))}
                </div>

                {/* Complexity bar */}
                <div>
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Avg complexity</span>
                    <span>{doc.avg_complexity.toFixed(1)}</span>
                  </div>
                  <ComplexityBar value={doc.avg_complexity} />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 mt-auto pt-2 border-t border-brand-50">
                  <Link
                    to={`/documents/${doc.id}`}
                    className="btn-primary flex-1 justify-center text-sm py-1.5"
                  >
                    View Analysis
                  </Link>
                  <button
                    onClick={() => void handleDelete(doc.id, doc.filename)}
                    disabled={deletingId === doc.id}
                    className="btn-secondary p-1.5 text-red-500 border-red-200 hover:bg-red-50"
                    title="Delete document"
                  >
                    {deletingId === doc.id ? (
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="btn-secondary px-3 py-1.5 text-sm"
              >
                ← Prev
              </button>
              <span className="text-sm text-gray-600">
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="btn-secondary px-3 py-1.5 text-sm"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
