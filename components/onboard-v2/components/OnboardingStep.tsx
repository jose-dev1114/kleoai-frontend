
import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '../hooks/use-mobile';
import { Loader, ArrowLeft } from 'lucide-react';

interface OnboardingStepProps {
  title?: string;
  description?: string;
  onNext: () => void;
  onBack?: () => void;
  nextLabel?: string | React.ReactNode;
  backLabel?: string;
  isLastStep?: boolean;
  className?: string;
  nextDisabled?: boolean;
  isLoading?: boolean;
  isBackLoading?: boolean;
  disableBackOnSubmit?: boolean;
  hideButtons?: boolean;
  hideNextButton?: boolean;
  children: React.ReactNode;
}

const OnboardingStep = ({
  title,
  description,
  onNext,
  onBack,
  nextLabel = "Continue",
  backLabel = "Back",
  isLastStep = false,
  className,
  nextDisabled = false,
  isLoading = false,
  isBackLoading = false,
  disableBackOnSubmit = false,
  hideButtons = false,
  hideNextButton = false,
  children,
}: OnboardingStepProps) => {
  const isMobile = useIsMobile();
  
  return (
    <div className={cn("relative", isMobile && "pb-20", className)}>
      {(title || description) && (
        <div className={cn("mb-4", className)}>
          {title && <h2 className="text-xl font-semibold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">{title}</h2>}
          {description && (
            <p className="text-muted-foreground text-xs mb-5">{description}</p>
          )}
        </div>
      )}
      
      <div className="space-y-4 mb-4">
        {children}
      </div>
      
      {!hideButtons && (
        <div className={cn(
          `flex ${onBack ? "gap-2" : ""}`,
          isMobile ? 
          "fixed bottom-0 left-0 right-0 p-3 bg-white/80 backdrop-blur-sm border-t border-gray-100 shadow-sm z-10" :
          "flex-row items-center justify-center"
        )}>
          {onBack ? (
            <Button 
              onClick={onBack} 
              variant="outline" 
              size="default"
              disabled={isBackLoading || disableBackOnSubmit}
              className="rounded-lg text-sm font-medium border-gray-200 hover:bg-gray-50 hover:text-black transition-all duration-200 min-w-[70px] text-black"
            >
              {isBackLoading ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : backLabel}
            </Button>
          ) : <div />}
          
          {!hideNextButton && (
            <Button 
              onClick={onNext} 
              className={cn(
                "rounded-lg py-4 text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md min-w-[120px] w-full", 
                isMobile && onBack ? "flex-1" : "",
                !onBack ? "w-full" : ""
              )}
              disabled={nextDisabled || isLoading || isBackLoading}
            >
              {nextLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default OnboardingStep;
