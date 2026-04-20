import { useEffect, useState } from 'react';
import { initializeDatabase } from '@/src/database/schema';

export function useDatabase() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initializeDatabase()
      .catch((err) => {
        console.error('[useDatabase] initializeDatabase failed:', err);
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => setIsReady(true));
  }, []);

  return { isReady, error };
}
