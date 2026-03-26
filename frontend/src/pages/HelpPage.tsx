import PageHeader from '../components/ui/PageHeader'

interface Section {
  id: string
  title: string
  content: React.ReactNode
}

const POS_TABLE_ROWS = [
  ['ADJ',   'Adjective',                  '"happy", "blue", "large"'],
  ['ADP',   'Adposition',                 '"in", "on", "at", "between"'],
  ['ADV',   'Adverb',                     '"quickly", "very", "however"'],
  ['AUX',   'Auxiliary verb',             '"is", "will", "have", "should"'],
  ['CCONJ', 'Coordinating conjunction',   '"and", "but", "or"'],
  ['DET',   'Determiner',                 '"the", "a", "this", "those"'],
  ['INTJ',  'Interjection',               '"oh", "wow", "hey"'],
  ['NOUN',  'Noun',                       '"book", "city", "idea"'],
  ['NUM',   'Numeral',                    '"one", "2024", "first"'],
  ['PART',  'Particle',                   '"\'s", "not", "up" (phrasal verb)'],
  ['PRON',  'Pronoun',                    '"he", "they", "it", "who"'],
  ['PROPN', 'Proper noun',                '"London", "Shakespeare", "NASA"'],
  ['PUNCT', 'Punctuation',               '".", ",", "—"'],
  ['SCONJ', 'Subordinating conjunction', '"although", "because", "while"'],
  ['SYM',   'Symbol',                     '"$", "%", "©"'],
  ['VERB',  'Verb',                       '"run", "analyse", "consider"'],
  ['X',     'Other / unknown',            'foreign words, typos'],
]

