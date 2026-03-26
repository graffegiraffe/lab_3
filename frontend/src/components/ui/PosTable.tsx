import type { TokenResponse, TokenResult } from '../../types'

type AnyToken = TokenResponse | TokenResult

// POS colour map for the coarse Universal Dependency tags
const POS_COLORS: Record<string, string> = {
  NOUN:   'badge-blue',
  PROPN:  'badge-purple',
  VERB:   'badge-green',
  AUX:    'badge-green',
  ADJ:    'badge-amber',
  ADV:    'badge-amber',
  DET:    'badge-gray',
  ADP:    'badge-gray',
  PRON:   'badge-blue',
  CCONJ:  'badge-gray',
  SCONJ:  'badge-gray',
  PART:   'badge-gray',
  NUM:    'badge-purple',
  PUNCT:  'badge-gray',
  INTJ:   'badge-red',
  SYM:    'badge-gray',
  X:      'badge-gray',
}

function posBadge(pos: string) {
  return POS_COLORS[pos] ?? 'badge-gray'
}

interface PosTableProps {
  tokens: AnyToken[]
  /** Whether to show the token id column (only available for DB-persisted tokens) */
  showId?: boolean
}

export default function PosTable({ tokens, showId = false }: PosTableProps) {
  const visible = tokens.filter((t) => !t.is_punct || t.ent_type)

  return (
    <div className="overflow-x-auto rounded-xl border border-brand-100">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-brand-50 text-brand-700 text-left">
            {showId && <th className="px-3 py-2.5 font-semibold whitespace-nowrap">#</th>}
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Token</th>
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Lemma</th>
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap">POS (coarse)</th>
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap">POS (fine)</th>
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Dependency</th>
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Head</th>
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Entity</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((tok, i) => (
            <tr
              key={tok.index}
              className={`border-t border-brand-50 transition-colors ${
                i % 2 === 0 ? 'bg-white' : 'bg-brand-50/30'
              } hover:bg-brand-50`}
            >
              {showId && (
                <td className="px-3 py-2 text-gray-400 font-mono text-xs">
                  {'id' in tok ? tok.id : tok.index}
                </td>
              )}
              <td className="px-3 py-2 font-mono font-semibold text-gray-900">{tok.text}</td>
              <td className="px-3 py-2 font-mono text-gray-600 italic">{tok.lemma}</td>
              <td className="px-3 py-2">
                <span className={`badge ${posBadge(tok.pos)}`} title={tok.pos_full}>
                  {tok.pos}
                </span>
                <span className="ml-1.5 text-xs text-gray-500 hidden sm:inline">{tok.pos_full}</span>
              </td>
              <td className="px-3 py-2 text-xs text-gray-600">{tok.tag_full}</td>
              <td className="px-3 py-2">
                <span className="badge badge-gray font-mono" title={tok.dep_full}>{tok.dep}</span>
                <span className="ml-1.5 text-xs text-gray-500 hidden md:inline">{tok.dep_full}</span>
              </td>
              <td className="px-3 py-2 font-mono text-xs text-gray-500">{tok.head_index}</td>
              <td className="px-3 py-2">
                {tok.ent_type && (
                  <span className="badge badge-red">{tok.ent_type}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {visible.length === 0 && (
        <p className="text-center text-gray-400 py-8 text-sm">No tokens to display.</p>
      )}
    </div>
  )
}
