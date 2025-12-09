import React from "react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { businessTypes } from "../../../hooks/use-onboarding-state";

interface BusinessTypeSelectProps {
  businessType: string;
  setBusinessType: (value: string) => void;
  businessTypeError: string;
  disabled?: boolean;
}

const BusinessTypeSelect: React.FC<BusinessTypeSelectProps> = ({
  businessType,
  setBusinessType,
  businessTypeError,
  disabled = false,
}) => {
  return (
    <div className="w-full mt-4 space-y-1">
      <label className="block text-xs font-medium text-gray-700 text-left text-black">
        What is your business type?
      </label>

      <Select
        value={businessType}
        onValueChange={setBusinessType}
        disabled={disabled}
      >
        <SelectTrigger
          className={cn(
            "rounded-lg border-gray-200 bg-gray-50/50 h-10 text-sm transition-all",
            businessTypeError ? "border-red-500" : ""
          )}
        >
          <SelectValue placeholder="Select a business type" />
        </SelectTrigger>
        <SelectContent className="rounded-lg border-gray-200 shadow-md">
          {businessTypes
            .filter((type) => type.value !== "")
            .map((type) => (
              <SelectItem
                key={type.value}
                value={type.value}
                className="pl-2 py-2 text-sm focus:bg-primary/10 rounded-md data-[highlighted]:bg-primary/10 data-[highlighted]:text-black hover:text-black"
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

export default BusinessTypeSelect;
