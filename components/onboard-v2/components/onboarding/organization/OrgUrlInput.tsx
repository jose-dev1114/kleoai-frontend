
import React from "react";
import InputField from "../../../components/InputField";

interface OrgUrlInputProps {
  orgUrl: string;
  setOrgUrl: (value: string) => void;
  urlError: string;
  disabled?: boolean;
}

const OrgUrlInput: React.FC<OrgUrlInputProps> = ({
  orgUrl,
  setOrgUrl,
  urlError,
  disabled = false
}) => {
  // Handle URL field change with validation
  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    const value = e.target.value;
    
    // Replace spaces with dashes immediately
    const valueWithDashes = value.replace(/ /g, '-');
    
    // Prevent consecutive dashes
    const normalizedValue = valueWithDashes.replace(/-+/g, '-');
    
    // Only allow letters, numbers, and dashes
    if (/^[a-z0-9-]*$/.test(normalizedValue) || normalizedValue === '') {
      setOrgUrl(normalizedValue);
    }
  };

  return (
    <div className="space-y-1 mt-4">
      <label className="block text-xs font-medium text-gray-700 text-left">Workspace URL</label>
      <InputField
        placeholder="your-organization"
        value={orgUrl}
        onChange={handleUrlChange}
        error={urlError}
        className="rounded-lg border-gray-200 bg-gray-50/50 h-10 text-xs transition-all"
        maxLength={60}
        urlStyle={true}
        internalPrefix="mykleo.ai/organization/"
        disabled={disabled}
      />
      {urlError && (
        <p className="text-xs text-red-500 mt-1">{urlError}</p>
      )}
    </div>
  );
};

export default OrgUrlInput;
