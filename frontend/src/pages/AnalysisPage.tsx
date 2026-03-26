/**
 * Ephemeral analysis page — shows results from a paste-and-analyse run.
 * No data is stored in the database.
 */
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SentenceAnalysisPanel from '../components/ui/SentenceAnalysisPanel'
import { useUIStore } from '../stores/uiStore'

export default function AnalysisPage() {
  const navigate = useNavigate()
  const { ephemeralResult, ephemeralText, clearEphemeralResult } = useUIStore()
  const [showText, setShowText] = useState(false)

  // If navigated here directly without an analysis result, redirect home
  useEffect(() => {
    if (!ephemeralResult) navigate('/', { replace: true })
  }, [ephemeralResult, navigate])

  if (!ephemeralResult) return null

  const { sentences, sentence_count, token_count, parse_duration_ms } = ephemeralResult

  function downloadJson() {
    const blob = new Blob([JSON.stringify(ephemeralResult, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'analysis.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function downloadTxt() {
    const lines: string[] = [
      '='.repeat(70),
      'SYNTACTIC ANALYSIS REPORT',
      '='.repeat(70),
      `Analysed at: ${new Date().toUTCString()}`,
      '',
    ]
    for (const sent of sentences) {
      lines.push('-'.repeat(70))
      lines.push(`[Sentence ${sent.index + 1}] (complexity: ${sent.complexity_score.toFixed(1)})`)
      lines.push(sent.text)
      lines.push('')
      const header = `${'#'.padEnd(4)} ${'Token'.padEnd(16)} ${'Lemma'.padEnd(16)} ${'POS'.padEnd(24)} ${'Tag (full)'.padEnd(36)} ${'Dep (full)'.padEnd(36)} Head`
      lines.push(header)
      lines.push('-'.repeat(header.length))
      for (const tok of sent.tokens) {
        lines.push(
          `${String(tok.index).padEnd(4)} ${tok.text.padEnd(16)} ${tok.lemma.padEnd(16)} `
          + `${tok.pos_full.padEnd(24)} ${tok.tag_full.padEnd(36)} ${tok.dep_full.padEnd(36)} ${tok.head_index}`
        )
      }
      lines.push('')
    }
    lines.push('='.repeat(70))
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'analysis.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-brand-600 transition-colors">Dashboard</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Quick Analysis</span>
      </nav>

      {/* Stats card */}
      <div className="card p-6 mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Analysis Results</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Ephemeral — not saved to the library.{' '}
              <span className="text-brand-600">Parsed in {parse_duration_ms.toFixed(0)} ms</span>
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={downloadJson} className="btn-secondary text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Save JSON
            </button>
            <button onClick={downloadTxt} className="btn-secondary text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Save TXT
            </button>
            <button
              onClick={() => { clearEphemeralResult(); navigate('/') }}
              className="btn-ghost text-sm text-red-500"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'Sentences', value: sentence_count },
            { label: 'Tokens', value: token_count },
            { label: 'Parse time', value: `${parse_duration_ms.toFixed(0)} ms` },
          ].map((s) => (
            <div key={s.label} className="bg-brand-50 rounded-xl px-4 py-3 text-center">
              <p className="text-xs text-brand-600 font-semibold uppercase tracking-wide">{s.label}</p>
              <p className="text-xl font-bold text-gray-900 mt-0.5">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Collapsible source text editor */}
        <div className="mt-5 border-t border-brand-100 pt-4">
          <button
            onClick={() => setShowText((v) => !v)}
            className="btn-ghost text-sm text-gray-500"
          >
            <svg className={`w-4 h-4 transition-transform ${showText ? 'rotate-180' : ''}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
            {showText ? 'Hide' : 'Show'} source text
          </button>
          {showText && (
            <div className="mt-3">
              <textarea
                readOnly
                value={ephemeralText}
                rows={6}
                className="input font-mono text-xs resize-y bg-gray-50"
              />
              <p className="text-xs text-gray-400 mt-1">
                To edit and re-analyse, go back to the{' '}
                <Link to="/" className="text-brand-600 hover:underline">Dashboard</Link>.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Sentence panels */}
      <div className="space-y-3">
        {sentences.map((sent) => (
          <SentenceAnalysisPanel
            key={sent.index}
            index={sent.index}
            text={sent.text}
            complexityScore={sent.complexity_score}
            tokens={sent.tokens}
            constituencyTree={sent.constituency_tree}
          />
        ))}
      </div>
    </div>
  )
}
