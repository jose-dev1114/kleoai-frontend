import React from "react";
import { Info } from "lucide-react";
export const IntroSection: React.FC = () => {
  return <div className="mb-4">
      <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-[#f723f7] to-[#9333ea] text-transparent bg-clip-text">Create Your Image Style</h2>
      <p className="text-gray-600 text-sm leading-relaxed">Add an inspiration image, a URL for brand context, or text instructions—Kleo will turn it into stunning visuals for your socials.</p>
      <div className="flex items-center gap-1.5 mt-1.5 text-xs text-gray-500">
        <Info className="h-3.5 w-3.5" />
        <span>Please provide at least one of the inputs below</span>
      </div>
    </div>;
};