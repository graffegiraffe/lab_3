/**
 * Centralised API functions.  All HTTP calls go through here so pages stay clean.
 */
import type {
  AnalyzeRequest,
  AnalyzeResponse,
  AnalyzeParasitesResponse,
  DocumentListItem,
  DocumentResponse,
  PaginatedResponse,
  SemanticTreeNode,
  PatternQuery,
  PatternSearchResponse,
  ProcessingSummary,
  SentenceListItem,
  SentenceResponse,
  TokenResponse,
} from '../types'
import client from './client'

// ─── Documents ────────────────────────────────────────────────────────────────

export async function uploadDocument(file: File): Promise<ProcessingSummary> {
  const form = new FormData()
  form.append('file', file)
  const { data } = await client.post<ProcessingSummary>('/documents/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function listDocuments(
  offset = 0,
  limit = 20,
): Promise<PaginatedResponse<DocumentListItem>> {
  const { data } = await client.get<PaginatedResponse<DocumentListItem>>('/documents', {
    params: { offset, limit },
  })
  return data
}

export async function getDocument(id: number): Promise<DocumentResponse> {
  const { data } = await client.get<DocumentResponse>(`/documents/${id}`)
  return data
}

export async function deleteDocument(id: number): Promise<void> {
  await client.delete(`/documents/${id}`)
}

// ─── Sentences ────────────────────────────────────────────────────────────────

export interface SentenceFilters {
  offset?: number
  limit?: number
  min_complexity?: number
  max_complexity?: number
  keyword?: string
}

export async function listSentences(
  documentId: number,
  filters: SentenceFilters = {},
): Promise<PaginatedResponse<SentenceListItem>> {
  const { data } = await client.get<PaginatedResponse<SentenceListItem>>(
    `/documents/${documentId}/sentences`,
    { params: filters },
  )
  return data
}

export async function getSentence(sentenceId: number): Promise<SentenceResponse> {
  const { data } = await client.get<SentenceResponse>(`/sentences/${sentenceId}`)
  return data
}

// ─── Tokens ───────────────────────────────────────────────────────────────────

export async function getTokens(sentenceId: number): Promise<TokenResponse[]> {
  const { data } = await client.get<TokenResponse[]>(`/sentences/${sentenceId}/tokens`)
  return data
}

export function exportTokensCsvUrl(sentenceId: number): string {
  return `/api/sentences/${sentenceId}/tokens/csv`
}

// ─── Ephemeral analysis ───────────────────────────────────────────────────────

export async function analyzeText(body: AnalyzeRequest): Promise<AnalyzeResponse> {
  const { data } = await client.post<AnalyzeResponse>('/analyze', body)
  return data
}

export async function analyzeParasites(body: {
  sentence: string
  tree: SemanticTreeNode
}): Promise<AnalyzeParasitesResponse> {
  const { data } = await client.post<AnalyzeParasitesResponse>('/analyze-parasites', body)
  return data
}

// ─── Pattern search ───────────────────────────────────────────────────────────

export async function searchPatterns(query: PatternQuery): Promise<PatternSearchResponse> {
  const { data } = await client.post<PatternSearchResponse>('/patterns/search', query)
  return data
}

// ─── Export ───────────────────────────────────────────────────────────────────

export function exportDocumentUrl(documentId: number, format: 'json' | 'txt'): string {
  return `/api/documents/${documentId}/export?format=${format}`
}
