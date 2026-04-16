import { create } from 'zustand';
import * as NotesRepo from '@/src/database/notes-repository';
import * as LinksRepo from '@/src/database/links-repository';
import { parseWikiLinks } from '@/src/utils/wiki-link-parser';
import type { Note, CreateNoteInput, UpdateNoteInput } from '@/src/types';

async function syncLinksForContent(noteId: string, content: string) {
  const links = parseWikiLinks(content);
  if (links.length > 0) {
    const titleMap = await LinksRepo.resolveNoteTitleMap();
    const targetIds = links
      .map(l => titleMap.get(l.title.toLowerCase()))
      .filter((id): id is string => id !== undefined);
    await LinksRepo.syncNoteLinks(noteId, targetIds);
  } else {
    await LinksRepo.syncNoteLinks(noteId, []);
  }
}

interface NotesState {
  notes: Note[];
  favorites: Note[];
  isLoading: boolean;
  error: string | null;
  loadNotes: () => Promise<void>;
  loadFavoriteNotes: () => Promise<void>;
  loadNotesByFolder: (folderId: string) => Promise<void>;
  createNote: (input: CreateNoteInput) => Promise<string>;
  updateNote: (input: UpdateNoteInput) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  toggleArchive: (id: string) => Promise<void>;
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  favorites: [],
  isLoading: false,
  error: null,

  loadNotes: async () => {
    set({ isLoading: true, error: null });
    try {
      const notes = await NotesRepo.getAllNotes();
      set({ notes, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  loadFavoriteNotes: async () => {
    set({ isLoading: true, error: null });
    try {
      const favorites = await NotesRepo.getFavoriteNotes();
      set({ favorites, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  loadNotesByFolder: async (folderId: string) => {
    set({ isLoading: true });
    try {
      const notes = await NotesRepo.getNotesByFolder(folderId);
      set({ notes, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  createNote: async (input) => {
    const id = await NotesRepo.createNote(input);
    await syncLinksForContent(id, input.content);
    await get().loadNotes();
    return id;
  },

  updateNote: async (input) => {
    await NotesRepo.updateNote(input);
    if (input.content !== undefined) {
      await syncLinksForContent(input.id, input.content);
    }
    await get().loadNotes();
  },

  deleteNote: async (id) => {
    await NotesRepo.deleteNote(id);
    await get().loadNotes();
  },

  togglePin: async (id) => {
    const note = get().notes.find(n => n.id === id);
    if (!note) return;
    await NotesRepo.updateNote({ id, is_pinned: note.is_pinned ? 0 : 1 });
    await get().loadNotes();
  },

  toggleFavorite: async (id) => {
    // Favorites are stored as is_pinned
    const allNotes = [...get().notes, ...get().favorites];
    const note = allNotes.find(n => n.id === id);
    if (!note) {
      // Try loading from DB directly
      const dbNote = await NotesRepo.getNoteById(id);
      if (!dbNote) return;
      await NotesRepo.updateNote({ id, is_pinned: dbNote.is_pinned ? 0 : 1 });
    } else {
      await NotesRepo.updateNote({ id, is_pinned: note.is_pinned ? 0 : 1 });
    }
    await get().loadNotes();
    await get().loadFavoriteNotes();
  },

  toggleArchive: async (id) => {
    const note = get().notes.find(n => n.id === id);
    if (!note) return;
    await NotesRepo.updateNote({ id, is_archived: note.is_archived ? 0 : 1 });
    await get().loadNotes();
  },
}));
