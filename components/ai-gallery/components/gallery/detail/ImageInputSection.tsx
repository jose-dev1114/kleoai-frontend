
import React, { useRef } from "react";
import AdvancedImageInput, { AdvancedImageInputRef } from "../AdvancedImageInput";

interface ImageInputSectionProps {
  onRegenerate: (options: { 
    prompt: string; 
    numberOfImages: string; 
    quality: string;
    imageText?: {
      headline?: string;
      tagline?: string;
      cta?: string;
      includeHeadline?: boolean;
      includeTagline?: boolean;
      includeCta?: boolean;
    };
  }) => void;
  disableControls: boolean;
  initialInstructions?: string;
  onImageTextExpandedChange?: (expanded: boolean) => void;
  initialHeadline?: string;
  initialTagline?: string;
  initialCta?: string;
  initialHideHeadline?: boolean;
  initialHideTagline?: boolean;
  initialHideCta?: boolean;
  inspirationImage?: string;
}

const ImageInputSection: React.FC<ImageInputSectionProps> = ({ 
  onRegenerate, 
  disableControls,
  initialInstructions = "",
  onImageTextExpandedChange,
  initialHeadline = "",
  initialTagline = "",
  initialCta = "",
  initialHideHeadline = false,
  initialHideTagline = false,
  initialHideCta = false,
  inspirationImage = ""
}) => {
  const imageInputRef = useRef<HTMLDivElement>(null);
  const advancedInputRef = useRef<AdvancedImageInputRef>(null);

  const handleScrollToThis = () => {
    if (imageInputRef.current) {
      // Scroll smoothly to the image input form
      imageInputRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
      
      // Focus the prompt input after scrolling (with a small delay)
      setTimeout(() => {
        const promptInput = document.querySelector('textarea[name="prompt"]') as HTMLTextAreaElement;
        if (promptInput) {
          promptInput.focus();
        }
      }, 500);
    }
  };

  const handleRegenerate = (options: any) => {
    onRegenerate(options);
  };

  return (
    <div ref={imageInputRef} id="imageInputSection" className="w-full">
      <AdvancedImageInput 
        ref={advancedInputRef}
        onGenerate={handleRegenerate}
        disableControls={disableControls}
        initialPrompt={initialInstructions}
        onImageTextExpandedChange={onImageTextExpandedChange}
        initialHeadline={initialHeadline}
        initialTagline={initialTagline}
        initialCta={initialCta}
        initialHideHeadline={initialHideHeadline}
        initialHideTagline={initialHideTagline}
        initialHideCta={initialHideCta}
        inspirationImage={inspirationImage}
      />
    </div>
  );
};

export default ImageInputSection;
