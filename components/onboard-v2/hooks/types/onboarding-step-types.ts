
// Common error types
export interface OnboardingErrors {
  nameError: string;
  urlError: string;
  businessTypeError: string;
  companySizeError: string;
  userRoleError: string;
  referralSourceError: string;
}

// Base props interface for all step container hooks
export interface BaseStepContainerProps {
  currentStep: number;
  handleStepNext: () => void;
  handleBack: () => void;
  isLoadingState: boolean;
  isBackLoading: boolean;
}

// Props for Organization Details Step
export interface OrganizationDetailsStepContainerProps extends BaseStepContainerProps {
  orgName: string;
  setOrgName: (name: string) => void;
  nameError: string;
  orgUrl: string;
  setOrgUrl: (url: string) => void;
  urlError: string;
  businessType: string;
  setBusinessType: (type: string) => void;
  businessTypeError: string;
  setOrgLogo: (logo: File) => void;
  isFirstStepSubmitting: boolean;
}

// Props for Personal Details Step
export interface PersonalDetailsStepContainerProps extends BaseStepContainerProps {
  companySize: string;
  setCompanySize: (size: string) => void;
  companySizeError: string;
  userRole: string;
  setUserRole: (role: string) => void;
  userRoleError: string;
  referralSource: string;
  setReferralSource: (source: string) => void;
  referralSourceError: string;
  isSecondStepSubmitting: boolean;
}

// Props for Subscription Plan Step
export interface SubscriptionPlanStepContainerProps extends BaseStepContainerProps {
  subscriptionPlan: string;
  setSubscriptionPlan: (plan: string) => void;
  channelCount: number;
  setChannelCount: (count: number) => void;
  planType: string;
  setPlanType: (type: string) => void;
  isSubscriptionStepSubmitting: boolean;
}

// Props for Loading Step
export interface LoadingStepContainerProps extends BaseStepContainerProps {
  orgName: string;
}

// Props for Business Details Step
export interface BusinessDetailsStepContainerProps extends BaseStepContainerProps {
  setBusinessWebsite: (url: string) => void;
}

// Combined props for use in the main container hook
export interface UseOnboardingStepContainersProps {
  // Skip flags
  createWorkspaceSkip?: boolean;
  purchaseSkip?: boolean;
  analyzeSkip?: boolean;
  // Organizations array
  organizations?: any[];
  orgName: string;
  setOrgName: (name: string) => void;
  orgUrl: string;
  orgLogo: File | null;
  
  setOrgUrl: (url: string) => void;
  businessType: string;
  setBusinessType: (type: string) => void;
  businessTypeError: string;
  nameError: string;
  urlError: string;
  companySize: string;
  setCompanySize: (size: string) => void;
  companySizeError: string;
  userRole: string;
  setUserRole: (role: string) => void;
  userRoleError: string;
  referralSource: string;
  setReferralSource: (source: string) => void;
  referralSourceError: string;
  setOrgLogo: (logo: File) => void;
  subscriptionPlan: string;
  setSubscriptionPlan: (plan: string) => void;
  channelCount: number;
  setChannelCount: (count: number) => void;
  planType: string;
  setPlanType: (type: string) => void;
  setBusinessWebsite: (url: string) => void;
}

// Return type for container hooks
export interface StepContainerReturn {
  renderStepContainer: (
    isFirstStepSubmitting?: boolean,
    isSecondStepSubmitting?: boolean,
    isSubscriptionStepSubmitting?: boolean
  ) => React.ReactNode;
}
