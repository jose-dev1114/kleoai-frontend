import React, { useState } from "react";
import InputField from "../../components/InputField";
import { Button } from "@/components/ui/button";

interface BusinessDetailsStepProps {
  onManualEntry: () => void;
  onAnalyze: (url: string) => void;
}

const BusinessDetailsStep: React.FC<BusinessDetailsStepProps> = ({
  onManualEntry,
  onAnalyze,
}) => {
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [urlError, setUrlError] = useState("");

  const validateUrl = (url: string) => {
    // Basic URL validation
    const pattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w.-]*)*\/?$/;
    return pattern.test(url);
  };

  const handleAnalyze = () => {
    if (!websiteUrl.trim()) {
      setUrlError("Please enter a website URL");
      return;
    }

    if (!validateUrl(websiteUrl)) {
      setUrlError("Please enter a valid website URL");
      return;
    }

    setUrlError("");
    onAnalyze(websiteUrl);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <label className="block text-xs font-medium text-gray-700 text-left">
          Business Website
        </label>
        <InputField
          placeholder="Enter your business website URL"
          value={websiteUrl}
          onChange={(e) => {
            setWebsiteUrl(e.target.value);
            if (urlError) setUrlError("");
          }}
          error={urlError}
          className="rounded-lg border-gray-200 bg-gray-50/50 h-10 text-xs transition-all"
        />
        {urlError && (
          <p className="text-xs text-red-500 text-left mt-1">{urlError}</p>
        )}
      </div>

      <div className="flex gap-3 mt-6">
        <Button
          onClick={onManualEntry}
          variant="outline"
          className="w-full py-6 text-base font-medium"
        >
          Enter manually
        </Button>
        <Button
          onClick={handleAnalyze}
          className="w-full py-6 text-base font-medium bg-purple-500 hover:bg-purple-600"
        >
          Analyze
        </Button>
      </div>
    </div>
  );
};

export default BusinessDetailsStep;
