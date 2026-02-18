import { useEffect } from 'react';
import { useNotesStore } from '@/src/stores/notes-store';

export function useNotes() {
  const store = useNotesStore();

  useEffect(() => {
    store.loadNotes();
  }, []);

  return store;
}
