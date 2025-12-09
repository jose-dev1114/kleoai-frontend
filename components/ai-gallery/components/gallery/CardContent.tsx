import React from "react";
import CardTitle from "./CardTitle";
import CardBody from "./CardBody";
import SelectionCheckboxArea from "./SelectionCheckboxArea";
import CardHoverControls from "./CardHoverControls";
import { ImageStyle } from "@/utils/api.types";

interface CardContentProps {
  id: string;
  title: string;
  emoji?: string;
  isLoading: boolean;
  isHovering: boolean;
  isEditing: boolean;
  editedTitle: string;
  isDeleting: boolean;
  isSaving: boolean;
  action: "delete" | "save";
  isSelected: boolean;
  isSelectionMode: boolean;
  isDeletingSelected: boolean;
  isSavingInProgress: boolean;
  isCardDisabled: boolean;
  images?: ImageStyle[];
  handleEditClick: (e: React.MouseEvent) => void;
  handleDeleteClick: (e: React.MouseEvent) => void;
  handleSelectionClick: (e: React.MouseEvent) => void;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleKeyDown: (e: React.KeyboardEvent) => void;
}

const CardContent: React.FC<CardContentProps> = ({
  id,
  title,
  emoji,
  isLoading,
  isHovering,
  isEditing,
  editedTitle,
  isDeleting,
  isSaving,
  action,
  isSelected,
  isSelectionMode,
  isDeletingSelected,
  isSavingInProgress,
  isCardDisabled,
  images,
  handleEditClick,
  handleDeleteClick,
  handleSelectionClick,
  handleInputChange,
  handleKeyDown,
}) => {
  return (
    <>
      {/* Selection checkbox area */}
      <SelectionCheckboxArea 
        isLoading={isLoading}
        isHovering={isHovering}
        isSelectionMode={isSelectionMode}
        isDeletingSelected={isDeletingSelected}
        isSelected={isSelected}
        handleSelectionClick={handleSelectionClick}
      />

      {/* Hover controls area */}
      <CardHoverControls 
        isLoading={isLoading}
        isSelectionMode={isSelectionMode}
        isDeletingSelected={isDeletingSelected}
        isHovering={isHovering}
        isSaving={isSaving}
        isEditing={isEditing}
        isDeleting={isDeleting}
        action={action}
        handleEditClick={handleEditClick}
        handleDeleteClick={handleDeleteClick}
      />

      {/* Card body with images */}
      <CardBody 
        id={id}
        isLoading={isLoading}
        isSelected={isSelected}
        isSaving={isSaving}
        isDeletingSelected={isDeletingSelected}
        isCardDisabled={isCardDisabled}
        images={images} // Pass images prop to CardBody
      />
      
      {/* Title section */}
      <div className={`mt-2 ${isSaving || isDeletingSelected || isCardDisabled ? 'opacity-50' : 'opacity-100'} transition-opacity duration-200`} onClick={(e) => {
        if (!isEditing) {
          return;
        }
        e.stopPropagation();
      }}>
        <CardTitle 
          title={title}
          emoji={emoji}
          isLoading={isLoading}
          isEditing={isEditing}
          editedTitle={editedTitle}
          onInputChange={handleInputChange}
          onKeyDown={handleKeyDown}
          id={id}
        />
      </div>
    </>
  );
};

export default CardContent;
