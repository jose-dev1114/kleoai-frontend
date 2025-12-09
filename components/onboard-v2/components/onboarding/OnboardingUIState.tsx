
import { useOnboardingState } from '../../hooks/use-onboarding-state';

interface OnboardingUIStateProps {
  currentStep: number;
  isLoading: boolean;
  isBackLoading: boolean;
}

// Changed from React.FC to a regular function returning an object
export function useOnboardingUIState({ 
  currentStep, 
  isLoading, 
  isBackLoading 
}: OnboardingUIStateProps) {
  // Use our custom hooks
  const { orgName } = useOnboardingState();
  
  // Hide logo on subscription plan step (index 2), loading step (index 3), and business details step (index 4)
  const shouldHideLogo = currentStep === 2 || currentStep === 3 || currentStep === 4;
  
  // Only disable navbar components when submitting specific steps
  const isLoadingStep = currentStep === 3;
  const showOrgDropdown = currentStep > 0; // Only show org dropdown after first step
  
  return {
    orgName: orgName || "My Organization", // Ensure we always have a fallback
    showOrgDropdown,
    hideLogo: shouldHideLogo,
    disableDropdown: isLoadingStep || isBackLoading, // Disable dropdown when submitting forms
    disableLogout: isLoading || isLoadingStep || isBackLoading // Disable logout when submitting forms
  };
}

// Remove default export since we're now exporting a named function
