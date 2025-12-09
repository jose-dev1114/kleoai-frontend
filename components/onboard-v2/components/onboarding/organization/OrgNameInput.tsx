
import React from "react";
import InputField from "../../../components/InputField";

interface OrgNameInputProps {
  orgName: string;
  setOrgName: (value: string) => void;
  nameError: string;
  setOrgUrl: (value: string) => void;
  disabled?: boolean;
}

const OrgNameInput: React.FC<OrgNameInputProps> = ({
  orgName,
  setOrgName,
  nameError,
  setOrgUrl,
  disabled = false
}) => {
  // Handle organization name change
  const handleOrgNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    const value = e.target.value;
    
    // Only allow letters, numbers, and spaces
    if (/^[a-zA-Z0-9 ]*$/.test(value) || value === '') {
      setOrgName(value);
      
      // Auto-generate URL slug from organization name
      // Replace spaces with dashes and convert to lowercase
      const urlValue = value.trim().toLowerCase().replace(/ +/g, '-');
      setOrgUrl(urlValue);
    }
  };

  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-gray-700 text-left">Workspace name</label>
      <InputField
        placeholder="Your Workspace name"
        value={orgName}
        onChange={handleOrgNameChange}
        error={nameError}
        autoFocus
        className="rounded-lg border-gray-200 bg-gray-50/50 h-10 text-xs transition-all"
        maxLength={50}
        disabled={disabled}
      />
    </div>
  );
};

export default OrgNameInput;
