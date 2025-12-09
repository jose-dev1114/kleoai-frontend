import { useState, useEffect } from "react";

export const useCardDisplayAnimation = (isLoading: boolean) => {
  const [displayState, setDisplayState] = useState<'hidden' | 'visible'>('hidden');

  useEffect(() => {
    // If still loading, keep hidden
    if (isLoading) {
      setDisplayState('hidden');
      return;
    }
    
    // After loading completes, wait 100ms then show with animation
    const timer = setTimeout(() => {
      setDisplayState('visible');
    }, 100);
    
    return () => clearTimeout(timer);
  }, [isLoading]);

  return { displayState };
};
