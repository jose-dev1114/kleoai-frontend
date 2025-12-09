
import React from "react";
import { useOnboardingState } from "../../hooks/use-onboarding-state";
import { useOnboardingSteps } from "../../hooks/use-onboarding-steps";

interface OnboardingContentProps {
  currentStep: number;
  handleStepNext: (
    currentStep: number, 
    setIsFirstStepSubmitting: (value: boolean) => void,
    setIsSecondStepSubmitting: (value: boolean) => void,
    setIsSubscriptionStepSubmitting: (value: boolean) => void
  ) => void;
  handleBackAction: () => void;
  isLoading: boolean;
  isBackLoading: boolean;
  isFirstStepSubmitting: boolean;
  isSecondStepSubmitting: boolean;
  isSubscriptionStepSubmitting: boolean;
  setIsFirstStepSubmitting: (value: boolean) => void;
  setIsSecondStepSubmitting: (value: boolean) => void;
  setIsSubscriptionStepSubmitting: (value: boolean) => void;
}

const OnboardingContent: React.FC<OnboardingContentProps> = ({
  currentStep,
  handleStepNext,
  handleBackAction,
  isLoading,
  isBackLoading,
  isFirstStepSubmitting,
  isSecondStepSubmitting,
  isSubscriptionStepSubmitting,
  setIsFirstStepSubmitting,
  setIsSecondStepSubmitting,
  setIsSubscriptionStepSubmitting
}) => {
  // Use steps hook
  const { renderStepContainers } = useOnboardingSteps();

  // Call the handleStepNext function with the current step
  const onStepNext = () => {
    handleStepNext(
      currentStep, 
      setIsFirstStepSubmitting, 
      setIsSecondStepSubmitting, 
      setIsSubscriptionStepSubmitting
    );
  };
  
  return (
    <>
      {renderStepContainers(
        currentStep,
        onStepNext,
        handleBackAction,
        isLoading,
        isBackLoading,
        isFirstStepSubmitting,
        isSecondStepSubmitting,
        isSubscriptionStepSubmitting
      )}
    </>
  );
};

export default OnboardingContent;
