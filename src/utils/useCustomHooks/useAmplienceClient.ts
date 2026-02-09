import { fetchAllBrandPages } from '@utils/cms/amplience';
import { useState, useEffect } from 'react';

export function useBrandPages(locale?: string) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const pages = await fetchAllBrandPages(locale);
        setData(pages);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [locale]);

  return { data, loading, error };
}