
import { useOnboardingState } from './use-onboarding-state';
import { useOnboardingFlow } from './use-onboarding-flow';
import { useOnboardingValidation } from './use-onboarding-validation';

export const useOnboardingNavigation = () => {
  // Use our custom hooks
  const { orgName, orgUrl } = useOnboardingState();
  
  // Use navigation hook
  const {
    currentStep,
    isLoading,
    isBackLoading,
    isTransitioning,
    handleNext,
    handleBack
  } = useOnboardingFlow();
  
  // Use validation hook
  const { validateStep } = useOnboardingValidation({
    orgName, 
    orgUrl, 
    businessType: "",  // These will be overridden in the useOnboardingValidation hook
    setNameError: () => {},
    setUrlError: () => {},
    setBusinessTypeError: () => {},
  });
  
  // Adapter for handleNext to include validation
  const handleStepNext = (
    currentStep: number, 
    setIsFirstStepSubmitting: (value: boolean) => void,
    setIsSecondStepSubmitting: (value: boolean) => void,
    setIsSubscriptionStepSubmitting: (value: boolean) => void
  ) => {
    // We'll let the button disable state handle the validation UI
    // But still perform the validation before proceeding
    if (currentStep === 0) {
      if (validateStep(currentStep)) {
        // Disable the form before proceeding
        setIsFirstStepSubmitting(true);
        handleNext(() => true, false);
      }
    } else if (currentStep === 1) {
      // For second step, disable form when continuing
      if (validateStep(currentStep)) {
        setIsSecondStepSubmitting(true);
        handleNext(() => true, false);
      }
    } else if (currentStep === 2) {
      // For subscription plan step, disable form when continuing
      // This is now the last step before loading
      setIsSubscriptionStepSubmitting(true);
      handleNext(() => validateStep(currentStep), true);
    } else {
      // Handle loading completion
      handleNext(() => validateStep(currentStep), false);
    }
  };
  
  // Handle back action
  const handleBackAction = () => {
    handleBack();
  };

  return {
    currentStep,
    isLoading,
    isBackLoading,
    isTransitioning,
    handleStepNext,
    handleBackAction
  };
};
