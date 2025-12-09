import React, { useRef, memo } from "react";
import { useGalleryCard } from "./gallery/useGalleryCard";
import { useActionLoading } from "../hooks/useActionLoadingContext";
import { useCardDisplayAnimation } from "../hooks/useCardDisplayAnimation";
import { useClickOutside } from "../hooks/useClickOutside";
import CardContent from "./gallery/CardContent";
import CardWrapper from "./gallery/CardWrapper";
import CardImages from "./gallery/CardImages";
import { ImageStyle as ImageType } from "@/utils/api.types";

interface GalleryCardProps {
  id: string;
  title: string;
  emoji?: string;
  isLoading?: boolean;
  onTitleUpdate?: (id: string, newTitle: string) => void;
  onDelete?: (id: string) => void;
  isSavingInProgress?: boolean;
  isDeleteConfirmActive?: boolean;
  setIsDeleteConfirmActive?: (isActive: boolean) => void;
  isSelected?: boolean;
  onSelectionToggle?: (id: string) => void;
  isSelectionMode?: boolean;
  isDeletingSelected?: boolean;
  images?: ImageType[];
}

// Memoized card images to prevent re-renders
const MemoizedCardImages = memo(CardImages);

const GalleryCard: React.FC<GalleryCardProps> = ({ 
  id, 
  title, 
  emoji,
  isLoading = false,
  onTitleUpdate,
  onDelete,
  isSavingInProgress = false,
  isDeleteConfirmActive = false,
  setIsDeleteConfirmActive,
  isSelected = false,
  onSelectionToggle,
  isSelectionMode = false,
  isDeletingSelected = false,
  images
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { isActionLoading } = useActionLoading();
  const { displayState } = useCardDisplayAnimation(isLoading);
  
  const {
    isHovering,
    isEditing,
    editedTitle,
    isDeleting,
    isSaving,
    action,
    handleEditClick,
    handleDeleteClick,
    handleSaveClick,
    handleCancelClick,
    handleInputChange,
    handleKeyDown,
    handleMouseEnter,
    handleMouseLeave
  } = useGalleryCard({ 
    id, 
    title, 
    onTitleUpdate, 
    onDelete,
    isDeleteConfirmActive,
    setIsDeleteConfirmActive
  });

  // Use the click outside hook
  useClickOutside(
    cardRef, 
    isEditing, 
    (event: MouseEvent) => {
      handleSaveClick(event as unknown as React.MouseEvent);
    }
  );

  // Handle selection toggle
  const handleSelectionClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onSelectionToggle && !isDeletingSelected) {
      onSelectionToggle(id);
    }
  };

  // Determine if the card should be disabled based on global action loading
  const isCardDisabled = isActionLoading;
  
  // Only allow hover effects when no action is loading globally
  const handleCardMouseEnter = () => {
    if (!isSavingInProgress && !isSaving && !isDeletingSelected && !isActionLoading) {
      handleMouseEnter();
    }
  };

  const handleCardMouseLeave = () => {
    if (!isSavingInProgress && !isSaving && !isDeletingSelected && !isActionLoading) {
      handleMouseLeave();
    }
  };

  const isCardInteractive = !(isSavingInProgress || isSaving || isDeletingSelected || (isDeleteConfirmActive && !isDeleting) || isCardDisabled);
  
  return (
    <div 
      ref={cardRef}
      className={`group ${!isLoading && displayState === 'visible' ? 'animate-fade-in' : isLoading ? 'opacity-100' : 'opacity-0'} ${isCardInteractive ? '' : 'pointer-events-none'} ${isDeleting || (isSelected && !isDeletingSelected) ? 'pointer-events-auto' : ''} relative ${isDeletingSelected ? 'grayscale' : ''}`}
      onMouseEnter={!isSavingInProgress && !isSaving && !isDeletingSelected && !isCardDisabled ? handleCardMouseEnter : undefined}
      onMouseLeave={!isSavingInProgress && !isSaving && !isDeletingSelected && !isCardDisabled ? handleCardMouseLeave : undefined}
    >
      <div className={`flex flex-col ${isEditing || isDeleting || (isSelectionMode && !isDeletingSelected) ? 'pointer-events-auto' : ''}`}>
        <CardWrapper
          id={id}
          isLoading={isLoading}
          isEditing={isEditing}
          isSelectionMode={isSelectionMode}
          isDeletingSelected={isDeletingSelected}
          isSaving={isSaving}
          isSavingInProgress={isSavingInProgress}
          isCardDisabled={isCardDisabled}
          isCardInteractive={isCardInteractive}
          handleSelectionClick={handleSelectionClick}
        >
          <CardContent
            id={id}
            title={title}
            emoji={emoji}
            isLoading={isLoading}
            isHovering={isHovering}
            isEditing={isEditing}
            editedTitle={editedTitle}
            isDeleting={isDeleting}
            isSaving={isSaving}
            action={action}
            isSelected={isSelected}
            isSelectionMode={isSelectionMode}
            isDeletingSelected={isDeletingSelected}
            isSavingInProgress={isSavingInProgress}
            isCardDisabled={isCardDisabled}
            handleEditClick={handleEditClick}
            handleDeleteClick={handleDeleteClick}
            handleSelectionClick={handleSelectionClick}
            handleInputChange={handleInputChange}
            handleKeyDown={handleKeyDown}
            images={images} // Pass images prop to CardContent
          />
        </CardWrapper>
      </div>
    </div>
  );
};

export default GalleryCard;
