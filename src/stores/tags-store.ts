import { create } from 'zustand';
import * as TagsRepo from '@/src/database/tags-repository';
import type { Tag, CreateTagInput } from '@/src/types';

interface TagsState {
  tags: Tag[];
  isLoading: boolean;
  error: string | null;
  loadTags: () => Promise<void>;
  createTag: (input: CreateTagInput) => Promise<string>;
  updateTag: (id: string, updates: Partial<CreateTagInput>) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;
}

export const useTagsStore = create<TagsState>((set, get) => ({
  tags: [],
  isLoading: false,
  error: null,

  loadTags: async () => {
    set({ isLoading: true, error: null });
    try {
      const tags = await TagsRepo.getAllTags();
      set({ tags, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  createTag: async (input) => {
    const id = await TagsRepo.createTag(input);
    await get().loadTags();
    return id;
  },

  updateTag: async (id, updates) => {
    await TagsRepo.updateTag(id, updates);
    await get().loadTags();
  },

  deleteTag: async (id) => {
    await TagsRepo.deleteTag(id);
    await get().loadTags();
  },
}));
