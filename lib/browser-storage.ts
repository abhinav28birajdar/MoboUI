import type { StateStorage } from 'zustand/middleware'

/** localStorage may be unavailable in private browsing or full. Never break rendering. */
export const browserStorage: StateStorage = {
  getItem(name) { try { return localStorage.getItem(name) } catch { return null } },
  setItem(name, value) {
    try { localStorage.setItem(name, value) }
    catch { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('moboui-storage-error')) }
  },
  removeItem(name) { try { localStorage.removeItem(name) } catch { /* The in-memory workspace still works. */ } },
}
