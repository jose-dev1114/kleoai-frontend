
import React from "react";
import EmptyImageState from "./EmptyImageState";
import EmptyFavoritesState from "./EmptyFavoritesState";

interface GalleryEmptyStatesProps {
  showEmptyState: boolean;
  showEmptyFavorites: boolean;
  onGenerateClick: () => void;
  showFavorites: boolean;
  onToggleShowFavorites: () => void;
  isDeletingSelected?: boolean;
  totalImages?: number;
  isLoadingImages?: boolean;
}

const GalleryEmptyStates: React.FC<GalleryEmptyStatesProps> = ({
  showEmptyState,
  showEmptyFavorites,
  onGenerateClick,
  showFavorites,
  onToggleShowFavorites,
  isDeletingSelected = false,
  totalImages = 0,
  isLoadingImages = false
}) => {

  
  if (showEmptyState) {
    return <EmptyImageState  onGenerateClick={onGenerateClick} disableGenerate={isDeletingSelected} isLoadingImages={isLoadingImages} />;
  }

  if (showEmptyFavorites) {
    return <EmptyFavoritesState 
      showFavorites={showFavorites} 
      onToggleShowFavorites={onToggleShowFavorites}
      totalImages={totalImages}

    />;
  }

  return null;
};

export default GalleryEmptyStates;
