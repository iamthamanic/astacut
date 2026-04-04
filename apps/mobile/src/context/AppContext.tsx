import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { CheckTextResponse, CheckLinkResponse } from '@astacut/shared';

interface AppState {
  currentResult: CheckTextResponse | CheckLinkResponse | null;
  history: (CheckTextResponse | CheckLinkResponse)[];
  loading: boolean;
  error: string | null;
}

interface AppContextType extends AppState {
  setCurrentResult: (result: CheckTextResponse | CheckLinkResponse | null) => void;
  addToHistory: (result: CheckTextResponse | CheckLinkResponse) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentResult, setCurrentResult] = useState<CheckTextResponse | CheckLinkResponse | null>(null);
  const [history, setHistory] = useState<(CheckTextResponse | CheckLinkResponse)[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addToHistory = (result: CheckTextResponse | CheckLinkResponse) => {
    setHistory(prev => [result, ...prev].slice(0, 50)); // Keep last 50
  };

  const clearError = () => setError(null);

  return (
    <AppContext.Provider
      value={{
        currentResult,
        history,
        loading,
        error,
        setCurrentResult,
        addToHistory,
        setLoading,
        setError,
        clearError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
