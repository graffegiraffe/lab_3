import { create } from 'zustand'
import type { AnalyzeResponse } from '../types'

interface UIState {
  // Ephemeral analysis result stored between Dashboard → Analysis page
  ephemeralResult: AnalyzeResponse | null
  ephemeralText: string

  setEphemeralResult: (result: AnalyzeResponse, text: string) => void
  clearEphemeralResult: () => void

  // Sidebar collapsed state
  sidebarCollapsed: boolean
  toggleSidebar: () => void
}

export const useUIStore = create<UIState>((set) => ({
  ephemeralResult: null,
  ephemeralText: '',

  setEphemeralResult: (result, text) =>
    set({ ephemeralResult: result, ephemeralText: text }),

  clearEphemeralResult: () =>
    set({ ephemeralResult: null, ephemeralText: '' }),

  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
}))
