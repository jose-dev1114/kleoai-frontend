import React from "react";
import PhotoViewWrapper from "./PhotoViewWrapper";
import GalleryDetailActions from "./GalleryDetailActions";

interface GalleryDetailViewProps {
  images: {url: string, id: string, isFavorite?: boolean}[];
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
  selectedCount: number;
  onDeleteSelected: () => void;
  onClearSelection: () => void;
  setIsDeletingSelected: (value: boolean) => void;  
  isImageTextExpanded?: boolean;
}

const GalleryDetailView: React.FC<GalleryDetailViewProps> = ({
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
  selectedCount,
  onDeleteSelected,
  onClearSelection,
  setIsDeletingSelected,
  isImageTextExpanded = false
}) => {
  return (
    <>
      {/* Image grid display with lower z-index - scrolls underneath */}
      <div className="relative z-30 mt-8">
        <PhotoViewWrapper 
          images={images}
          creationTitle={creationTitle}
          isLoadingImages={isLoadingImages}
          pendingBatches={pendingBatches}
          numImages={numImages}
          imageText={imageText}
          selectedImages={selectedImages}
          onSelectionToggle={onSelectionToggle}
          isSelectionMode={isSelectionMode}
          isDeletingSelected={isDeletingSelected}
          onGenerateClick={onGenerateClick}
          onClearSelection={onClearSelection}
          isImageTextExpanded={isImageTextExpanded}
        />
      </div>
      
      {/* Floating delete button for multi-selection */}
      <GalleryDetailActions
        selectedCount={selectedCount}
        onDelete={onDeleteSelected}
        onClearSelection={onClearSelection}
        setIsDeletingSelected={setIsDeletingSelected}
      />
    </>
  );
};

export default GalleryDetailView;
