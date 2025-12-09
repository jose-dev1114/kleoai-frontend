import React from "react";
import { Button } from "@/components/ui/button";
import FloatingDeleteButton from "../FloatingDeleteButton";
import GalleryImageGrid from "../GalleryImageGrid";
import EmptyImageState from "../EmptyImageState";
import StickyFilterContainer from "../StickyFilterContainer";
import FavoritesFilter from "../FavoritesFilter";
import EmptyFavoritesState from "../EmptyFavoritesState";
import { Skeleton } from "@/components/ui/skeleton";

interface GalleryDetailContentProps {
  images: {url: string, id: string, isFavorite?: boolean}[];
  imagesId: string[];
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
  onDeleteSelected: () => void;
  onClearSelection: () => void;
  setIsDeletingSelected: React.Dispatch<React.SetStateAction<boolean>>;
  selectedCount: number;
  favoriteImages: string[];
  onToggleFavorite: (id: string) => void;
  showFavorites: boolean;
  onToggleShowFavorites: () => void;
  resetFavoritesFilter: () => void;
  contextUrl?: string;
  isImageTextExpanded?: boolean;
  onRefreshImages?: () => Promise<void>;
  onCreatePost?: (date?: Date, uploadedImage?: any) => Promise<void>;
  isGeneratingImages?: boolean;
}

const GalleryDetailContent: React.FC<GalleryDetailContentProps> = ({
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
  onDeleteSelected,
  onClearSelection,
  setIsDeletingSelected,
  selectedCount,
  favoriteImages,
  onToggleFavorite,
  showFavorites,
  onToggleShowFavorites,
  resetFavoritesFilter,
  contextUrl,
  isImageTextExpanded = false,
  onRefreshImages,
  onCreatePost,
  isGeneratingImages = false,
}) => {
  // Filtered images for favorites view
  const filteredImages = showFavorites
    ? images.filter((image) => image.isFavorite === true)
    : images;
  
  // Show empty state if:
  // 1. No images are loading AND there are no images to display
  // 2. Favorites filter is on but there are no favorites
  const showEmptyState = (!isLoadingImages && images.length === 0 && pendingBatches?.length === 0);
  const showEmptyFavoritesState = (showFavorites && images.filter(img => img.isFavorite === true).length === 0 && images.length > 0);
  return (
    <div className=" ">
      {/* Empty favorites state */}
      {showEmptyFavoritesState && (
        <EmptyFavoritesState
          onResetFilter={resetFavoritesFilter}
          totalImages={images.length}
          showFavorites={showFavorites}
          onToggleShowFavorites={onToggleShowFavorites}
        />
      )}
      
      {/* Empty state */}
      {showEmptyState && (
        <EmptyImageState 
          onGenerateClick={onGenerateClick}
          isLoadingImages={isLoadingImages}
        />
      )}
      
      {/* Image grid or loading skeletons */}
      {(!showEmptyState && !showEmptyFavoritesState) && (
        <GalleryImageGrid
          images={filteredImages}
          isLoadingImages={isLoadingImages}
          pendingBatches={pendingBatches}
          selectedImages={selectedImages}
          onSelectionToggle={onSelectionToggle}
          isSelectionMode={isSelectionMode}
          isDeletingSelected={isDeletingSelected}
          favoriteImages={favoriteImages}
          onToggleFavorite={onToggleFavorite}
          onGenerateClick={onGenerateClick}
          showFavorites={showFavorites}
          onToggleShowFavorites={onToggleShowFavorites}
          isImageTextExpanded={isImageTextExpanded}
          onRefreshImages={onRefreshImages}
          onCreatePost={onCreatePost}
          isGeneratingImages={isGeneratingImages}
        />
      )}
      
      {/* Floating delete button */}
      <FloatingDeleteButton
        selectedCount={selectedCount}
        onDelete={onDeleteSelected}
        onClearSelection={onClearSelection}
        setIsDeletingSelected={setIsDeletingSelected}
      />
    </div>
  );
};

export default GalleryDetailContent;
