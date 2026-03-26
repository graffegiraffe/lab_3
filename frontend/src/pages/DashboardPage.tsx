import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyzeText, uploadDocument } from '../api/hooks'
import FileDropzone from '../components/ui/FileDropzone'
import PageHeader from '../components/ui/PageHeader'
import { useUIStore } from '../stores/uiStore'

type Mode = 'upload' | 'paste'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { setEphemeralResult } = useUIStore()

  const [mode, setMode] = useState<Mode>('upload')
  const [pasteText, setPasteText] = useState('')
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ── Upload .txt → save to DB ───────────────────────────────────────────────
  async function handleUpload(file: File) {
    setError(null)
    setUploading(true)
    try {
      const summary = await uploadDocument(file)
      navigate(`/documents/${summary.document_id}`)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  // ── Analyse pasted text ephemerally (no DB) ───────────────────────────────
  async function handleAnalyze() {
    const text = pasteText.trim()
    if (!text) return
    setError(null)
    setAnalyzing(true)
    try {
      const result = await analyzeText({ text })
      setEphemeralResult(result, text)
      navigate('/analysis')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Analysis failed.')
    } finally {
      setAnalyzing(false)
    }
  }

  const isBusy = uploading || analyzing

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <PageHeader
        title="SyntaxLens"
        subtitle="Automatic syntactic analysis of English text — tokenisation, POS tagging, and dependency parsing."
      />

      {/* Mode tabs */}
      <div className="flex items-center gap-1 bg-brand-100 rounded-xl p-1 w-fit mb-8">
        {(['upload', 'paste'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              mode === m
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-brand-600 hover:text-brand-800'
            }`}
          >
            {m === 'upload' ? '📂  Upload File' : '✏️  Paste Text'}
          </button>
        ))}
      </div>

      {/* Upload panel */}
      {mode === 'upload' && (
        <div className="card p-6 space-y-5">
          <div>
            <h2 className="font-semibold text-gray-800 mb-1">Upload a .txt file</h2>
            <p className="text-sm text-gray-500">
              The file will be analysed and saved to the Document Library for later review.
            </p>
          </div>

          <FileDropzone onFile={handleUpload} disabled={isBusy} />

          {uploading && (
            <div className="flex items-center gap-3 text-sm text-brand-700">
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
              </svg>
              Uploading and analysing — this may take a moment…
            </div>
          )}

          {/* Intentionally keep a single file upload control (per requirements). */}
        </div>
      )}

      {/* Paste / edit panel */}
      {mode === 'paste' && (
        <div className="card p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold text-gray-800 mb-1">Paste or edit text</h2>
              <p className="text-sm text-gray-500">
                Results are shown immediately and are not saved to the library.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <span>{pasteText.length.toLocaleString()} chars</span>
              <span>·</span>
              <span>{pasteText.trim().split(/\s+/).filter(Boolean).length.toLocaleString()} words</span>
            </div>
          </div>

          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder="Type or paste English text here…"
            rows={12}
            className="input font-mono text-sm resize-y"
            disabled={isBusy}
          />

          <div className="flex items-center gap-3">
            <button
              onClick={handleAnalyze}
              disabled={isBusy || !pasteText.trim()}
              className="btn-primary"
            >
              {analyzing ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                  </svg>
                  Analysing…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Analyse Text
                </>
              )}
            </button>

            <button
              onClick={() => setPasteText('')}
              disabled={isBusy || !pasteText}
              className="btn-secondary"
            >
              Clear
            </button>

            {/* Intentionally keep a single file upload control (per requirements). */}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-4 flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Quick stats / info cards */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: '🔤',
            title: 'Tokenisation',
            desc: 'Every word and punctuation mark is separated into individual tokens with normalised lemma forms.',
          },
          {
            icon: '🏷️',
            title: 'POS Tagging',
            desc: 'Each token receives both a coarse Universal Dependencies tag and a fine Penn Treebank tag with full descriptions.',
          },
          {
            icon: '🌳',
            title: 'Dependency Parsing',
            desc: 'Visual arc diagrams show syntactic head–dependent relationships across each sentence.',
          },
        ].map((card) => (
          <div key={card.title} className="card p-5">
            <div className="text-3xl mb-2">{card.icon}</div>
            <h3 className="font-semibold text-gray-800 mb-1">{card.title}</h3>
            <p className="text-sm text-gray-500">{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
