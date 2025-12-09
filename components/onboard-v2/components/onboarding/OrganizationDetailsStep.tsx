import React from "react";
import LogoUpload from "./organization/LogoUpload";
import OrgNameInput from "./organization/OrgNameInput";
import OrgUrlInput from "./organization/OrgUrlInput";
import BusinessTypeSelect from "./organization/BusinessTypeSelect";

interface OrganizationDetailsStepProps {
  orgName: string;
  setOrgName: (value: string) => void;
  nameError: string;
  orgUrl: string;
  setOrgUrl: (value: string) => void;
  urlError: string;
  setOrgLogo: (file: any) => void;
  businessType?: string;
  setBusinessType?: (value: string) => void;
  businessTypeError?: string;
  disabled?: boolean;
}

const OrganizationDetailsStep: React.FC<OrganizationDetailsStepProps> = ({
  orgName,
  setOrgName,
  nameError,
  orgUrl,
  setOrgUrl,
  urlError,
  setOrgLogo,
  businessType = "",
  setBusinessType = () => {},
  businessTypeError = "",
  disabled = false,
}) => {
  return (
    <>
      <LogoUpload setOrgLogo={setOrgLogo} disabled={disabled} />

      <OrgNameInput
        orgName={orgName}
        setOrgName={setOrgName}
        nameError={nameError}
        setOrgUrl={setOrgUrl}
        disabled={disabled}
      />

      <OrgUrlInput
        orgUrl={orgUrl}
        setOrgUrl={setOrgUrl}
        urlError={urlError}
        disabled={disabled}
      />

      <BusinessTypeSelect
        businessType={businessType}
        setBusinessType={setBusinessType}
        businessTypeError={businessTypeError}
        disabled={disabled}
      />
    </>
  );
};

export default OrganizationDetailsStep;
