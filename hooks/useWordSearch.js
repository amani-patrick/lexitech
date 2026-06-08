import { useCallback, useState } from 'react';
import { Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { fetchWordDefinition } from '../utils/api';
import { addToHistory } from '../utils/storage';

export function useWordSearch({ onSuccess, refreshHistory } = {}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchWord = useCallback(
    async (rawWord, { closeDrawer } = {}) => {
      const word = (rawWord || '').trim();
      if (!word) {
        const msg = 'Please enter a word to search.';
        setError(msg);
        return { ok: false, error: msg };
      }

      setError(null);
      setLoading(true);
      Keyboard.dismiss();

      try {
        const data = await fetchWordDefinition(word);
        await addToHistory(word);
        if (refreshHistory) await refreshHistory();
        if (closeDrawer) closeDrawer();

        router.replace({
          pathname: '/word/[word]',
          params: { word, data: JSON.stringify(data), notFound: '' },
        });

        onSuccess?.(word);
        return { ok: true };
      } catch (err) {
        if (err.response?.status === 404) {
          if (closeDrawer) closeDrawer();
          router.replace({
            pathname: '/word/[word]',
            params: { word, notFound: 'true', data: '' },
          });
          return { ok: false, notFound: true };
        }

        const message =
          err.message === 'Network Error' || !err.response
            ? 'Network error. Please check your connection and try again.'
            : 'Something went wrong. Please try again.';

        setError(message);
        return { ok: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    [router, onSuccess, refreshHistory]
  );

  const clearError = useCallback(() => setError(null), []);

  return { searchWord, loading, error, clearError, setError };
}
