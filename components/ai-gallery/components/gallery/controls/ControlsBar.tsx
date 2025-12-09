
import React from "react";
import { Button } from "@/components/ui/button";
import ImageCountSelector from "../ImageCountSelector";
import QualitySelector from "../QualitySelector";
import DesignStyleSelector from "../DesignStyleSelector";
import GenerateButton from "../GenerateButton";
import CharacterCounter from "../character-counter/CharacterCounter";

interface ControlsBarProps {
  toggleImageTextEdit: () => void;
  isImageTextExpanded: boolean;
  numberOfImages: string;
  setNumberOfImages: (value: string) => void;
  quality: string;
  setQuality: (value: string) => void;
  designStyle: string;
  setDesignStyle: (value: string) => void;
  imagesOpen: boolean;
  setImagesOpen: (open: boolean) => void;
  qualityOpen: boolean;
  setQualityOpen: (open: boolean) => void;
  designStyleOpen: boolean;
  setDesignStyleOpen: (open: boolean) => void;
  charactersRemaining: number;
  showCharacterCount: boolean;
  maxChars: number;
  activeGenerations: number;
  onGenerate: () => void;
  disableGenerate?: boolean;
  loading?: boolean;
  onResetFavoritesFilter?: () => void;
  isOverCharacterLimit?: boolean;
  inspirationImage?: string;
}

const ControlsBar: React.FC<ControlsBarProps> = ({
  toggleImageTextEdit,
  isImageTextExpanded,
  numberOfImages,
  setNumberOfImages,
  quality,
  setQuality,
  designStyle,
  setDesignStyle,
  imagesOpen,
  setImagesOpen,
  qualityOpen,
  setQualityOpen,
  designStyleOpen,
  setDesignStyleOpen,
  charactersRemaining,
  showCharacterCount,
  maxChars,
  activeGenerations,
  onGenerate,
  disableGenerate = false,
  loading = false,
  onResetFavoritesFilter,
  isOverCharacterLimit = false,
  inspirationImage = ""
}) => {
  // Handle dropdown open state changes with mutual exclusion
  const handleImagesOpenChange = (open: boolean) => {
    setImagesOpen(open);
    if (open) {
      setQualityOpen(false);
      setDesignStyleOpen(false);
    }
  };

  const handleQualityOpenChange = (open: boolean) => {
    setQualityOpen(open);
    if (open) {
      setImagesOpen(false);
      setDesignStyleOpen(false);
    }
  };

  const handleDesignStyleOpenChange = (open: boolean) => {
    setDesignStyleOpen(open);
    if (open) {
      setImagesOpen(false);
      setQualityOpen(false);
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 self-end">
        {/* Edit Image Text Button */}
        <Button
          variant="outline"
          size="sm"
          className={`h-8 bg-[#4CAF50] border-[#4CAF50] text-white shadow-sm transition-all duration-200 text-xs focus:ring-0 focus:ring-offset-0 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none focus-visible:outline-none select-none ${
            loading 
              ? 'opacity-50 cursor-not-allowed' 
              : isImageTextExpanded 
                ? 'bg-[#43A047] border-[#43A047] text-white hover:bg-[#388E3C] hover:border-[#388E3C] hover:text-white cursor-pointer' 
                : 'hover:bg-[#43A047] hover:border-[#43A047] hover:text-white cursor-pointer'
          }`}
          style={{ outline: 'none' }}
          onClick={loading ? undefined : toggleImageTextEdit}
          tabIndex={loading ? -1 : 4}
          disabled={loading}
        >
          Edit Image Text
        </Button>
        
        {/* Number of Images */}
        <ImageCountSelector 
          value={numberOfImages} 
          onChange={setNumberOfImages}
          open={imagesOpen}
          onOpenChange={handleImagesOpenChange}
          disabled={loading}
        />
        
                
        {/* Design Style - only show when there's no inspiration image */}
        {!inspirationImage && (
          <DesignStyleSelector 
            value={designStyle} 
            onChange={setDesignStyle}
            open={designStyleOpen}
            onOpenChange={handleDesignStyleOpenChange}
            disabled={loading}
          />
        )}
        {/* Quality */}
        <QualitySelector 
          value={quality} 
          onChange={setQuality}
          open={qualityOpen}
          onOpenChange={handleQualityOpenChange}
          disabled={loading}
        />

      </div>
      
      <div className="flex items-center gap-3">
        {/* Character count */}
        <CharacterCounter 
          charactersRemaining={charactersRemaining}
          showCharacterCount={showCharacterCount}
          maxChars={maxChars}
        />
        
        {/* Generate Button */}
        <GenerateButton 
          activeGenerations={activeGenerations} 
          onClick={onGenerate} 
          numberOfImages={numberOfImages}
          quality={quality}
          disabled={disableGenerate}
          loading={loading}
          onGenerateClick={onResetFavoritesFilter}
          isOverCharacterLimit={isOverCharacterLimit}
        />
      </div>
    </div>
  );
};

export default ControlsBar;
