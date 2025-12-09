import React, { useState } from 'react';
import { useOnboardingStepMetadata } from './use-onboarding-step-metadata';
import { useOnboardingButtonUtils } from './use-onboarding-button-utils';
import OrganizationDetailsStep from '../components/onboarding/OrganizationDetailsStep';
import PersonalDetailsStep from '../components/onboarding/PersonalDetailsStep';
import SubscriptionPlanStep from '../components/onboarding/SubscriptionPlanStep';
import LoadingStep from '../components/onboarding/LoadingStep';
import OnboardingContainer from '../components/OnboardingContainer';
import { UseOnboardingStepContainersProps } from './types/onboarding-step-types';
import BusinessInfoForm from '../components/business-onboarding/BusinessInfoForm';
import ServiceLocationStep from '../components/business-onboarding/ServiceLocationStep';

export const useOnboardingStepContainers = ({
  // Skip flags
  createWorkspaceSkip = false,
  purchaseSkip = false,
  analyzeSkip = false,
  // Organizations array
  organizations = [],
  // Organization details
  orgName,
  setOrgName,
  orgUrl,
  orgLogo,
  setOrgUrl,
  businessType,
  setBusinessType,
  businessTypeError,
  nameError,
  urlError,
  companySize,
  setCompanySize,
  companySizeError,
  userRole,
  setUserRole,
  userRoleError,
  referralSource,
  setReferralSource,
  referralSourceError,
  setOrgLogo,
  subscriptionPlan, 
  setSubscriptionPlan,
  channelCount,
  setChannelCount,
  planType,
  setPlanType,
  setBusinessWebsite
}: UseOnboardingStepContainersProps) => {
  // Get step metadata
  const { stepTitles, stepDescriptions } = useOnboardingStepMetadata();
  
  // State for business info form and service location steps
  const [businessWebsiteUrl, setBusinessWebsiteUrl] = useState('');
  const [businessLocationType, setBusinessLocationType] = useState<'local' | 'online' | null>(null);
  const [businessOfferType, setBusinessOfferType] = useState<'products' | 'services' | null>(null);
  const [businessSummary, setBusinessSummary] = useState('');
  
  // Get button utilities
  const { getNextLabel, isContinueDisabled } = useOnboardingButtonUtils();

  const renderStepContainers = (
    currentStep: number,
    handleStepNext: () => void,
    handleBack: () => void,
    isLoadingState: boolean,
    isBackLoading: boolean,
    isFirstStepSubmitting: boolean = false,
    isSecondStepSubmitting: boolean = false,
    isSubscriptionStepSubmitting: boolean = false
  ) => {
    // Handle redirect to calendar when back button is clicked on step 0
    const handleStep0Back = () => {
      window.location.href = '/calendar';
    };
    // Handle the completion of the loading step
    const handleLoadingComplete = () => {
      handleStepNext();
    };

    return (
      <div>
        {/* Keep first three containers as they were */}
        <OnboardingContainer
          title={stepTitles[0]}
          description={stepDescriptions[0]}
          currentStep={currentStep}
          stepIndex={0}
          onNext={handleStepNext}
          onBack={organizations.length === 0 ? undefined : (createWorkspaceSkip && purchaseSkip && analyzeSkip ? handleStep0Back : (createWorkspaceSkip && !purchaseSkip && !analyzeSkip ? undefined : handleBack))}
          isLoading={isLoadingState}
          isBackLoading={isBackLoading}
          isLastStep={false}
          nextDisabled={isContinueDisabled(currentStep, orgName, orgUrl, businessType)}
          nextLabel={getNextLabel(currentStep, isLoadingState, planType, subscriptionPlan)}
          backLabel="Back"
        >
          <OrganizationDetailsStep 
            orgName={orgName}
            setOrgName={setOrgName}
            nameError={nameError}
            orgUrl={orgUrl}
            setOrgUrl={setOrgUrl}
            urlError={urlError}
            setOrgLogo={setOrgLogo}
            businessType={businessType}
            setBusinessType={setBusinessType}
            businessTypeError={businessTypeError}
            disabled={isFirstStepSubmitting}
          />
        </OnboardingContainer>

        <OnboardingContainer
          title={stepTitles[1]}
          description={stepDescriptions[1]}
          currentStep={currentStep}
          stepIndex={1}
          onNext={handleStepNext}
          onBack={handleBack}
          isLoading={isLoadingState}
          isBackLoading={isBackLoading}
          isLastStep={false}
          nextLabel={getNextLabel(currentStep, isLoadingState, planType, subscriptionPlan)}
          disableBackOnSubmit={true}
        >
          <PersonalDetailsStep
            companySize={companySize}
            setCompanySize={setCompanySize}
            companySizeError={companySizeError}
            userRole={userRole}
            setUserRole={setUserRole}
            userRoleError={userRoleError}
            referralSource={referralSource}
            setReferralSource={setReferralSource}
            referralSourceError={referralSourceError}
            disabled={isSecondStepSubmitting}
          />
        </OnboardingContainer>

        <OnboardingContainer
          title={stepTitles[2]}
          description={stepDescriptions[2]}
          currentStep={currentStep}
          stepIndex={2}
          onNext={handleStepNext}
          onBack={handleBack}
          isLoading={isLoadingState}
          isBackLoading={isBackLoading}
          isLastStep={false}
          nextLabel={getNextLabel(currentStep, isLoadingState, planType, subscriptionPlan)}
          disableBackOnSubmit={true}
          hideNextButton={true}
        >
          <SubscriptionPlanStep
            plan={subscriptionPlan}
            setPlan={setSubscriptionPlan}
            channelCount={channelCount}
            setChannelCount={setChannelCount}
            planType={planType}
            setPlanType={setPlanType}
            disabled={isSubscriptionStepSubmitting}
          />
        </OnboardingContainer>

        {/* Business Info Form Step */}
        <OnboardingContainer
          title="Business Information"
          description="Tell us more about your business"
          currentStep={currentStep}
          stepIndex={3}
          onNext={handleStepNext}
          onBack={handleBack}
          isLoading={isLoadingState}
          isBackLoading={isBackLoading}
          isLastStep={false}
          nextLabel="Continue"
          hideButtons={true} // BusinessInfoForm has its own buttons
        >
          <div className="max-w-xl mx-auto mt-6">
            <BusinessInfoForm
              onAnalyze={(url) => {
                try {
                  setBusinessWebsiteUrl(url);
                  if (setBusinessWebsite) {
                    setBusinessWebsite(url);
                  }
                  // Store in localStorage for later use
                  if (url) {
                    localStorage.setItem('businessWebsiteUrl', url);
                  }
                  // Only proceed to next step if no errors occurred
                  handleStepNext();
                } catch (error) {
                  console.error('Error occurred during business website analysis:', error);
                  // Don't proceed to next step if an error occurred
                }
              }}
              onManualEntry={() => {
                try {
                  handleStepNext();
                } catch (error) {
                  console.error('Error occurred during manual entry:', error);
                  // Don't proceed to next step if an error occurred
                }
              }}
              isLoading={isLoadingState}
            />
          </div>
        </OnboardingContainer>

        {/* Service Location Step is now handled directly in onboard.tsx */}

        {/* Loading Step - only shown for free/basic plans */}
        {currentStep === 5 && (!planType || planType === 'Basic' || planType === 'FREE') && (
          <LoadingStep 
            orgName={orgName} 
            onComplete={handleLoadingComplete}
            className="min-h-[320px] flex flex-col items-center justify-center"
          />
        )}
      </div>
    );
  };

  return {
    renderStepContainers
  };
};
