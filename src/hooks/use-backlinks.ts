import { useEffect, useState } from 'react';
import * as LinksRepo from '@/src/database/links-repository';
import type { Note } from '@/src/types';

export function useBacklinks(noteId: string) {
  const [backlinks, setBacklinks] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    LinksRepo.getBacklinks(noteId)
      .then(setBacklinks)
      .finally(() => setIsLoading(false));
  }, [noteId]);

  return { backlinks, isLoading };
}
