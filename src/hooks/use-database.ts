import { useEffect, useState } from 'react';
import { initializeDatabase } from '@/src/database/schema';

export function useDatabase() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initializeDatabase()
      .then(() => setIsReady(true))
      .catch((err) => setError(err.message));
  }, []);

  return { isReady, error };
}
