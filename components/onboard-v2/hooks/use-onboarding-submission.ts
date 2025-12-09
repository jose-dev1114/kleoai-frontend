
import { useState, useEffect } from 'react';

export const useOnboardingSubmission = (currentStep: number) => {
  const [isFirstStepSubmitting, setIsFirstStepSubmitting] = useState(false);
  const [isSecondStepSubmitting, setIsSecondStepSubmitting] = useState(false);
  const [isSubscriptionStepSubmitting, setIsSubscriptionStepSubmitting] = useState(false);
  
  // Reset submission states when changing steps
  useEffect(() => {
    setIsFirstStepSubmitting(false);
    setIsSecondStepSubmitting(false);
    setIsSubscriptionStepSubmitting(false);
  }, [currentStep]);

  return {
    isFirstStepSubmitting,
    setIsFirstStepSubmitting,
    isSecondStepSubmitting,
    setIsSecondStepSubmitting,
    isSubscriptionStepSubmitting,
    setIsSubscriptionStepSubmitting
  };
};
