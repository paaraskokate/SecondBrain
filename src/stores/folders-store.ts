import { create } from 'zustand';
import * as FoldersRepo from '@/src/database/folders-repository';
import type { FolderWithCount, CreateFolderInput } from '@/src/types';

interface FoldersState {
  folders: FolderWithCount[];
  isLoading: boolean;
  error: string | null;
  loadFolders: () => Promise<void>;
  createFolder: (input: CreateFolderInput) => Promise<string>;
  renameFolder: (id: string, name: string) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
}

export const useFoldersStore = create<FoldersState>((set, get) => ({
  folders: [],
  isLoading: false,
  error: null,

  loadFolders: async () => {
    set({ isLoading: true, error: null });
    try {
      const folders = await FoldersRepo.getAllFolders();
      set({ folders, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  createFolder: async (input) => {
    const id = await FoldersRepo.createFolder(input);
    await get().loadFolders();
    return id;
  },

  renameFolder: async (id, name) => {
    await FoldersRepo.renameFolder(id, name);
    await get().loadFolders();
  },

  deleteFolder: async (id) => {
    await FoldersRepo.deleteFolder(id);
    await get().loadFolders();
  },
}));
