import React, { useEffect, useState } from "react";
import OnboardingStep from "./OnboardingStep";
import { cn } from "@/lib/utils";

interface OnboardingContainerProps {
  title: string;
  description: string;
  currentStep: number;
  stepIndex: number;
  onNext: () => void;
  onBack?: () => void;
  isLoading: boolean;
  isBackLoading?: boolean;
  isLastStep: boolean;
  nextDisabled?: boolean;
  nextLabel?: string | React.ReactNode;
  backLabel?: string;
  disableBackOnSubmit?: boolean;
  hideButtons?: boolean;
  hideNextButton?: boolean;
  maxWidth?: string;
  children: React.ReactNode;
}

const OnboardingContainer: React.FC<OnboardingContainerProps> = ({
  title,
  description,
  currentStep,
  stepIndex,
  onNext,
  onBack,
  isLoading,
  isBackLoading = false,
  isLastStep,
  nextDisabled = false,
  nextLabel = "Continue",
  backLabel = "Back",
  disableBackOnSubmit = false,
  hideButtons = false,
  hideNextButton = false,
  maxWidth,
  children,
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show content when this is the active step
    if (currentStep === stepIndex) {
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [currentStep, stepIndex]);

  if (currentStep !== stepIndex) {
    return null;
  }

  return (
    <div
      className={cn(
        "transition-opacity duration-300 ease-in-out",
        maxWidth || "mx-auto",
        visible ? "opacity-100" : "opacity-0"
      )}
    >
      <OnboardingStep
        title={title}
        description={description}
        onNext={onNext}
        onBack={onBack}
        isLastStep={isLastStep}
        nextLabel={nextLabel}
        nextDisabled={nextDisabled || isLoading}
        isLoading={isLoading}
        isBackLoading={isBackLoading}
        backLabel={backLabel}
        disableBackOnSubmit={disableBackOnSubmit && isLoading}
        hideButtons={hideButtons}
        hideNextButton={hideNextButton}
        className="text-center"
      >
        {children}
      </OnboardingStep>
    </div>
  );
};

export default OnboardingContainer;
