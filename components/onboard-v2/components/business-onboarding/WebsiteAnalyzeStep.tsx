import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { toastError } from "@/utils/toasters";

interface WebsiteAnalyzeStepProps {
  onAnalyze: (url: string) => void;
  onBack: () => void;
  isLoading: boolean;
  analysisProgress: number;
  currentAnalysisStep: string;
  websiteHeroImage: string | null;
}

export const WebsiteAnalyzeStep: React.FC<WebsiteAnalyzeStepProps> = ({
  onAnalyze,
  onBack,
  isLoading,
  analysisProgress,
  currentAnalysisStep,
  websiteHeroImage,
}) => {
  const [websiteUrlInput, setWebsiteUrlInput] = useState("");
  const [websiteUrlError, setWebsiteUrlError] = useState("");

  const handleAnalyze = () => {
    if (!websiteUrlInput.trim()) {
      setWebsiteUrlError("Please enter a website URL");
      return;
    }

    const pattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w.-]*)*\/?$/;
    if (!pattern.test(websiteUrlInput)) {
      setWebsiteUrlError("Please enter a valid website URL");
      toastError("Please enter a valid website URL");
      return;
    }

    setWebsiteUrlError("");
    onAnalyze(websiteUrlInput);
  };

  const handleContinueWithoutWebsite = () => {
    onAnalyze("");
  };

  // Show loading screen while analyzing
  if (isLoading) {
    const steps = [
      { name: "Pulling colors", progress: 20 },
      { name: "Scraping fonts", progress: 40 },
      { name: "Searching for a voice", progress: 60 },
      { name: "Creating styles", progress: 80 },
      { name: "Pulling photos", progress: 95 },
    ];

    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-[500px] mx-auto text-center">
          {/* Website Preview Card */}
          <div className="mb-6 sm:mb-8">
            <div className="relative w-full bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden border border-gray-200">
              {/* Simulated browser chrome */}
              <div className="h-6 sm:h-8 bg-gray-100 flex items-center px-2 sm:px-3 gap-1 sm:gap-1.5 border-b border-gray-200">
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-red-400"></div>
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-yellow-400"></div>
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-green-400"></div>
              </div>

              {/* Website screenshot/hero image */}
              <div className="relative w-full h-[180px] sm:h-[220px] bg-gray-50">
                {websiteHeroImage ? (
                  <>
                    <img
                      src={websiteHeroImage}
                      alt="Website preview"
                      className="w-full h-full object-cover object-top"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    {/* Animated scanning line overlay */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                      <div
                        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#F723F7] to-transparent opacity-70"
                        style={{
                          top: `${analysisProgress}%`,
                          transition: "top 0.5s ease-out",
                          boxShadow: "0 0 20px rgba(247, 35, 247, 0.6)",
                        }}
                      ></div>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100 animate-pulse flex items-center justify-center">
                    <div className="text-gray-400 text-xs sm:text-sm">Loading preview...</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Progress Text */}
          <h2 className="text-base sm:text-[20px] font-semibold text-gray-900 mb-4 sm:mb-6">
            Analyzing your webpage... {analysisProgress}%
          </h2>

          {/* Progress Steps with Checkmarks */}
          <div className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
            {steps.map((step) => {
              const isCompleted = analysisProgress > step.progress;
              const isCurrent = currentAnalysisStep === step.name;

              return (
                <div key={step.name} className="flex items-center justify-center gap-2">
                  {/* Checkmark icon */}
                  <div
                    className={cn(
                      "w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center transition-all duration-300",
                      isCompleted
                        ? "bg-gradient-to-r from-[#F723F7] to-[#BD41DF]"
                        : "bg-transparent"
                    )}
                  >
                    {isCompleted && (
                      <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>

                  {/* Step text */}
                  <div
                    className={cn(
                      "text-sm sm:text-[16px] transition-colors duration-300",
                      isCurrent
                        ? "text-gray-900 font-medium"
                        : isCompleted
                        ? "text-gray-500"
                        : "text-gray-400"
                    )}
                  >
                    {step.name}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cancel Button - Consistent styling */}
          <button
            onClick={onBack}
            className="px-5 sm:px-6 py-2.5 sm:py-3 text-gray-700 hover:text-gray-900 hover:bg-gray-100 font-medium rounded-xl transition-all duration-200 text-sm sm:text-base"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Show website URL input form
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[740px] mx-auto">
        {/* Logo */}
        <div className="flex justify-center mb-8 sm:mb-12">
          <img src="/imgs/black-logo.png" alt="Kleo Logo" className="h-8 sm:h-[40px] w-auto" />
        </div>

        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-[40px] font-bold text-gray-900 mb-2 sm:mb-3 leading-tight">
            Let's start with your{" "}
            <span className="bg-gradient-to-r from-[#F723F7] to-[#BD41DF] bg-clip-text text-transparent">
              website
            </span>
          </h1>
          <p className="text-sm sm:text-[17px] text-gray-600 px-2">
            We'll analyze your website to extract your brand colors, fonts, voice, and more
          </p>
        </div>

        {/* Website Input Card */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-8 mb-4 sm:mb-6 shadow-sm border border-gray-200">
          <div className="space-y-4">
            <div>
              <label className="block text-sm sm:text-[15px] font-medium text-gray-900 mb-2">
                Website URL
              </label>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <input
                  type="text"
                  value={websiteUrlInput}
                  onChange={(e) => {
                    setWebsiteUrlInput(e.target.value);
                    if (websiteUrlError) setWebsiteUrlError("");
                  }}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleAnalyze();
                    }
                  }}
                  placeholder="https://yourbusiness.com"
                  className={cn(
                    "flex-1 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border transition-all outline-none text-sm sm:text-[15px] text-gray-900 placeholder:text-gray-400",
                    websiteUrlError
                      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                      : "border-gray-200 focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20"
                  )}
                />
                <button
                  onClick={handleAnalyze}
                  disabled={!websiteUrlInput.trim()}
                  className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 bg-gradient-to-r from-[#F723F7] to-[#BD41DF] hover:from-[#ff3dff] hover:to-[#d65ef5] disabled:from-gray-200 disabled:to-gray-200 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 text-sm sm:text-[15px] whitespace-nowrap"
                >
                  Analyze
                </button>
              </div>
              {websiteUrlError && (
                <p className="text-xs sm:text-[13px] text-red-500 mt-2">{websiteUrlError}</p>
              )}
            </div>
          </div>

          {/* What we'll extract */}
          <div className="bg-gray-50 rounded-lg sm:rounded-xl p-3 sm:p-4 mt-4">
            <p className="text-xs sm:text-[14px] font-medium text-gray-900 mb-2 sm:mb-3">
              We'll automatically extract:
            </p>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-[14px] text-gray-700">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#F723F7] flex items-center justify-center flex-shrink-0">
                  <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                Brand colors
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#F723F7] flex items-center justify-center flex-shrink-0">
                  <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                Typography
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#F723F7] flex items-center justify-center flex-shrink-0">
                  <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                Brand voice
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#F723F7] flex items-center justify-center flex-shrink-0">
                  <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                Visual style
              </div>
            </div>
          </div>
        </div>

        {/* No Website Option */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 shadow-sm border border-gray-200 text-center">
          <p className="text-xs sm:text-[15px] text-gray-700 mb-3 sm:mb-4">
            <span className="font-semibold text-gray-900">Don't have a website?</span> Describe
            your business and upload brand files manually.
          </p>
          <button
            onClick={handleContinueWithoutWebsite}
            className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors text-xs sm:text-[14px]"
          >
            Continue without website
            <svg
              className="w-3.5 h-3.5 sm:w-4 sm:h-4"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7.5 15L12.5 10L7.5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {/* Bottom Navigation - Consistent styling */}
        <div className="flex justify-start items-center">
          <button
            onClick={onBack}
            className="px-4 sm:px-6 py-2.5 sm:py-3 text-gray-700 hover:text-gray-900 hover:bg-gray-100 font-medium rounded-xl transition-all duration-200 flex items-center gap-2 text-sm sm:text-base"
          >
            <svg
              className="w-3.5 h-3.5 sm:w-4 sm:h-4"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12.5 15L7.5 10L12.5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back
          </button>
        </div>
      </div>
    </div>
  );
};
