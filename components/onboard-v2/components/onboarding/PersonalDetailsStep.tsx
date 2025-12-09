
import React from 'react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { companySizes, userRoles, referralSources } from '../../hooks/use-onboarding-state';

interface PersonalDetailsStepProps {
  companySize: string;
  setCompanySize: (value: string) => void;
  companySizeError: string;
  userRole: string;
  setUserRole: (value: string) => void;
  userRoleError: string;
  referralSource: string;
  setReferralSource: (value: string) => void;
  referralSourceError: string;
  disabled?: boolean; // Added disabled prop
}

const PersonalDetailsStep: React.FC<PersonalDetailsStepProps> = ({
  companySize,
  setCompanySize,
  companySizeError,
  userRole,
  setUserRole,
  userRoleError,
  referralSource,
  setReferralSource,
  referralSourceError,
  disabled = false // Default to false
}) => {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <label className="block text-xs font-medium text-gray-700 text-left">
          What is the size of your company?
        </label>
        
        <Select value={companySize} onValueChange={setCompanySize} disabled={disabled}>
          <SelectTrigger className={cn(
            "rounded-lg border-gray-200 bg-gray-50/50 h-10 text-sm transition-all",
            companySizeError ? "border-red-500" : ""
          )}>
            <SelectValue placeholder="Select your company size" />
          </SelectTrigger>
          <SelectContent className="rounded-lg border-gray-200 shadow-md">
            {companySizes
              .filter(size => size.value !== "")
              .map((size) => (
                <SelectItem 
                  key={size.value} 
                  value={size.value}
                  className="pl-2 py-2 text-sm focus:bg-primary/10 rounded-md data-[highlighted]:bg-primary/10 data-[highlighted]:text-black hover:text-black"
                >
                  {size.label}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
        
        {companySizeError && (
          <p className="text-xs text-red-500 mt-1">{companySizeError}</p>
        )}
      </div>
      
      <div className="space-y-1">
        <label className="block text-xs font-medium text-gray-700 text-left">
          What is your role?
        </label>
        
        <Select value={userRole} onValueChange={setUserRole} disabled={disabled}>
          <SelectTrigger className={cn(
            "rounded-lg border-gray-200 bg-gray-50/50 h-10 text-sm transition-all",
            userRoleError ? "border-red-500" : ""
          )}>
            <SelectValue placeholder="Select your role" />
          </SelectTrigger>
          <SelectContent className="rounded-lg border-gray-200 shadow-md">
            {userRoles
              .filter(role => role.value !== "")
              .map((role) => (
                <SelectItem 
                  key={role.value} 
                  value={role.value}
                  className="pl-2 py-2 text-sm focus:bg-primary/10 rounded-md data-[highlighted]:bg-primary/10 data-[highlighted]:text-black hover:text-black"
                >
                  {role.label}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
        
        {userRoleError && (
          <p className="text-xs text-red-500 mt-1">{userRoleError}</p>
        )}
      </div>
      
      <div className="space-y-1">
        <label className="block text-xs font-medium text-gray-700 text-left">
          Let us know how you found us
        </label>
        
        <Select value={referralSource} onValueChange={setReferralSource} disabled={disabled}>
          <SelectTrigger className={cn(
            "rounded-lg border-gray-200 bg-gray-50/50 h-10 text-sm transition-all",
            referralSourceError ? "border-red-500" : ""
          )}>
            <SelectValue placeholder="How did you find us?" />
          </SelectTrigger>
          <SelectContent className="rounded-lg border-gray-200 shadow-md">
            {referralSources
              .filter(source => source.value !== "")
              .map((source) => (
                <SelectItem 
                  key={source.value} 
                  value={source.value}
                  className="pl-2 py-2 text-sm focus:bg-primary/10 rounded-md data-[highlighted]:bg-primary/10 data-[highlighted]:text-black hover:text-black"
                >
                  {source.label}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
        
        {referralSourceError && (
          <p className="text-xs text-red-500 mt-1">{referralSourceError}</p>
        )}
      </div>
    </div>
  );
};

export default PersonalDetailsStep;
