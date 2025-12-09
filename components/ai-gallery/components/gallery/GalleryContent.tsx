import React from "react";
import GallerySkeletons from "./GallerySkeletons";
import GalleryImages from "./GalleryImages";
import SkeletonLoaders from "./SkeletonLoaders";
import LoadingMoreIndicator from "./LoadingMoreIndicator";

interface GalleryContentProps {
  images: {url: string, id: string, isFavorite?: boolean}[];
  displayedImages: {url: string, id: string, isFavorite?: boolean}[];
  creationTitle: string;
  pendingBatches: Array<{
    id: string;
    count: number;
    progress: number;
    status: 'pending' | 'generating' | 'completed' | 'error';
    startTime?: number;
  }>;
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
  showSkeletonLoaders: boolean;
  numImages: number;
  loadingMore: boolean;
  newlyGenerated: string[];
  onRefreshImages: () => Promise<void>;
  onCreatePost?: (date?: Date, uploadedImage?: any) => Promise<void>;
  isGeneratingImages?: boolean;
}

const GalleryContent: React.FC<GalleryContentProps> = ({
  images,
  displayedImages,
  creationTitle,
  pendingBatches,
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
  showSkeletonLoaders,
  numImages,
  loadingMore,
  newlyGenerated,
  onRefreshImages,
  onCreatePost,
  isGeneratingImages = false,
}) => {
  return (
    <>
      {/* Always show skeleton loaders for pending batches at the top */}
      {pendingBatches.length > 0 && !showFavorites && (
        <GallerySkeletons
          pendingBatches={pendingBatches}
          showSkeletonLoaders={showSkeletonLoaders}
          showFavorites={showFavorites}
          numImages={numImages}
          imageCount={images.length}
        />
      )}
      
      {/* Always show existing images - they should remain visible during loading and after */}
      {images.length > 0 && (
        <GalleryImages
          images={images}
          displayedImages={displayedImages}
          creationTitle={creationTitle}
          showFavorites={showFavorites}
          favoriteImages={favoriteImages}
          hoveredIndex={hoveredIndex}
          handleMouseEnter={handleMouseEnter}
          handleMouseLeave={handleMouseLeave}
          isSelectionMode={isSelectionMode}
          isDeletingSelected={isDeletingSelected}
          selectedImages={selectedImages}
          onSelectionToggle={onSelectionToggle}
          enablePhotoView={enablePhotoView}
          shouldShowText={shouldShowText}
          imageText={imageText}
          onToggleFavorite={onToggleFavorite}
          newlyGenerated={newlyGenerated}
          onRefreshImages={onRefreshImages}
          onCreatePost={onCreatePost}
          isGeneratingImages={isGeneratingImages}
        />
      )}
      
      {/* Show initial skeleton loaders only when there are no images and no pending batches */}
      {showSkeletonLoaders && !showFavorites && pendingBatches.length === 0 && images.length === 0 && (
        <SkeletonLoaders count={numImages} isInitialLoading={true} isGenerating={false} />
      )}
      
      {/* Loading more indicator */}
      {loadingMore && <LoadingMoreIndicator />}
    </>
  );
};

export default GalleryContent;
