
import { useCallback } from 'react';

interface ValidationProps {
  orgName: string;
  orgUrl: string;
  businessType: string;
  companySize?: string;
  userRole?: string;
  referralSource?: string;
  setNameError: (error: string) => void;
  setUrlError: (error: string) => void;
  setBusinessTypeError: (error: string) => void;
  setCompanySizeError?: (error: string) => void;
  setUserRoleError?: (error: string) => void;
  setReferralSourceError?: (error: string) => void;
}

export const useOnboardingValidation = ({
  orgName,
  orgUrl,
  businessType,
  companySize = '',
  userRole = '',
  referralSource = '',
  setNameError,
  setUrlError,
  setBusinessTypeError,
  setCompanySizeError = () => {},
  setUserRoleError = () => {},
  setReferralSourceError = () => {}
}: ValidationProps) => {
  
  const validateStep = useCallback((currentStep: number) => {
    switch (currentStep) {
      case 0:
        let isValid = true;
        
        // We don't show name error anymore since we disable the button instead
        setNameError("");
        
        // URL validation - only allow lowercase letters, numbers, and hyphens
        if (orgUrl && !orgUrl.match(/^[a-z0-9-]+$/)) {
          setUrlError("URL can only contain lowercase letters, numbers, and hyphens");
          isValid = false;
        } else if (orgUrl && orgUrl.includes('--')) {
          setUrlError("URL cannot contain consecutive hyphens");
          isValid = false;
        } else {
          setUrlError("");
        }
        
        return isValid;
        
      case 1:
        // All fields in the personal details step are optional
        return true;
        
      default:
        return true;
    }
  }, [orgName, orgUrl, businessType, companySize, userRole, referralSource, 
      setNameError, setUrlError, setBusinessTypeError, 
      setCompanySizeError, setUserRoleError, setReferralSourceError]);

  return { validateStep };
};
