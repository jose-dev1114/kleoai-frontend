
import React from 'react';
import { Loader } from 'lucide-react';

export const useOnboardingButtonUtils = () => {
  // Create the next button label based on loading state and step
  const getNextLabel = (currentStep: number, isLoading: boolean, planType: string, subscriptionPlan: string) => {
    if (isLoading) {
      return (
        <span className="flex items-center gap-2">
          <Loader className="w-4 h-4 animate-spin" />
          Processing...
        </span>
      );
    }
    
    if (currentStep === 2) {
      // Use the planType from state to determine the text
      if (planType === 'free') {
        return "Continue";
      }
      
      return subscriptionPlan === 'yearly' 
        ? "Continue with 7 Day Free Trial" 
        : "Continue with 3 Day Free Trial";
    }
    
    return "Continue";
  };

  // Determine if the continue button should be disabled for step 0
  const isContinueDisabled = (currentStep: number, orgName: string, orgUrl: string, businessType?: string) => {
    if (currentStep === 0) {
      return orgName.trim().length < 3 || orgUrl.trim() === '' || !businessType || businessType.trim() === '';
    }
    return false;
  };

  return {
    getNextLabel,
    isContinueDisabled
  };
};
