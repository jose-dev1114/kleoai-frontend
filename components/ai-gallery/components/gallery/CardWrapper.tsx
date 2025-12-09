import React from "react";
 
import CardContent from "./CardContent";
import Link from "next/link";

interface CardWrapperProps {
  id: string;
  isLoading: boolean;
  isEditing: boolean;
  isSelectionMode: boolean;
  isDeletingSelected: boolean;
  isSaving: boolean;
  isSavingInProgress: boolean;
  isCardDisabled: boolean;
  isCardInteractive: boolean;
  handleSelectionClick: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}

const CardWrapper: React.FC<CardWrapperProps> = ({
  id,
  isLoading,
  isEditing,
  isSelectionMode,
  isDeletingSelected,
  isSaving,
  isSavingInProgress,
  isCardDisabled,
  isCardInteractive,
  handleSelectionClick,
  children
}) => {  
  
  if (!isLoading && !isEditing ) {
    return (
      <Link 
        href={`/ai-gallery/${id}`} 
        className={`block ${isSaving || isSavingInProgress || isDeletingSelected || isCardDisabled ? 'cursor-default' : ''}`}
        tabIndex={-1}
      >
        {children}
      </Link>
    );
  }
  
  return (
    <div 
      onClick={isSelectionMode && !isDeletingSelected && !isCardDisabled ? handleSelectionClick : undefined} 
      className={`cursor-${isDeletingSelected || isCardDisabled ? 'default' : 'pointer'}`}
    >
      {children}
    </div>
  );
};

export default CardWrapper;
