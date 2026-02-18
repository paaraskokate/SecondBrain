import { useEffect } from 'react';
import { useTagsStore } from '@/src/stores/tags-store';

export function useTags() {
  const store = useTagsStore();

  useEffect(() => {
    store.loadTags();
  }, []);

  return store;
}
