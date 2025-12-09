
import React from "react";
import HoverControls from "./HoverControls";

interface CardHoverControlsProps {
  isLoading: boolean;
  isSelectionMode: boolean;
  isDeletingSelected: boolean;
  isHovering: boolean;
  isSaving: boolean;
  isEditing: boolean;
  isDeleting: boolean;
  action: "delete" | "save";
  handleEditClick: (e: React.MouseEvent) => void;
  handleDeleteClick: (e: React.MouseEvent) => void;
}

const CardHoverControls: React.FC<CardHoverControlsProps> = ({
  isLoading,
  isSelectionMode,
  isDeletingSelected,
  isHovering,
  isSaving,
  isEditing,
  isDeleting,
  action,
  handleEditClick,
  handleDeleteClick
}) => {
  if (isLoading || isSelectionMode || isDeletingSelected) return null;
  
  return (
    <div className={`absolute top-2 right-2 z-20 transition-opacity duration-200 ${isHovering || isSaving || isEditing || isDeleting ? 'opacity-100' : 'opacity-0'}`}>
      <HoverControls 
        isDeleting={isDeleting}
        onEdit={isSaving ? undefined : handleEditClick}
        onDelete={isSaving ? undefined : handleDeleteClick}
        isSaving={isSaving}
        action={action}
        isEditing={isEditing}
      />
    </div>
  );
};

export default CardHoverControls;
