
import React from 'react';
import { useOnboardingState } from './use-onboarding-state';
import { useOnboardingValidation } from './use-onboarding-validation';
import { useOnboardingStepContainers } from './use-onboarding-step-containers';
import { useOnboardingButtonUtils } from './use-onboarding-button-utils';

export const useOnboardingSteps = () => {
  const {
    orgName, setOrgName,
    orgUrl, setOrgUrl,
    businessType, setBusinessType,
    companySize, setCompanySize,
    userRole, setUserRole,
    referralSource, setReferralSource,
    subscriptionPlan, setSubscriptionPlan,
    channelCount, setChannelCount,
    nameError, setNameError,
    urlError, setUrlError,
    businessTypeError, setBusinessTypeError,
    companySizeError, setCompanySizeError,
    userRoleError, setUserRoleError,
    referralSourceError, setReferralSourceError,
    orgLogo, setOrgLogo,
    planType, setPlanType,
    businessWebsite, setBusinessWebsite
  } = useOnboardingState();

  // Use validation hook
  const { validateStep } = useOnboardingValidation({
    orgName,
    orgUrl,
    businessType,
    companySize,
    userRole,
    referralSource,
    setNameError,
    setUrlError,
    setBusinessTypeError,
    setCompanySizeError,
    setUserRoleError,
    setReferralSourceError
  });

  // Use button utilities
  const { isContinueDisabled } = useOnboardingButtonUtils();

  // Use step containers
  const { renderStepContainers } = useOnboardingStepContainers({
    orgName,
    setOrgName,
    orgUrl,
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
    setBusinessWebsite,
    orgLogo
  });

  return {
    validateStep,
    renderStepContainers,
    isContinueDisabled
  };
};
