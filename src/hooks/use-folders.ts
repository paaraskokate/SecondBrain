import { useEffect } from 'react';
import { useFoldersStore } from '@/src/stores/folders-store';

export function useFolders() {
  const store = useFoldersStore();

  useEffect(() => {
    store.loadFolders();
  }, []);

  return store;
}
