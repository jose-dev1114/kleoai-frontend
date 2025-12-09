import React from 'react';
import { MinusIcon, PlusIcon } from "lucide-react";

interface ChannelCounterProps {
  count: number;
  onChange: (increment: boolean) => void;
  disabled?: boolean;
  plan?: string; 
}

export const ChannelCounter: React.FC<ChannelCounterProps> = ({ count, onChange, disabled, plan }) => {
  const isFreePlan = plan === 'FREE' || plan === 'BASIC';
  
  return (
    <div className="flex w-full items-center justify-between p-[5px] bg-white rounded-lg overflow-hidden border border-solid shadow-[0px_3px_4px_#1111110f]">
      <button
        onClick={() => !disabled && !isFreePlan && onChange(false)}
        className={`flex w-14 h-14 items-center justify-center gap-1.5 px-1.5 py-[7px] rounded-[7px] overflow-hidden transition-colors ${
          !disabled && !isFreePlan && count > 1 ? 'bg-gray-100 cursor-pointer hover:bg-gray-200' : 'bg-gray-50 cursor-not-allowed'
        }`}
        disabled={disabled || isFreePlan || count <= 1}
      >
        <div className="relative w-6 h-6">
          <MinusIcon className={`absolute w-5 h-5 top-0.5 left-0.5 ${
            disabled || isFreePlan || count <= 1 ? 'text-gray-300' : 'text-gray-600'
          }`} />
        </div>
      </button>
      <div className="font-bold text-gray-950 text-sm tracking-[-0.15px]">
        {count}
      </div>
      <button
        onClick={() => !disabled && onChange(true)}
        className={`flex w-14 h-14 items-center justify-center gap-1.5 px-1.5 py-[7px] rounded-[7px] overflow-hidden transition-colors ${
          !disabled && count < 6 ? 'bg-gray-100 cursor-pointer hover:bg-gray-200' : 'bg-gray-50 cursor-not-allowed'
        }`}
        disabled={disabled || count >= 6}
      >
        <div className="relative w-6 h-6">
          <PlusIcon className={`absolute w-5 h-5 top-0.5 left-0.5 ${
            disabled || count >= 6 ? 'text-gray-300' : 'text-gray-600'
          }`} />
        </div>
      </button>
    </div>
  );
};