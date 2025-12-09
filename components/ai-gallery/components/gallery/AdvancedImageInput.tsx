
import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from "react";
import { toast } from "sonner";
import PromptInput from "./prompt-input";
import ControlsBar from "./controls/ControlsBar";
import ImageTextFields from "./image-text/ImageTextFields";
import { MAX_CHARS, SHOW_COUNTER_THRESHOLD } from "./constants/imageInput";

interface AdvancedImageInputProps {
  onGenerate?: (options: {
    prompt: string;
    numberOfImages: string;
    quality: string;
    designStyle?: string;
    imageText?: {
      headline?: string;
      tagline?: string;
      cta?: string;
      includeHeadline?: boolean;
      includeTagline?: boolean;
      includeCta?: boolean;
    };
    onClearFormState?: () => void;
    onComplete?: () => void;
  }) => void;
  disableControls?: boolean;
  onResetFavoritesFilter?: () => void;
  initialPrompt?: string;
  onImageTextExpandedChange?: (expanded: boolean) => void;
  initialHeadline?: string;
  initialTagline?: string;
  initialCta?: string;
  initialHideHeadline?: boolean;
  initialHideTagline?: boolean;
  initialHideCta?: boolean;
  inspirationImage?: string;
}

interface AdvancedImageInputRef {
  clearFormState: () => void;
}

