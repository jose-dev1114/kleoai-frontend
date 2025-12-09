import React, { useEffect, useState } from "react";
import InputField from "../../components/InputField";
import { Button } from "@/components/ui/button";
import { Loader } from "lucide-react";
import { useIsMobile } from "../../hooks/use-mobile";
import { cn } from "@/lib/utils";
import { toastError } from "@/utils/toasters";
 
interface BusinessInfoFormProps {
  onAnalyze: (url: string) => void;
  onManualEntry: () => void;
  isLoading: boolean;
}

const BusinessInfoForm: React.FC<BusinessInfoFormProps> = ({
  onAnalyze,
  onManualEntry,
  isLoading,
}) => {
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [urlError, setUrlError] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const isMobile = useIsMobile();

  const validateUrl = (url: string) => {
    // Basic URL validation
    const pattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w.-]*)*\/?$/;
    return pattern.test(url);
  };

  const handleAnalyze = () => {
    if (!websiteUrl.trim()) {
      setUrlError("Please enter a website URL");
      setIsAnalyzing(false);
      return;
    }

    if (!validateUrl(websiteUrl)) {
      setUrlError("Please enter a valid website URL");
      toastError("Please enter a valid website URL");
      setIsAnalyzing(false);
      return;
    }

    setUrlError("");
    setIsAnalyzing(true);
    onAnalyze(websiteUrl);
    // Let the parent component control the loading state through isLoading prop
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAnalyze();
    }
  };

  const handleWebsiteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Convert input to lowercase before setting it
    setWebsiteUrl(e.target.value.toLowerCase());
    if (urlError) setUrlError("");
  };

  return (
    <div className={cn("space-y-4", isMobile && "pb-20")}>
      <div className="space-y-1">
        <label className="block text-xs font-medium text-gray-700 text-left">
          Business website
        </label>
        <InputField
          placeholder="Enter your Business website URL"
          value={websiteUrl}
          onChange={handleWebsiteChange}
          onKeyPress={handleKeyPress}
          error={
            urlError ? (
              <p className="text-xs text-red-500 mt-1">{urlError}</p>
            ) : (
              ""
            )
          }
          className="rounded-lg border-gray-200 bg-gray-50/50 h-10 text-xs transition-all text-black"
          disabled={isLoading}
          helperText=""
        />
      </div>

      <div
        className={cn(
          "flex gap-3",
          isMobile
            ? "fixed bottom-0 left-0 right-0 p-3 bg-white/80 backdrop-blur-sm border-t border-gray-100 shadow-sm z-10"
            : "flex-row"
        )}
      >
        <Button
          onClick={onManualEntry}
          variant="outline"
          className="w-full rounded-lg text-sm font-medium h-10 border-gray-200 hover:bg-gray-50 hover:text-black transition-all duration-200 text-black"
          disabled={isLoading}
        >
          Enter manually
        </Button>
        <Button
          onClick={handleAnalyze}
          className="w-full rounded-lg text-sm font-medium h-10"
          disabled={isLoading || !websiteUrl.trim()}
        >
          {isLoading && isAnalyzing ? (
            <span className="flex items-center gap-2">
              <Loader className="w-4 h-4 animate-spin" />
              Analyzing...
            </span>
          ) : (
            "Analyze"
          )}
        </Button>
      </div>
    </div>
  );
};

export default BusinessInfoForm;
