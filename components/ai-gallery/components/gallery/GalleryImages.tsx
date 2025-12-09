import React from "react";
import GalleryImage from "./GalleryImage";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";

interface GalleryImagesProps {
  images: {url: string, id: string, isFavorite?: boolean}[];
  displayedImages: {url: string, id: string, isFavorite?: boolean}[];
  creationTitle: string;
  showFavorites: boolean;
  favoriteImages: string[];
  hoveredIndex: number | null;
  handleMouseEnter: (index: number) => void;
  handleMouseLeave: () => void;
  isSelectionMode: boolean;
  isDeletingSelected: boolean;
  selectedImages: string[];
  onSelectionToggle: (id: string) => void;
  enablePhotoView: boolean;
  shouldShowText: boolean;
  imageText?: {
    headline?: string;
    tagline?: string;
    cta?: string;
    includeHeadline?: boolean;
    includeTagline?: boolean;
    includeCta?: boolean;
  };
  onToggleFavorite?: (id: string) => void;
  newlyGenerated?: string[]; // Add this prop to track newly generated images
  onRefreshImages: () => Promise<void>;
  onCreatePost?: (date: Date, uploadedImage?: any) => Promise<void>;
  isGeneratingImages?: boolean;
}

const GalleryImages: React.FC<GalleryImagesProps> = ({
  images,
  displayedImages,
  creationTitle,
  showFavorites,
  favoriteImages,
  hoveredIndex,
  handleMouseEnter,
  handleMouseLeave,
  isSelectionMode,
  isDeletingSelected,
  selectedImages,
  onSelectionToggle,
  enablePhotoView,
  shouldShowText,
  imageText,
  onToggleFavorite,
  newlyGenerated = [], // Default to empty array if not provided
  onRefreshImages,
  onCreatePost,
  isGeneratingImages = false
}) => {
  return (
    <PhotoProvider loop key={`photo-provider-${images.length}-${images.map(img => img.id).join('-').slice(0, 100)}`}>
      {displayedImages.map((imageUrl, displayIndex) => {
          // Find the original index in the full images array
          const originalIndex = showFavorites 
            ? images.findIndex((img) => img.url === imageUrl.url && img.id === imageUrl.id)
            : displayIndex;
          
          // Check if this image is newly generated
          const isNewlyGenerated = newlyGenerated?.includes(originalIndex.toString()) || false;
          
          return (
            <div 
              key={`image-${originalIndex}`}
              onMouseEnter={() => handleMouseEnter(originalIndex)}
              onMouseLeave={handleMouseLeave}
              className={isNewlyGenerated ? "animate-fade-in" : ""}
            >
              <PhotoView src={imageUrl.url} key={`photo-view-${imageUrl.id}`}>
                <div className="cursor-pointer">
                  <GalleryImage 
                    imageUrl={imageUrl.url}
                    imgId={imageUrl.id}
                    alt={`${creationTitle} image ${originalIndex + 1}`}
                    index={originalIndex}
                    isSelectionMode={isSelectionMode}
                    isDeletingSelected={isDeletingSelected}
                    isSelected={selectedImages.includes(originalIndex.toString())}
                    enablePhotoView={false} /* We're handling PhotoView at this level */
                    onSelectionToggle={() => onSelectionToggle(originalIndex.toString())}
                    hoveredIndex={hoveredIndex}
                    showText={displayIndex === 0 && shouldShowText}
                    imageText={imageText}
                    isFavorite={imageUrl.isFavorite}
                    onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(imageUrl.id) : undefined}
                    onRefreshImages={onRefreshImages}
                    onCreatePost={onCreatePost}
                    isGeneratingImages={isGeneratingImages}
                  />
                </div>
              </PhotoView>
            </div>
          );
        })}
      </PhotoProvider>
  );
};

export default GalleryImages;
