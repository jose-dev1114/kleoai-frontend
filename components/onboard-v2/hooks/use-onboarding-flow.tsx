
import { useState, useEffect } from 'react';
 
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';

export const useOnboardingFlow = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isBackLoading, setIsBackLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const handleNext = async (validateCurrentStep: () => boolean, isLastStep: boolean) => {
    if (validateCurrentStep()) {
      try {
        // Set loading to true when Continue is clicked
        setIsLoading(true);
        setIsTransitioning(true);
        
        if (!isLastStep) {
          // Move to next step immediately
          setCurrentStep(currentStep + 1);
          
          // Reset loading state after transition
          setTimeout(() => {
            setIsLoading(false);
            setIsTransitioning(false);
          }, 300); // Matches CSS transition duration
        } else {
          // Last step - submit the form
          await handleSubmit();
        }
      } catch (error) {
        console.error('Error in handleNext:', error);
        toast.error('Something went wrong. Please try again.');
      } finally {
        // Ensure loading states are reset
        setIsLoading(false);
        setIsTransitioning(false);
      }
    }
  };
  
  const handleBack = () => {
    if (currentStep > 0) {
      // Skip the loading step when going back
      const targetStep = currentStep === 3 ? 2 : currentStep - 1;
      
      // Set back loading to true when Back is clicked
      setIsBackLoading(true);
      setIsTransitioning(true);
      
      // Add a small delay for the transition to be visible
      setTimeout(() => {
        setCurrentStep(targetStep);
        
        // After changing step, wait a bit before allowing new interactions
        setTimeout(() => {
          setIsBackLoading(false);
          setIsTransitioning(false);
        }, 300); // Matches CSS transition duration
      }, 300); // Time to allow fade out
    }
  };
  
  const handleSubmit = async () => {
    try {
      // Show success message
      toast.success("Onboarding completed successfully!");
      
      // Immediate redirect to calendar
      await router.push("/calendar");
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      toast.error('Failed to complete onboarding. Please try again.');
      throw error; // Re-throw to be caught by handleNext
    }
  };
  
  return {
    currentStep,
    setCurrentStep,
    isLoading,
    isBackLoading,
    isTransitioning,
    handleNext,
    handleBack
  };
};
