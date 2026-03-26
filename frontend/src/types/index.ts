// ─── Document (library) ───────────────────────────────────────────────────────

export interface DocumentListItem {
  id: number
  filename: string
  original_format: string
  uploaded_at: string
  word_count: number
  sentence_count: number
  avg_complexity: number
  total_tokens: number
}

export interface DocumentResponse {
  id: number
  filename: string
  original_format: string
  uploaded_at: string
  word_count: number
  sentence_count: number
}

export interface ProcessingSummary {
  document_id: number
  filename: string
  sentence_count: number
  token_count: number
  parse_duration_ms: number
}

// ─── Sentence ─────────────────────────────────────────────────────────────────

export interface SentenceListItem {
  id: number
  document_id: number
  index: number
  text: string
  complexity_score: number
  token_count: number
}

export interface SentenceResponse extends SentenceListItem {
  tokens: TokenResponse[]
}

// ─── Token ────────────────────────────────────────────────────────────────────

export interface TokenResponse {
  id: number
  sentence_id: number
  index: number
  text: string
  lemma: string
  pos: string
  pos_full: string
  tag: string
  tag_full: string
  dep: string
  dep_full: string
  head_index: number
  is_stop: boolean
  is_punct: boolean
  ent_type: string
}

// ─── Ephemeral analysis (no DB) ───────────────────────────────────────────────

export interface AnalyzeRequest {
  text: string
}

export interface TokenResult {
  index: number
  text: string
  lemma: string
  pos: string
  pos_full: string
  tag: string
  tag_full: string
  dep: string
  dep_full: string
  head_index: number
  is_stop: boolean
  is_punct: boolean
  ent_type: string
}

// ─── Constituency (phrase-structure) tree ─────────────────────────────────────

export interface ConstituencyNode {
  label: string          // e.g. "S", "NP", "VP", "PP", "NN"
  text: string           // span text
  children: ConstituencyNode[]
  start: number          // token start index (sentence-local)
  end: number            // token end index (exclusive)
}

export interface SentenceResult {
  index: number
  text: string
  complexity_score: number
  token_count: number
  tokens: TokenResult[]
  constituency_tree?: ConstituencyNode | null
}

export interface AnalyzeResponse {
  sentence_count: number
  token_count: number
  parse_duration_ms: number
  sentences: SentenceResult[]
}

// ─── Semantic parasites (Groq) ────────────────────────────────────────────────

export interface SemanticTreeNode {
  node_id: string
  word: string
  role: string
  children: SemanticTreeNode[]
}

export interface ParasiteItem {
  node_id: string
  word: string
  parasite_type: string
  reason: string
  suggestion: string
}

export interface AnalyzeParasitesResponse {
  parasites: ParasiteItem[]
  purity_score: number
}

// ─── Pattern search ───────────────────────────────────────────────────────────

export interface PatternQuery {
  source_pos: string
  dep_rel: string
  target_pos: string
}

export interface PatternMatch {
  sentence: SentenceListItem
  source_token_index: number
  target_token_index: number
  source_text: string
  target_text: string
}

export interface PatternSearchResponse {
  query: PatternQuery
  total: number
  matches: PatternMatch[]
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  total: number
  items: T[]
}