const AdvancedImageInput = forwardRef<AdvancedImageInputRef, AdvancedImageInputProps>(({ 
  onGenerate, 
  disableControls = false,
  onResetFavoritesFilter,
  initialPrompt = "",
  onImageTextExpandedChange,
  initialHeadline = "",
  initialTagline = "",
  initialCta = "",
  initialHideHeadline = false,
  initialHideTagline = false,
  initialHideCta = false,
  inspirationImage = ""
}, ref) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [numberOfImages, setNumberOfImages] = useState("2");
  const [quality, setQuality] = useState("ultra");
  const [designStyle, setDesignStyle] = useState("AUTO");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isImageTextExpanded, setIsImageTextExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Call the callback whenever isImageTextExpanded changes
  useEffect(() => {
    if (onImageTextExpandedChange) {
      onImageTextExpandedChange(isImageTextExpanded);
    }
  }, [isImageTextExpanded, onImageTextExpandedChange]);
  
  // Text fields state
  const [headline, setHeadline] = useState(initialHeadline);
  const [tagline, setTagline] = useState(initialTagline);
  const [cta, setCta] = useState(initialCta);
  
  // Hide flags for text fields
  const [hideHeadline, setHideHeadline] = useState(initialHideHeadline);
  const [hideTagline, setHideTagline] = useState(initialHideTagline);
  const [hideCta, setHideCta] = useState(initialHideCta);
  

  
  // Update state when initial values change (after API call)
  useEffect(() => {
    setHeadline(initialHeadline);
  }, [initialHeadline]);
  
  useEffect(() => {
    setTagline(initialTagline);
  }, [initialTagline]);
  
  useEffect(() => {
    setCta(initialCta);
  }, [initialCta]);
  
  useEffect(() => {
    setHideHeadline(initialHideHeadline);
  }, [initialHideHeadline]);
  
  useEffect(() => {
    setHideTagline(initialHideTagline);
  }, [initialHideTagline]);
  
  useEffect(() => {
    setHideCta(initialHideCta);
  }, [initialHideCta]);
  
  // Dropdown states
  const [imagesOpen, setImagesOpen] = useState(false);
  const [qualityOpen, setQualityOpen] = useState(false);
  const [designStyleOpen, setDesignStyleOpen] = useState(false);
  
  // Track active generations
  const [activeGenerations, setActiveGenerations] = useState(0);

  // Ref for the image text section container
  const imageTextContainerRef = useRef<HTMLDivElement>(null);

  const charactersRemaining = MAX_CHARS - prompt.length;
  const showCharacterCount = prompt.length > SHOW_COUNTER_THRESHOLD;
  const isOverCharacterLimit = prompt.length > MAX_CHARS;
  
  // Debug logging
  console.log('Character debug:', {
    promptLength: prompt.length,
    maxChars: MAX_CHARS,
    isOverLimit: isOverCharacterLimit,
    charactersRemaining
  });

  // Reference to track the current parent section
  const parentSectionRef = useRef<HTMLElement | null>(null);

  // Handle clicks outside the parent section but only in empty areas
  useEffect(() => {
    // Find parent section with ID 'imageInputSection' when effect runs
    parentSectionRef.current = document.getElementById('imageInputSection');

    // These are interactive elements that should be ignored when clicked
    const interactiveSelectors = [
      'button', 'input', 'select', 'textarea', 'a',
      '[role="button"]', '[role="combobox"]', '[role="listbox"]',
      'svg', 'path', // SVG elements are often part of interactive components
      '[data-images-selector]', '[data-quality-selector]'
    ].join(',');

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      const parent = parentSectionRef.current;
      
      // Check if clicking on an interactive element
      const isClickingInteractive = target.closest(interactiveSelectors) !== null;

      if (
        isImageTextExpanded && 
        parent && 
        !parent.contains(target as Node) && 
        !isClickingInteractive
      ) {
        // Only close if:
        // 1. The text section is expanded
        // 2. We found the parent section
        // 3. The click is outside the parent section
        // 4. The click is NOT on an interactive element
        setIsImageTextExpanded(false);
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isImageTextExpanded]);

  // Function to clear all form state
  const clearFormState = () => {
    setPrompt("");
    setNumberOfImages("4");
    setQuality("ultra");
    setHeadline("");
    setTagline("");
    setCta("");
    setHideHeadline(false);
    setHideTagline(false);
    setHideCta(false);
    setIsImageTextExpanded(false);
  };

  // Expose clearFormState function to parent component via ref
  useImperativeHandle(ref, () => ({
    clearFormState
  }));

  const handleGenerate = () => {
    // Check if we already have 2 generations in progress
    if (activeGenerations >= 2) {
      // Updated the error message text while keeping the same styling
      toast.error("Only 2 generations at a time are allowed.", {
        style: {
          backgroundColor: "white",
          color: "#000",
          border: "1px solid #f3f4f6"
        }
      });
      return;
    }

    // Set loading state
    setIsLoading(true);

    // Close the image text section if open
    if (isImageTextExpanded) {
      setIsImageTextExpanded(false);
    }

    // Increment active generations count
    setActiveGenerations(prev => prev + 1);
    
    if (onGenerate) {
      // Callback to handle API completion
      const handleComplete = () => {
        setActiveGenerations(prev => Math.max(0, prev - 1));
        setIsLoading(false);
      };
      
      const imageTextPayload = {
        headline,
        tagline,
        cta,
        // Invert the logic: hideHeadline=true means includeHeadline=false
        includeHeadline: !hideHeadline,
        includeTagline: !hideTagline,
        includeCta: !hideCta
      };
      
      console.log('Generate payload debug:', {
        prompt,
        numberOfImages,
        quality,
        imageText: imageTextPayload,
        isImageTextExpanded,
        headline,
        tagline,
        cta,
        hideHeadline,
        hideTagline,
        hideCta
      });
      
      onGenerate({
        prompt,
        numberOfImages,
        quality,
        designStyle,
        imageText: imageTextPayload,
        onComplete: handleComplete
      });
    } else {
      // Mock generation if no handler provided
      toast.success("Image regeneration started!");
      
      setTimeout(() => {
        setActiveGenerations(prev => Math.max(0, prev - 1));
        setIsLoading(false);
      }, 5000);
    }
  };

  // Toggle image text edit mode without affecting the expanded state of the text area
  const toggleImageTextEdit = () => {
    setIsImageTextExpanded(!isImageTextExpanded);
  };

  return (
    <div 
      className="w-full mb-8" 
      style={{ 
        marginBottom: '2rem'
      }}
    >
      <div 
        className={`flex flex-col gap-3 bg-white/95 backdrop-blur-sm rounded-xl border border-gray-200 mb-4 transition-all duration-300 ${isExpanded ? 'shadow-lg w-full' : 'hover:border-gray-300'}`}
        style={{ 
          position: 'relative', 
          zIndex: 101,
          padding: '16px 16px ' + (isImageTextExpanded ? '0' : '8px') + ' 16px',
          transition: 'all 0.3s ease-in-out'
        }}>
        {/* Text area field */}
        <PromptInput 
          value={prompt} 
          onChange={setPrompt} 
          onExpandChange={setIsExpanded}
          disabled={isLoading || disableControls}
        />
        
        {/* Controls group */}
        <ControlsBar
          toggleImageTextEdit={toggleImageTextEdit}
          isImageTextExpanded={isImageTextExpanded}
          numberOfImages={numberOfImages}
          setNumberOfImages={setNumberOfImages}
          quality={quality}
          setQuality={setQuality}
          designStyle={designStyle}
          setDesignStyle={setDesignStyle}
          imagesOpen={imagesOpen}
          setImagesOpen={setImagesOpen}
          qualityOpen={qualityOpen}
          setQualityOpen={setQualityOpen}
          designStyleOpen={designStyleOpen}
          setDesignStyleOpen={setDesignStyleOpen}
          charactersRemaining={charactersRemaining}
          showCharacterCount={showCharacterCount}
          maxChars={MAX_CHARS}
          activeGenerations={activeGenerations}
          onGenerate={handleGenerate}
          disableGenerate={disableControls || isOverCharacterLimit}
          loading={isLoading}
          onResetFavoritesFilter={onResetFavoritesFilter}
          isOverCharacterLimit={isOverCharacterLimit}
          inspirationImage={inspirationImage}
        />
        {/* Image Text Edit Fields - fully integrated within parent */}
        <div 
          ref={imageTextContainerRef}
          className={`overflow-hidden transition-all duration-300 ease-in-out`}
          style={{
            opacity: isImageTextExpanded ? 1 : 0,
            padding: isImageTextExpanded ? '0 0 16px 0' : '0',
            borderTop: isImageTextExpanded ? '1px solid #f3f4f6' : 'none',
            marginTop: isImageTextExpanded ? '12px' : '0'
          }}
        >
          <ImageTextFields
            headline={headline}
            tagline={tagline}
            cta={cta}
            setHeadline={setHeadline}
            setTagline={setTagline}
            setCta={setCta}
            hideHeadline={hideHeadline}
            hideTagline={hideTagline}
            hideCta={hideCta}
            setHideHeadline={setHideHeadline}
            setHideTagline={setHideTagline}
            setHideCta={setHideCta}
            isExpanded={isImageTextExpanded}
            onClose={() => setIsImageTextExpanded(false)}
            disabled={isLoading || disableControls}
          />
        </div>
      </div>
    </div>
  );
});

AdvancedImageInput.displayName = 'AdvancedImageInput';

export default AdvancedImageInput;
export type { AdvancedImageInputRef };
