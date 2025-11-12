
"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Checkup } from '@/types';

const HISTORY_STORAGE_KEY = 'fieldmaster-checkup-history';

export function useHistory() {
  const [history, setHistory] = useState<Checkup[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to load history from localStorage", error);
    } finally {
        setIsHistoryLoading(false);
    }
  }, []);

  const addHistoryItem = useCallback((item: Omit<Checkup, 'id' | 'date'>) => {
    setHistory(prevHistory => {
      const newHistory: Checkup[] = [
        {
          ...item,
          id: new Date().toISOString(),
          date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        },
        ...prevHistory,
      ];
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(newHistory));
      } catch (error) {
        console.error("Failed to save history to localStorage", error);
      }
      return newHistory;
    });
  }, []);

  return { history, addHistoryItem, isHistoryLoading };
}
