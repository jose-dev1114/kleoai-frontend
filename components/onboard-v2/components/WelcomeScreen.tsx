import React from "react";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";

interface WelcomeScreenProps {
  userName?: string;
  onGetStarted?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ userName, onGetStarted }) => {
  const router = useRouter();

  const handleGetStarted = () => {
    if (onGetStarted) {
      onGetStarted();
    } else {
      router.push("/onboard");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white relative overflow-hidden">
      {/* Content */}
      <div className="relative z-10 w-full max-w-[900px] mx-auto px-6 py-12">
        {/* Logo */}
        <div className="flex justify-center mb-12">
          <img
            src="/imgs/black-logo.png"
            alt="Kleo Logo"
            className="h-[40px] w-auto"
          />
        </div>

        {/* Welcome Title */}
        <div className="text-center mb-16">
          <h1 className="text-[40px] font-bold text-gray-900 mb-3 tracking-tight leading-tight">
            {userName ? (
              <>
                Let's Create Your <span className="bg-gradient-to-r from-[#F723F7] to-[#BD41DF] bg-clip-text text-transparent">Brand Kit</span>, {userName}!
              </>
            ) : (
              <>
                Create Your <span className="bg-gradient-to-r from-[#F723F7] to-[#BD41DF] bg-clip-text text-transparent">Brand Kit</span>
              </>
            )}
          </h1>
          <p className="text-[17px] text-gray-600">
            Build your AI-powered Brand Kit in 3 simple steps and start creating authentic content
          </p>
        </div>

        {/* Three Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {/* Step 1: Analyze Your Brand */}
          <div className="group relative bg-white rounded-2xl p-6 border border-gray-200 hover:border-[#F723F7]/30 transition-all duration-300 hover:shadow-md">
            <div className="absolute -top-3 left-6">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#F723F7] to-[#BD41DF] flex items-center justify-center text-white font-bold text-[15px] shadow-sm">
                1
              </div>
            </div>

            <div className="mt-4 mb-6">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-50 flex items-center justify-center">
                <svg className="w-8 h-8 text-[#F723F7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            <h3 className="text-[17px] font-semibold text-gray-900 text-center mb-3">
              Analyze Your Brand
            </h3>
            <p className="text-[14px] text-gray-600 text-center leading-relaxed">
              Enter your website and we'll extract your brand colors, fonts, voice, and identity automatically.
            </p>
          </div>

          {/* Step 2: Generate Brand Kit */}
          <div className="group relative bg-white rounded-2xl p-6 border border-gray-200 hover:border-[#F723F7]/30 transition-all duration-300 hover:shadow-md">
            <div className="absolute -top-3 left-6">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#F723F7] to-[#BD41DF] flex items-center justify-center text-white font-bold text-[15px] shadow-sm">
                2
              </div>
            </div>

            <div className="mt-4 mb-6">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-50 flex items-center justify-center">
                <svg className="w-8 h-8 text-[#F723F7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              </div>
            </div>

            <h3 className="text-[17px] font-semibold text-gray-900 text-center mb-3">
              Generate Brand Kit
            </h3>
            <p className="text-[14px] text-gray-600 text-center leading-relaxed">
              AI creates a comprehensive Brand Kit with your visual identity, voice guidelines, and content strategy.
            </p>
          </div>

          {/* Step 3: Create Content */}
          <div className="group relative bg-white rounded-2xl p-6 border border-gray-200 hover:border-[#F723F7]/30 transition-all duration-300 hover:shadow-md">
            <div className="absolute -top-3 left-6">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#F723F7] to-[#BD41DF] flex items-center justify-center text-white font-bold text-[15px] shadow-sm">
                3
              </div>
            </div>

            <div className="mt-4 mb-6">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-50 flex items-center justify-center">
                <svg className="w-8 h-8 text-[#F723F7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
              </div>
            </div>

            <h3 className="text-[17px] font-semibold text-gray-900 text-center mb-3">
              Create Authentic Content
            </h3>
            <p className="text-[14px] text-gray-600 text-center leading-relaxed">
              Generate on-brand social media content that perfectly matches your brand's voice and visual style.
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="flex flex-col items-center gap-4">
          <Button
            onClick={handleGetStarted}
            className="bg-gradient-to-r from-[#F723F7] to-[#BD41DF] hover:from-[#ff3dff] hover:to-[#d65ef5] text-white font-semibold py-4 px-12 rounded-lg text-[15px] transition-all duration-300 shadow-sm hover:shadow-md"
          >
            Create My Brand Kit →
          </Button>
          <p className="text-[14px] text-gray-500">
            Setup takes less than 3 minutes
          </p>
        </div>
      </div>
    </div>
  );
};
