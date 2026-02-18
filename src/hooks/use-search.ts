import { useState, useCallback, useRef, useEffect } from 'react';
import * as NotesRepo from '@/src/database/notes-repository';
import type { Note, SearchFilters } from '@/src/types';

export function useSearch() {
  const [results, setResults] = useState<Note[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    tag_ids: [],
    folder_id: null,
    include_archived: false,
  });

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const executeSearch = useCallback(async (currentFilters: SearchFilters) => {
    const hasAnyFilter = currentFilters.query.trim() || currentFilters.tag_ids.length > 0 || currentFilters.folder_id;
    if (!hasAnyFilter) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    try {
      const notes = await NotesRepo.searchNotesWithFilters(
        currentFilters.query,
        currentFilters.tag_ids,
        currentFilters.folder_id,
        currentFilters.include_archived
      );
      setResults(notes);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const updateFilters = useCallback((partial: Partial<SearchFilters>) => {
    setFilters(prev => {
      const next = { ...prev, ...partial };

      if (partial.query !== undefined) {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => executeSearch(next), 300);
      } else {
        executeSearch(next);
      }

      return next;
    });
  }, [executeSearch]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return { results, isSearching, filters, updateFilters };
}
