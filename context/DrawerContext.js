import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { clearSearchHistory, getSearchHistory } from '../utils/storage';

const DrawerContext = createContext(null);

export function DrawerProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const historyRevisionRef = useRef(0);

  const refreshHistory = useCallback(async () => {
    const revisionAtStart = historyRevisionRef.current;
    const items = await getSearchHistory();
    if (revisionAtStart !== historyRevisionRef.current) {
      return items;
    }
    setHistory(items);
    return items;
  }, []);

  const clearHistory = useCallback(async () => {
    historyRevisionRef.current += 1;
    await clearSearchHistory();
    setHistory([]);
    return [];
  }, []);

  const openDrawer = useCallback(() => {
    setIsOpen(true);
    refreshHistory();
  }, [refreshHistory]);

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleDrawer = useCallback(() => {
    setIsOpen((prev) => {
      if (!prev) refreshHistory();
      return !prev;
    });
  }, [refreshHistory]);

  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  return (
    <DrawerContext.Provider
      value={{
        isOpen,
        history,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        refreshHistory,
        clearHistory,
      }}
    >
      {children}
    </DrawerContext.Provider>
  );
}

export function useDrawer() {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error('useDrawer must be used within DrawerProvider');
  return ctx;
}
