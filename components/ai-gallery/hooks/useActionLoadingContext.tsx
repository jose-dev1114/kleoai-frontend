
import React, { createContext, useContext, useState, ReactNode } from 'react';

type LoadingAction = {
  imageIndex: number;
  actionType: 'edit' | 'magicErase' | 'createPost' | 'download' | 'favorite' | null;
};

interface ActionLoadingContextType {
  loadingAction: LoadingAction | null;
  setLoadingAction: (action: LoadingAction | null) => void;
  isActionLoading: boolean;
  isImageActionLoading: (index: number) => boolean;
  shouldReduceOpacity: (index: number) => boolean;
}

const ActionLoadingContext = createContext<ActionLoadingContextType | undefined>(undefined);

export const ActionLoadingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [loadingAction, setLoadingAction] = useState<LoadingAction | null>(null);
  
  const isActionLoading = loadingAction !== null;
  
  const isImageActionLoading = (index: number): boolean => {
    return loadingAction !== null && loadingAction.imageIndex === index;
  };
  
  const shouldReduceOpacity = (index: number): boolean => {
    return loadingAction !== null && loadingAction.imageIndex !== index;
  };
  
  return (
    <ActionLoadingContext.Provider 
      value={{ 
        loadingAction, 
        setLoadingAction, 
        isActionLoading,
        isImageActionLoading,
        shouldReduceOpacity
      }}
    >
      {children}
    </ActionLoadingContext.Provider>
  );
};

export const useActionLoading = (): ActionLoadingContextType => {
  const context = useContext(ActionLoadingContext);
  if (context === undefined) {
    throw new Error('useActionLoading must be used within an ActionLoadingProvider');
  }
  return context;
};
