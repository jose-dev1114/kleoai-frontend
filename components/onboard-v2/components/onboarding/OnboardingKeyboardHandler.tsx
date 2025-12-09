
import React, { useEffect } from 'react';

interface OnboardingKeyboardHandlerProps {
  currentStep: number;
  orgName: string;
  orgUrl: string;
  isLoading: boolean;
  isBackLoading: boolean;
  isTransitioning: boolean;
  handleStepNext: () => void;
}

const OnboardingKeyboardHandler: React.FC<OnboardingKeyboardHandlerProps> = ({
  currentStep,
  orgName,
  orgUrl,
  isLoading,
  isBackLoading,
  isTransitioning,
  handleStepNext,
}) => {
  // Add event listener for Enter key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle Enter key and when no loading states are active
      if (e.key === 'Enter' && !isLoading && !isBackLoading && !isTransitioning) {
        // For step 0, check validation criteria before proceeding
        if (currentStep === 0) {
          // Only proceed if organization name and URL meet requirements
          if (orgName.trim().length >= 3 && orgUrl.trim() !== '') {
            e.preventDefault(); // Prevent default form submission
            handleStepNext();
          }
        } else if (currentStep >= 1) {
          e.preventDefault(); // Prevent default form submission
          handleStepNext();
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStep, orgName, orgUrl, isLoading, isBackLoading, isTransitioning, handleStepNext]);
  
  return null; // This is a behavior-only component with no UI
};

export default OnboardingKeyboardHandler;
