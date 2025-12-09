import React, { useRef, useEffect, useState } from "react";
import { useActionLoading, ActionLoadingProvider } from "../../hooks/useActionLoadingContext";

// Components
import GridContainer from "./GridContainer";
import StickyFilterContainer from "./StickyFilterContainer";
import FavoritesFilter from "./FavoritesFilter";
import GalleryEmptyStates from "./GalleryEmptyStates";
import GalleryContent from "./GalleryContent";

// Custom hook
import { useGalleryImageGrid } from "../../hooks/useGalleryImageGrid";
import { Skeleton } from "@/components/ui/skeleton";

interface GalleryImageGridProps {
  images: {url: string, id: string, isFavorite?: boolean}[]; 
  creationTitle?: string;
  isLoadingImages: boolean;
  isLoadingNewImages?: boolean;
  numImages?: number;
  imageText?: {
    headline?: string;
    tagline?: string;
    cta?: string;
    includeHeadline?: boolean;
    includeTagline?: boolean;
    includeCta?: boolean;
  };
  pendingBatches?: Array<{
    id: string;
    count: number;
    progress: number;
    status: 'pending' | 'generating' | 'completed' | 'error';
    startTime?: number;
  }>;
  selectedImages?: string[];
  onSelectionToggle?: (id: string) => void;
  isSelectionMode?: boolean;
  isDeletingSelected?: boolean;
  onGenerateClick?: () => void;
  enablePhotoView?: boolean;
  favoriteImages?: string[];
  onToggleFavorite?: (id: string) => void;
  showFavorites?: boolean;
  onToggleShowFavorites?: () => void;
  resetFavoritesFilter?: () => void; 
  hasMore?: boolean;
  loadMoreItems?: () => void;
  loadingMore?: boolean;
  isImageTextExpanded?: boolean;
  onRefreshImages?: () => Promise<void>;
  onCreatePost?: (date?: Date, uploadedImage?: any) => Promise<void>;
  isGeneratingImages?: boolean;
}

const GalleryImageGrid: React.FC<GalleryImageGridProps> = ({ 
  images, 
  creationTitle = "", 
  isLoadingImages,
  isLoadingNewImages = false,
  numImages = 4,
  imageText,
  pendingBatches = [],
  selectedImages = [],
  onSelectionToggle = () => {},
  isSelectionMode = false,
  isDeletingSelected = false,
  onGenerateClick = () => {},
  enablePhotoView = false,
  favoriteImages = [],
  onToggleFavorite = () => {},
  showFavorites = false,
  onToggleShowFavorites = () => {},
  resetFavoritesFilter = () => {},
  hasMore = false,
  loadMoreItems = () => {},
  loadingMore = false,
  isImageTextExpanded = false,
  onRefreshImages = () => Promise.resolve(),
  onCreatePost,
  isGeneratingImages = false
}) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const { isActionLoading } = useActionLoading();
  
  // State to track indices of newly added images
  const [prevImageCount, setPrevImageCount] = useState<number>(images.length);
  
  const {
    hoveredIndex,
    showSkeletonLoaders,
    handleMouseEnter,
    handleMouseLeave,
    newlyGenerated,
    markNewlyGenerated
  } = useGalleryImageGrid(isLoadingImages, hasMore, loadMoreItems, loadingMore, gridRef);
  // Effect to detect newly added images and mark them for animation
  useEffect(() => {
    if (!isLoadingImages && images.length > prevImageCount) {
      // Calculate which images are new (at the beginning of the array)
      const newIndices = Array.from({ length: images.length - prevImageCount }, (_, i) => i.toString());
      
      // Mark these images as newly generated for animation
      if (newIndices.length > 0) {
        markNewlyGenerated(newIndices);
      }
    }
    
    // Update the previous count
    setPrevImageCount(images.length);
  }, [images.length, isLoadingImages, prevImageCount, markNewlyGenerated]);
  
  // Check if any text should be displayed
  const shouldShowText: any = imageText && (
    (imageText.headline && !imageText.includeHeadline === false) || 
    (imageText.tagline && !imageText.includeTagline === false) || 
    (imageText.cta && !imageText.includeCta === false)
  );
  
  // Filter images based on showFavorites
  const displayedImages = showFavorites
    ? images.filter((image) => image.isFavorite === true)
    : images;
  
  // Check if we should show empty states
  const showEmptyState = !showSkeletonLoaders && images.length === 0 && pendingBatches.length === 0;
  
  // Modified to show empty favorites state even when images are loading
  const showEmptyFavorites = showFavorites && displayedImages.length === 0;
  
  // Handle generate click with favorites reset
  const handleGenerateClick = () => {
    // Reset favorites filter if it's active
    if (showFavorites) {
      resetFavoritesFilter();
    }
    
    // Call the original onGenerateClick if provided
    if (onGenerateClick) {
      onGenerateClick();
    }
  };
 
  return (
    <ActionLoadingProvider>
      <StickyFilterContainer isImageTextExpanded={isImageTextExpanded}>
        <FavoritesFilter
          showFavorites={showFavorites}
          onToggleShowFavorites={onToggleShowFavorites}
          disabled={isActionLoading}
          favoriteCount={favoriteImages.length}
        />
      </StickyFilterContainer>

      <GalleryEmptyStates
        showEmptyState={showEmptyState}
        showEmptyFavorites={showEmptyFavorites}
        onGenerateClick={handleGenerateClick}
        showFavorites={showFavorites}
        onToggleShowFavorites={onToggleShowFavorites}
        isDeletingSelected={isDeletingSelected}
        totalImages={images.length}
        isLoadingImages={showSkeletonLoaders}
      />

      {!showEmptyState && !showEmptyFavorites && (
        <GridContainer ref={gridRef}>
          <GalleryContent
            images={images}
            displayedImages={displayedImages}
            creationTitle={creationTitle}
            pendingBatches={pendingBatches}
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
            showSkeletonLoaders={showSkeletonLoaders}
            numImages={numImages}
            loadingMore={loadingMore}
            newlyGenerated={newlyGenerated}
            onRefreshImages={onRefreshImages}
            onCreatePost={onCreatePost}
            isGeneratingImages={isGeneratingImages}
          />
        </GridContainer>
      )}
    </ActionLoadingProvider>
  );
};

export default GalleryImageGrid;
