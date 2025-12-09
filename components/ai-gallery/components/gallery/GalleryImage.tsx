import React, { useState } from "react";
import SelectionCheckbox from "./SelectionCheckbox";
import ImageHoverActions from "./ImageHoverActions";
import { useActionLoading } from "../../hooks/useActionLoadingContext";

interface GalleryImageProps {
  imageUrl: string;
  alt: string;
  index: number;
  isSelectionMode: boolean;
  isDeletingSelected: boolean;
  isSelected: boolean;
  enablePhotoView: boolean;
  onSelectionToggle: (index: number) => void;
  hoveredIndex: number | null;
  showText?: boolean;
  imageText?: {
    headline?: string;
    tagline?: string;
    cta?: string;
    includeHeadline?: boolean;
    includeTagline?: boolean;
    includeCta?: boolean;
  };
  isFavorite?: boolean;
  onToggleFavorite?: (index: number) => void;
  imgId?: string;
  onRefreshImages: () => Promise<void>;
  onCreatePost?: (date: Date, uploadedImage?: any) => Promise<void>;
  isGeneratingImages?: boolean;
}

const GalleryImage: React.FC<GalleryImageProps> = ({
  imageUrl,
  imgId, 
  alt,
  index,
  isSelectionMode,
  isDeletingSelected,
  isSelected,
  enablePhotoView,
  onSelectionToggle,
  hoveredIndex,
  showText = false,
  imageText,
  isFavorite = false,
  onToggleFavorite,
  onRefreshImages,
  onCreatePost,
  isGeneratingImages = false
}) => {
  const { isActionLoading, isImageActionLoading, loadingAction, shouldReduceOpacity } = useActionLoading();
  const [imageLoaded, setImageLoaded] = useState(false);
  
  const handleSelectionClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDeletingSelected && (!isImageActionLoading(index))) {
      onSelectionToggle(index);
    }
  };
  
  // Determine if this image is being hovered
  const isHovered = hoveredIndex === index;
  
  // Check if this specific image has an action loading
  const thisImageActionLoading = isImageActionLoading(index);
  
  // Disable interaction only if this specific image has a loading action
  const isDisabled = thisImageActionLoading;
  
  // Determine if this image should have reduced opacity (when another image is loading)
  const hasReducedOpacity = shouldReduceOpacity(index);
  
  // Handle image load completion
  const handleImageLoad = () => {
    setImageLoaded(true);
  };
  
  // Render the image
  const renderImage = () => {
    return (
      <img 
        src={imageUrl}
        alt={alt}
        className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={handleImageLoad}
        onClick={(e) => {
          // Don't interfere with parent click handlers
          if (isSelectionMode) {
            handleSelectionClick(e);
          }
        }}
        onError={(e) => {
          // Fallback if image fails to load
          e.currentTarget.src = 'https://placehold.co/500x500/gray/white?text=Image';
          handleImageLoad();
        }}
        style={{ pointerEvents: isSelectionMode ? 'auto' : 'none' }} // Allow click events to pass through to PhotoView
      />
    );
  };

  return (
    <div 
      className={`aspect-square rounded-md overflow-hidden shadow-sm relative group ${
        isDeletingSelected ? 'grayscale' : ''
      } ${isSelected ? 'ring-2 ring-[#ea384c] ring-offset-1' : ''} ${
        isSelectionMode && !isDisabled ? 'cursor-pointer' : enablePhotoView && !isDisabled ? 'cursor-pointer' : 'cursor-default'
      } ${hasReducedOpacity ? 'opacity-40 pointer-events-none' : ''} transition-opacity duration-300`}
      onClick={(e) => isSelectionMode && !isDisabled ? handleSelectionClick(e) : undefined}
    >
      {/* Image loading skeleton */}
      {!imageLoaded && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse"></div>
      )}
      
      {/* Selection Checkbox with container-controlled visibility */}
      <div className={`absolute top-2 left-2 z-20 transition-opacity duration-200 ${
        ((isSelectionMode || isHovered || isSelected) && !isDeletingSelected) || thisImageActionLoading ? 'opacity-100' : 'opacity-0'
      }`}>
        <SelectionCheckbox 
          isSelected={isSelected}
          isHovering={isHovered || thisImageActionLoading} // Show when hovering OR when this image has an action
          onClick={handleSelectionClick}
          isDisabled={isDisabled}
        />
      </div>
      
      {/* Hover Actions with container-controlled visibility */}
      <ImageHoverActions 
        index={index} 
        isSelectionMode={isSelectionMode} 
        isHovered={isHovered} 
        isDeletingSelected={isDeletingSelected}
        imageUrl={imageUrl}
        imgId={imgId}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        isDisabled={isDisabled}
        activeActionType={loadingAction?.imageIndex === index ? loadingAction?.actionType : null} // Only pass action type to this specific image
        onRefreshImages={onRefreshImages}
        onCreatePost={onCreatePost}
        isGeneratingImages={isGeneratingImages}
      />
      
      {renderImage()}
      
      {/* Per-image action loading overlay (for Edit / Magic Erase, etc.) */}
      {thisImageActionLoading && (
        <div className="absolute inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="h-10 w-10 rounded-full border-2 border-white/60 border-t-transparent animate-spin" aria-label="Image action loading" />
        </div>
      )}
      
      {/* Image Text Overlay - only show if requested */}
      {showText && imageText && (
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/70 flex flex-col items-center justify-center text-white p-4 text-center">
          {imageText.headline && !imageText.includeHeadline !== true && (
            <h3 className="text-lg font-bold mb-2">{imageText.headline}</h3>
          )}
          {imageText.tagline && !imageText.includeTagline !== true && (
            <p className="text-sm mb-3">{imageText.tagline}</p>
          )}
          {imageText.cta && !imageText.includeCta !== true && (
            <button className="bg-white text-black px-4 py-1 text-xs rounded-full font-medium hover:bg-opacity-90 transition-colors">
              {imageText.cta}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default GalleryImage;
