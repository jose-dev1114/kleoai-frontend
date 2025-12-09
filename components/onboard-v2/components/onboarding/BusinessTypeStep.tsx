
import React from 'react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { businessTypes } from '../../hooks/use-onboarding-state';

interface BusinessTypeStepProps {
  businessType: string;
  setBusinessType: (value: string) => void;
  businessTypeError: string;
}

const BusinessTypeStep: React.FC<BusinessTypeStepProps> = ({
  businessType,
  setBusinessType,
  businessTypeError
}) => {
  return (
    <div className="w-full mt-4 space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        What is your business type?
      </label>
      
      <Select value={businessType} onValueChange={setBusinessType}>
        <SelectTrigger className={cn(
          "rounded-xl border-gray-200 bg-gray-50/50 h-12 text-base transition-all",
          businessTypeError ? "border-red-500" : ""
        )}>
          <SelectValue placeholder="Select a business type" />
        </SelectTrigger>
        <SelectContent className="rounded-lg border-gray-200 shadow-md">
          {businessTypes
            .filter(type => type.value !== "")
            .map((type) => (
              <SelectItem 
                key={type.value} 
                value={type.value}
                className="pl-3 py-3 text-base focus:bg-primary/10 rounded-md data-[highlighted]:bg-primary/10 hover:text-black"
              >
                {type.label}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>
      
      {businessTypeError && (
        <p className="text-xs text-red-500 mt-1">{businessTypeError}</p>
      )}
    </div>
  );
};

export default BusinessTypeStep;
