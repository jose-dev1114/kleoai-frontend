/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { CheckIcon, XIcon } from "lucide-react";

interface PlanFeatureProps {
  feature: {
    name: string;
    available: boolean;
    isAI?: boolean;
  };
}

export const PlanFeature: React.FC<PlanFeatureProps> = ({ feature }) => {
  if (feature.isAI) {
    return (
      <div className="flex items-center gap-3">
        <div className="relative w-5 h-5 shadow-[0.78px_2.42px_7.01px_#0000000d,3.68px_11.44px_27.42px_#00000014,9.56px_29.71px_86.09px_#00000021]">
          <div className="relative w-[18px] h-[17px] top-px left-px">
            {/* AI Icon images */}
            <img className="absolute w-[13px] h-2.5 top-0.5 left-px" alt="Vector" src="/icons/manage-plan/vector-3.svg" />
            <img className="absolute w-[18px] h-[17px] top-0 left-0" alt="Mask group" src="/icons/manage-plan/mask-group.png" />
            <img className="absolute w-[17px] h-[17px] top-0 left-px bg-blend-screen" alt="Vector" src="/icons/manage-plan/vector-5.svg" />
            <img className="absolute w-1 h-[3px] top-[13px] left-[3px] bg-blend-screen" alt="Vector" src="/icons/manage-plan/vector-2.svg" />
            <img className="absolute w-[3px] h-0.5 top-3.5 left-[3px] bg-blend-color-dodge" alt="Vector" src="/icons/manage-plan/vector.svg" />
            <img className="absolute w-[5px] h-[3px] top-px left-1 bg-blend-screen" alt="Vector" src="/icons/manage-plan/vector-1.svg" />
            <img className="absolute w-[3px] h-0.5 top-px left-1 bg-blend-color-dodge" alt="Vector" src="/vector-4.svg" />
          </div>
        </div>
        <span className="flex-1 font-medium text-gray-950 text-[13px] tracking-[-0.08px]">{feature.name}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className={`relative w-[18px] h-[18px] rounded-[9px] ${feature.available ? "bg-green-500" : "bg-[#e23636]"}`}>
        {feature.available ? (
          <CheckIcon className="absolute w-3.5 h-3.5 top-0.5 left-0.5 text-white" />
        ) : (
          <XIcon className="absolute w-3.5 h-3.5 top-0.5 left-0.5 text-white" />
        )}
      </div>
      <span className="flex-1 font-medium text-gray-950 text-[13px] tracking-[-0.08px]">{feature.name}</span>
    </div>
  );
};