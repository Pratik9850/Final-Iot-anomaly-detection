import React, { createContext, useState, useContext, ReactNode } from 'react';
import type { AppContextType, AppState, Toast, TrainedModel, ModelType } from '../types';

const defaultState: AppState = {
  isDataProcessed: false,
  processedData: null,
  isModelTrained: false,
  trainedModel: null,
  modelType: null,
  toasts: [],
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(defaultState);

  const setData = (data: AppState['processedData']) => {
    setState(prevState => ({
      ...prevState,
      processedData: data,
      isDataProcessed: !!data,
    }));
  };

  const setModel = (model: TrainedModel | null, type: ModelType | null) => {
    setState(prevState => ({
      ...prevState,
      trainedModel: model,
      modelType: type,
      isModelTrained: !!model,
    }));
  };

  const addToast = (message: string, type: Toast['type']) => {
    const id = Date.now();
    setState(prevState => ({
      ...prevState,
      toasts: [...prevState.toasts, { id, message, type }],
    }));
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: number) => {
    setState(prevState => ({
      ...prevState,
      toasts: prevState.toasts.filter(toast => toast.id !== id),
    }));
  };

  const value = {
    ...state,
    setData,
    setModel,
    addToast,
    removeToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
};