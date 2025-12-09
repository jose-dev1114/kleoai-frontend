
import React from 'react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

interface PlanToggleProps {
  plan: string;
  setPlan: (plan: string) => void;
  disabled?: boolean;
}

const PlanToggle: React.FC<PlanToggleProps> = ({
  plan,
  setPlan,
  disabled = false
}) => {
  return (
    <div className="flex items-center justify-end gap-4">
      {/* Toggle switch */}
      <div className="flex items-center gap-3">
        <span className={cn(
          "text-sm font-medium",
          plan === 'monthly' ? 'text-black' : 'text-gray-500'
        )}>
          Monthly
        </span>
        
        <Switch
          checked={plan === 'yearly'}
          onChange={(checked) => !disabled && setPlan(checked ? 'yearly' : 'monthly')}
        />
        
        <span className={cn(
          "text-sm font-medium",
          plan === 'yearly' ? 'text-black' : 'text-gray-500'
        )}>
          Yearly
        </span>
        
        {/* 2 months free badge */}
        <div className="bg-[#F723F708] text-[#F723F7] px-2 py-0.5 rounded-full text-xs   border border-[#F723F7]">
          2 months free
        </div>
      </div>
    </div>
  );
};

export default PlanToggle;
