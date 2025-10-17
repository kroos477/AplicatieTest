import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Custom hook for AsyncStorage with state management
 * Automatically syncs state with AsyncStorage
 */
export function useAsyncStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T) => Promise<void>, boolean, Error | null] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  // Load value on mount
  useEffect(() => {
    loadValue();
  }, [key]);

  const loadValue = async () => {
    try {
      setLoading(true);
      const item = await AsyncStorage.getItem(key);
      if (item !== null) {
        setStoredValue(JSON.parse(item));
      }
      setError(null);
    } catch (err) {
      setError(err as Error);
      console.error(`Error loading ${key}:`, err);
    } finally {
      setLoading(false);
    }
  };

  const setValue = useCallback(
    async (value: T) => {
      try {
        setStoredValue(value);
        await AsyncStorage.setItem(key, JSON.stringify(value));
        setError(null);
      } catch (err) {
        setError(err as Error);
        console.error(`Error saving ${key}:`, err);
      }
    },
    [key]
  );

  return [storedValue, setValue, loading, error];
}

export default useAsyncStorage;
