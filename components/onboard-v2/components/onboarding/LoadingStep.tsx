
import React, { useEffect, useState } from "react";
import { Building } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface LoadingStepProps {
  orgName: string;
  onComplete: () => void;
  className?: string;
}

const LoadingStep: React.FC<LoadingStepProps> = ({ orgName, onComplete, className }) => {
  const [progress, setProgress] = useState(0);
  
  useEffect(() => {
    // Start at 0%
    setProgress(0);
    
    // Set up intervals to update progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 50); // Update every 50ms for smooth animation
    
    // Set timeout to complete after 5 seconds
    const timer = setTimeout(() => {
      clearInterval(interval);
      setProgress(100);
      onComplete();
    }, 5000);
    
    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onComplete]);
  
  return (
    <div className={cn("text-center py-4 space-y-4", className)}>
      <div className="space-y-1 mb-4">
        <h2 className="text-xl font-semibold">We&apos;re setting up your Organization</h2>
        <p className="text-muted-foreground text-sm">Hang tight while we get you going</p>
      </div>
      
      <div className="flex items-center justify-center mb-3">
        <div className="bg-gray-100 p-4 rounded-xl flex items-center justify-center w-16 h-16">
          <Building className="w-8 h-8 text-gray-400" />
        </div>
      </div>
      
      <div className="text-lg font-medium mb-4">
        {orgName}
      </div>
      
      <div className="w-full max-w-md mx-auto">
        <Progress value={progress} className="h-2" />
      </div>
    </div>
  );
};

export default LoadingStep;
