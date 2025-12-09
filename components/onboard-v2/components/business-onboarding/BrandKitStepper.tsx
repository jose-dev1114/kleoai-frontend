import React from "react";
import { Check } from "lucide-react";

interface Step {
  id: number;
  name: string;
  description: string;
}

interface BrandKitStepperProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

const STEPS: Step[] = [
  { id: 0, name: "Welcome", description: "Get started" },
  { id: 1, name: "Website", description: "Analyze your brand" },
  { id: 2, name: "Brand Kit", description: "Colors & fonts" },
  { id: 3, name: "Brand Voice", description: "Tone & messaging" },
  { id: 4, name: "Documents", description: "Upload assets" },
];

export const BrandKitStepper: React.FC<BrandKitStepperProps> = ({
  currentStep,
  onStepClick,
}) => {
  return (
    <div className="w-full px-4 py-6 bg-white border-b border-gray-100">
      <div className="max-w-4xl mx-auto">
        {/* Desktop Stepper */}
        <div className="hidden md:flex items-center justify-between">
          {STEPS.map((step, index) => {
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;
            const isClickable = onStepClick && (isCompleted || currentStep >= step.id);

            return (
              <React.Fragment key={step.id}>
                {/* Step */}
                <div
                  className={`flex items-center gap-3 ${
                    isClickable ? "cursor-pointer" : ""
                  }`}
                  onClick={() => isClickable && onStepClick?.(step.id)}
                >
                  {/* Circle */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-200 ${
                      isCompleted
                        ? "bg-[#F723F7] text-white"
                        : isCurrent
                        ? "bg-[#F723F7]/10 border-2 border-[#F723F7] text-[#F723F7]"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      step.id + 1
                    )}
                  </div>
                  {/* Label */}
                  <div className="hidden lg:block">
                    <p
                      className={`text-sm font-medium ${
                        isCurrent ? "text-gray-900" : isCompleted ? "text-gray-700" : "text-gray-400"
                      }`}
                    >
                      {step.name}
                    </p>
                    <p className="text-xs text-gray-500">{step.description}</p>
                  </div>
                </div>

                {/* Connector Line */}
                {index < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 ${
                      currentStep > step.id ? "bg-[#F723F7]" : "bg-gray-200"
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Mobile Stepper */}
        <div className="md:hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-900">
              Step {currentStep + 1} of {STEPS.length}
            </span>
            <span className="text-sm text-[#F723F7] font-medium">
              {STEPS[currentStep]?.name}
            </span>
          </div>
          <div className="flex gap-1">
            {STEPS.map((step) => (
              <div
                key={step.id}
                className={`h-1.5 flex-1 rounded-full transition-all duration-200 ${
                  currentStep >= step.id ? "bg-[#F723F7]" : "bg-gray-200"
                }`}
              />
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-500 text-center">
            {STEPS[currentStep]?.description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BrandKitStepper;

