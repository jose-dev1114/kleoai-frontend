import React from "react";
import { PhotoProvider } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import GalleryImageGrid from "../GalleryImageGrid"; 

// Add custom styles to override the default PhotoView styling
import "./PhotoViewStyles.css";

interface PhotoViewWrapperProps {
  images: {url: string, id: string}[];
  creationTitle: string;
  isLoadingImages: boolean;
  pendingBatches?: Array<{
    id: string;
    count: number;
    progress: number;
    status: 'pending' | 'generating' | 'completed' | 'error';
    startTime?: number;
  }>;
  numImages: number;
  imageText: {
    headline?: string;
    tagline?: string;
    cta?: string;
    includeHeadline?: boolean;
    includeTagline?: boolean;
    includeCta?: boolean;
  };
  selectedImages: string[];
  onSelectionToggle: (id: string) => void;
  isSelectionMode: boolean;
  isDeletingSelected: boolean;
  onGenerateClick: () => void;
  onClearSelection: () => void;
  favoriteImages?: string[];
  onToggleFavorite?: (id: string) => void;
  showFavorites?: boolean;
  onToggleShowFavorites?: () => void;
  resetFavoritesFilter?: () => void;
  isImageTextExpanded?: boolean;
}

const PhotoViewWrapper: React.FC<PhotoViewWrapperProps> = ({
  images,
  creationTitle,
  isLoadingImages,
  pendingBatches,
  numImages,
  imageText,
  selectedImages,
  onSelectionToggle,
  isSelectionMode,
  isDeletingSelected,
  onGenerateClick,
  onClearSelection,
  favoriteImages = [],
  onToggleFavorite,
  showFavorites = false,
  onToggleShowFavorites,
  resetFavoritesFilter,
  isImageTextExpanded = false
}) => {
  return (
    <PhotoProvider maskOpacity={0.5} maskClassName="photo-view-mask" key={`detail-photo-provider-${images.length}-${images.map(img => img.id).join('-').slice(0, 100)}`}>
      <GalleryImageGrid
        images={images} 
        creationTitle={creationTitle}
        isLoadingImages={isLoadingImages}
        numImages={numImages}
        imageText={imageText}
        pendingBatches={pendingBatches || []}
        selectedImages={selectedImages}
        onSelectionToggle={onSelectionToggle}
        isSelectionMode={isSelectionMode}
        isDeletingSelected={isDeletingSelected}
        onGenerateClick={onGenerateClick}
        enablePhotoView={true}
        favoriteImages={favoriteImages}
        onToggleFavorite={onToggleFavorite}
        showFavorites={showFavorites}
        onToggleShowFavorites={onToggleShowFavorites}
        isImageTextExpanded={isImageTextExpanded}
        resetFavoritesFilter={resetFavoritesFilter}
      />
    </PhotoProvider>
  );
};

export default PhotoViewWrapper;
