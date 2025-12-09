
import React from 'react';
import { Card } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaidPlanCardProps {
  isSelected: boolean;
  channelCount: number;
  plan: string;
  onClick: () => void;
}

const PaidPlanCard: React.FC<PaidPlanCardProps> = ({
  isSelected,
  channelCount,
  plan,
  onClick,
}) => {
  // Calculate prices based on plan type
  const monthlyPricePerChannel = plan === 'monthly' ? 18 : 15;
  const monthlyTotal = channelCount * monthlyPricePerChannel;
  const yearlyTotal = monthlyTotal * 12;
  
  // Format yearly total with comma separator
  const formattedYearlyTotal = yearlyTotal.toLocaleString();
  
  return (
    <div className="relative cursor-pointer" onClick={onClick}>
      <div 
        className={cn(
          "absolute -top-2 left-1/2 transform -translate-x-1/2 px-3 py-0.5 rounded-full text-xs font-medium z-10", 
          isSelected 
            ? "bg-primary text-white" 
            : "bg-gray-200 text-gray-600"
        )}
      >
        Popular
      </div>
      <Card 
        className={cn(
          "p-3 pt-4",
          isSelected 
            ? "border-2 border-primary" 
            : "border border-gray-200 opacity-70"
        )}
      >
        <div className="h-full w-full">
          <div className="flex items-baseline mb-2">
            <span className="text-xl font-bold">${monthlyTotal}</span>
            <span className="ml-2 text-xs text-gray-600">
              /mo for {channelCount} channel{channelCount !== 1 ? 's' : ''}
              {plan === 'yearly' && (
                <span>, billed at ${formattedYearlyTotal}/yr</span>
              )}
            </span>
          </div>
          
          <div className="space-y-1.5 text-sm">
            <div className="flex items-start">
              <CheckCircle2 className={cn(
                "h-4 w-4 mr-1.5 mt-0.5 flex-shrink-0",
                isSelected ? "text-primary" : "text-gray-400"
              )} />
              <span>Unlimited scheduling and posting</span>
            </div>
            <div className="flex items-start">
              <CheckCircle2 className={cn(
                "h-4 w-4 mr-1.5 mt-0.5 flex-shrink-0",
                isSelected ? "text-primary" : "text-gray-400"
              )} />
              <div>
                <span>Access to Kleo AI </span>
                <a 
                  href="https://www.mykleo.ai/pricing" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="font-bold hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  +59 more features
                </a>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default PaidPlanCard;
