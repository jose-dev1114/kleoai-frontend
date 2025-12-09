
import React from 'react';
import { cn } from '@/lib/utils';

interface ProgressIndicatorProps {
  steps: number;
  currentStep: number;
}

const ProgressIndicator = ({ steps, currentStep }: ProgressIndicatorProps) => {
  return (
    <div className="flex justify-center items-center gap-2 my-4">
      {Array.from({ length: steps }).map((_, index) => (
        <div
          key={index}
          className={cn(
            "h-2 rounded-full transition-all duration-300",
            index < currentStep
              ? "bg-primary w-8"
              : index === currentStep
              ? "bg-primary/70 w-6"
              : "bg-gray-200 w-4"
          )}
        />
      ))}
    </div>
  );
};

export default ProgressIndicator;
