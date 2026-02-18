import { useEffect, useState, useCallback } from 'react';
import * as NotesRepo from '@/src/database/notes-repository';
import type { Note } from '@/src/types';

export function useNote(id: string) {
  const [note, setNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setIsLoading(true);
    const result = await NotesRepo.getNoteById(id);
    setNote(result);
    setIsLoading(false);
  }, [id]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { note, isLoading, reload };
}
