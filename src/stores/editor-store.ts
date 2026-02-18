import { create } from 'zustand';
import type { EditorMode } from '@/src/types';

interface EditorState {
  mode: EditorMode;
  hasUnsavedChanges: boolean;
  currentTitle: string;
  currentContent: string;
  setMode: (mode: EditorMode) => void;
  toggleMode: () => void;
  setTitle: (title: string) => void;
  setContent: (content: string) => void;
  markSaved: () => void;
  reset: () => void;
  initFromNote: (title: string, content: string) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  mode: 'preview',
  hasUnsavedChanges: false,
  currentTitle: '',
  currentContent: '',

  setMode: (mode) => set({ mode }),
  toggleMode: () => set((s) => ({ mode: s.mode === 'edit' ? 'preview' : 'edit' })),
  setTitle: (title) => set({ currentTitle: title, hasUnsavedChanges: true }),
  setContent: (content) => set({ currentContent: content, hasUnsavedChanges: true }),
  markSaved: () => set({ hasUnsavedChanges: false }),
  reset: () => set({ mode: 'preview', hasUnsavedChanges: false, currentTitle: '', currentContent: '' }),
  initFromNote: (title, content) => set({ currentTitle: title, currentContent: content, hasUnsavedChanges: false, mode: 'preview' }),
}));