const DEP_TABLE_ROWS = [
  ['ROOT',    'Root of the sentence — the main predicate.'],
  ['nsubj',   'Nominal subject — the noun phrase acting as subject.'],
  ['dobj',    'Direct object — what the verb acts upon.'],
  ['iobj',    'Indirect object — the secondary recipient of the verb\'s action.'],
  ['amod',    'Adjectival modifier — an adjective modifying a noun.'],
  ['advmod',  'Adverbial modifier — an adverb modifying a verb or adjective.'],
  ['det',     'Determiner — article or demonstrative attached to a noun.'],
  ['prep',    'Prepositional modifier — a preposition phrase attached to a head.'],
  ['pobj',    'Object of preposition — noun inside a prepositional phrase.'],
  ['compound','Compound — two nouns forming a compound expression.'],
  ['aux',     'Auxiliary — a helper verb (be, have, will…).'],
  ['ccomp',   'Clausal complement — an embedded finite clause.'],
  ['relcl',   'Relative clause — a clause modifying a noun ("the book that I read").'],
  ['xcomp',   'Open clausal complement — infinitive/participial clause as complement.'],
  ['conj',    'Conjunct — one of several coordinated elements.'],
  ['cc',      'Coordinating conjunction linking two conjuncts.'],
  ['mark',    'Marker — a subordinating conjunction ("because", "that", "if").'],
  ['neg',     'Negation modifier ("not", "never").'],
  ['punct',   'Punctuation mark attached to the sentence head.'],
]

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-brand-100 mt-3">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-brand-50">
            {headers.map((h) => (
              <th key={h} className="px-4 py-2.5 text-left font-semibold text-brand-700 whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={`border-t border-brand-50 ${i % 2 === 0 ? 'bg-white' : 'bg-brand-50/30'}`}>
              {row.map((cell, j) => (
                <td key={j} className={`px-4 py-2 ${j === 0 ? 'font-mono font-semibold text-brand-700' : 'text-gray-700'}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Code({ children }: { children: string }) {
  return <code className="font-mono bg-brand-50 text-brand-800 px-1.5 py-0.5 rounded text-sm">{children}</code>
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 p-4 bg-brand-50 border border-brand-200 rounded-xl mt-4 text-sm text-brand-800">
      <span className="text-xl flex-shrink-0">💡</span>
      <div>{children}</div>
    </div>
  )
}

const SECTIONS: Section[] = [
  {
    id: 'overview',
    title: '1. Overview',
    content: (
      <div className="space-y-3 text-sm text-gray-700 leading-relaxed">
        <p>
          <strong>SyntaxLens</strong> is an automatic syntactic analysis tool for English text.
          It uses the <strong>spaCy</strong> NLP library with the <Code>en_core_web_lg</Code> model to
          perform:
        </p>
        <ul className="list-disc ml-5 space-y-1">
          <li><strong>Tokenisation</strong> — splitting text into words and punctuation marks.</li>
          <li><strong>Lemmatisation</strong> — finding the base (dictionary) form of each token.</li>
          <li><strong>Part-of-Speech (POS) tagging</strong> — assigning both coarse UD and fine Penn Treebank tags with full English descriptions.</li>
          <li><strong>Dependency parsing</strong> — determining the head–dependent syntactic structure of every sentence.</li>
          <li><strong>Named Entity Recognition</strong> — labelling tokens that belong to named entities (persons, places, organisations, etc.).</li>
          <li><strong>Complexity scoring</strong> — a normalised [0, 100] score combining tree depth, clause count, and dependency distances.</li>
        </ul>
        <Note>
          Only plain-text <Code>.txt</Code> files are accepted. PDF, DOCX, RTF, and HTML files are
          not supported.
        </Note>
      </div>
    ),
  },
  {
    id: 'upload',
    title: '2. Uploading & Analysing Text',
    content: (
      <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
        <p>There are two ways to analyse text:</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="card p-4 border-brand-200">
            <h4 className="font-semibold text-gray-900 mb-2">📂 Upload a .txt File</h4>
            <ol className="list-decimal ml-4 space-y-1">
              <li>Go to the <strong>Dashboard</strong>.</li>
              <li>Click the <em>Upload File</em> tab.</li>
              <li>Drag a <Code>.txt</Code> file onto the drop-zone, or click to browse.</li>
              <li>The file is sent to the server, analysed, and saved to the <strong>Document Library</strong>.</li>
              <li>You are redirected to the full analysis view automatically.</li>
            </ol>
          </div>
          <div className="card p-4 border-brand-200">
            <h4 className="font-semibold text-gray-900 mb-2">✏️ Paste Text</h4>
            <ol className="list-decimal ml-4 space-y-1">
              <li>Go to the <strong>Dashboard</strong>.</li>
              <li>Click the <em>Paste Text</em> tab.</li>
              <li>Type or paste your English text into the editor.</li>
              <li>Click <strong>Analyse Text</strong>.</li>
              <li>Results appear immediately — <em>they are not saved</em> to the library.</li>
            </ol>
          </div>
        </div>
        <Note>
          You can also load a <Code>.txt</Code> file directly into the paste editor using the
          <em> Load .txt</em> button. This lets you review and edit the text before analysing it.
        </Note>
      </div>
    ),
  },
  {
    id: 'results',
    title: '3. Reading the Analysis Results',
    content: (
      <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
        <p>
          Each sentence is shown in a collapsible panel. Click a panel to expand it and switch
          between two views using the tab bar:
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="card p-4">
            <h4 className="font-semibold mb-2">🌳 Dependency Tree</h4>
            <p>
              Two visualisation modes: <strong>Иерархия</strong> (hierarchical tree) and{' '}
              <strong>Дуги</strong> (arc diagram). The hierarchical view shows the root at the top
              (level L0), direct dependents at L1, and so on — making the syntactic structure clear.
              The arc view follows spaCy's <em>displaCy</em> style: tokens left to right with curved
              arcs above. Both show dependency labels (e.g. <Code>nsubj</Code>) and highlight the
              root in gold.
            </p>
            <p className="mt-2">Hover over any POS tag or relation label for the full English description.</p>
          </div>
          <div className="card p-4">
            <h4 className="font-semibold mb-2">🏷️ POS Table</h4>
            <p>
              A tabular view listing every token with its lemma, coarse POS, fine-grained tag,
              dependency relation (all with full descriptions), head token index, and any
              named-entity label.
            </p>
            <p className="mt-2">
              For documents saved in the library, a <strong>CSV</strong> download button is also
              available per sentence.
            </p>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-gray-900 mb-1">Complexity Score</h4>
          <p>
            Each sentence is assigned a <em>complexity score</em> on a normalised 0–100 scale.
            The score combines:
          </p>
          <ul className="list-disc ml-5 mt-1 space-y-0.5">
            <li>Syntactic tree depth (longest root-to-leaf path)</li>
            <li>Number of subordinate clauses (relative, adverbial, clausal complements)</li>
            <li>Average dependency distance between a token and its head</li>
            <li>Logarithm of token count</li>
          </ul>
          <div className="flex flex-wrap gap-2 mt-2">
            {[
              { label: 'Simple (0–24)', cls: 'complexity-low' },
              { label: 'Moderate (25–49)', cls: 'complexity-medium' },
              { label: 'Complex (50–74)', cls: 'complexity-high' },
              { label: 'Very Complex (75–100)', cls: 'complexity-very-high' },
            ].map((b) => (
              <span key={b.label} className={`badge ${b.cls}`}>{b.label}</span>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'pos-reference',
    title: '4. POS Tag Reference (Universal Dependencies)',
    content: (
      <div className="text-sm text-gray-700">
        <p className="mb-3 leading-relaxed">
          The coarse POS tags follow the{' '}
          <a href="https://universaldependencies.org/u/pos/" target="_blank" rel="noreferrer"
            className="text-brand-600 hover:underline">
            Universal Dependencies
          </a>{' '}
          tagset. The fine-grained tags use the Penn Treebank conventions.
        </p>
        <Table
          headers={['Tag', 'Full Name', 'Examples']}
          rows={POS_TABLE_ROWS}
        />
      </div>
    ),
  },
  {
    id: 'dep-reference',
    title: '5. Dependency Relation Reference',
    content: (
      <div className="text-sm text-gray-700">
        <p className="mb-3 leading-relaxed">
          The most common dependency labels returned by spaCy's English parser:
        </p>
        <Table
          headers={['Label', 'Description']}
          rows={DEP_TABLE_ROWS}
        />
        <p className="mt-3 text-gray-500">
          For the complete list see the{' '}
          <a href="https://spacy.io/models/en" target="_blank" rel="noreferrer"
            className="text-brand-600 hover:underline">
            spaCy English model documentation
          </a>.
        </p>
      </div>
    ),
  },
  {
    id: 'export',
    title: '6. Exporting Results',
    content: (
      <div className="space-y-3 text-sm text-gray-700 leading-relaxed">
        <p>Results can be exported in two formats:</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="card p-4">
            <h4 className="font-semibold mb-1">JSON</h4>
            <p>
              Structured machine-readable format containing the full document metadata and all
              sentences with their tokens and complete POS/dependency annotations.
              Ideal for further processing in Python or other tools.
            </p>
          </div>
          <div className="card p-4">
            <h4 className="font-semibold mb-1">Plain Text (.txt)</h4>
            <p>
              Human-readable tabular report with one row per token showing the form, lemma,
              full POS name, full tag description, full dependency label, and head index.
            </p>
          </div>
        </div>
        <p>
          For documents in the library, use the <strong>Export JSON</strong> / <strong>Export TXT</strong>{' '}
          buttons at the top of the document view.
          For ephemeral (paste) analyses, use the <strong>Save JSON</strong> / <strong>Save TXT</strong>{' '}
          buttons in the analysis header.
          Individual sentence tokens can also be downloaded as <strong>CSV</strong> from each
          sentence panel.
        </p>
      </div>
    ),
  },
  {
    id: 'library',
    title: '7. Document Library',
    content: (
      <div className="space-y-2 text-sm text-gray-700 leading-relaxed">
        <p>
          Every file uploaded through the <em>Upload File</em> flow is saved in the Document Library.
          From the library you can:
        </p>
        <ul className="list-disc ml-5 space-y-1">
          <li>Browse all uploaded documents with summary statistics.</li>
          <li>Open any document to review its full sentence-by-sentence analysis.</li>
          <li>Export the analysis as JSON or TXT.</li>
          <li>Delete documents you no longer need (this removes all associated data permanently).</li>
        </ul>
        <Note>
          Paste-and-analyse results are <strong>not</strong> saved to the library. Use the
          <em> Upload File</em> flow if you need to persist results.
        </Note>
      </div>
    ),
  },
  {
    id: 'faq',
    title: '8. FAQ',
    content: (
      <div className="space-y-5 text-sm text-gray-700">
        {[
          {
            q: 'What file formats are accepted?',
            a: 'Only plain-text (.txt) files encoded in UTF-8 (or latin-1 as a fallback). All other formats (PDF, DOCX, RTF, HTML) are rejected at upload time.',
          },
          {
            q: 'What language does the analyser support?',
            a: 'English only. The backend uses spaCy\'s en_core_web_lg model, which is trained on English text. Providing text in other languages will yield incorrect or meaningless results.',
          },
          {
            q: 'How large can my files be?',
            a: 'Up to 50 MB per file. For very large files, processing may take up to a minute.',
          },
          {
            q: 'Why does the dependency tree show only the first 60 tokens?',
            a: 'Longer sentences produce extremely wide diagrams that are hard to read on screen. The full token data is always available in the POS table.',
          },
          {
            q: 'Are my texts stored permanently?',
            a: 'Files uploaded through the Upload flow are stored in a PostgreSQL database until you delete them. Paste-and-analyse results are never written to the database.',
          },
        ].map(({ q, a }) => (
          <div key={q} className="border-l-4 border-brand-300 pl-4">
            <p className="font-semibold text-gray-900">{q}</p>
            <p className="mt-1">{a}</p>
          </div>
        ))}
      </div>
    ),
  },
]

export default function HelpPage() {
  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <PageHeader
        title="Help / User Guide"
        subtitle="Everything you need to know about using SyntaxLens."
      />

      {/* Table of contents */}
      <div className="card p-5 mb-8">
        <p className="section-title mb-3">Contents</p>
        <ul className="space-y-1">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="text-sm text-brand-700 hover:text-brand-900 hover:underline"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Sections */}
      <div className="space-y-10">
        {SECTIONS.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-brand-500 rounded-full block" />
              {s.title}
            </h2>
            {s.content}
          </section>
        ))}
      </div>
    </div>
  )
}
