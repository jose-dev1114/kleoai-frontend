
import React from "react";
import FloatingDeleteButton from "../FloatingDeleteButton";

interface GalleryDetailActionsProps {
  selectedCount: number;
  onDelete: () => void;
  onClearSelection: () => void;
  setIsDeletingSelected: (value: boolean) => void;
}

const GalleryDetailActions: React.FC<GalleryDetailActionsProps> = ({
  selectedCount,
  onDelete,
  onClearSelection,
  setIsDeletingSelected
}) => {
  return (
    <FloatingDeleteButton 
      selectedCount={selectedCount}
      onDelete={onDelete}
      onClearSelection={onClearSelection}
      setIsDeletingSelected={setIsDeletingSelected}
    />
  );
};

export default GalleryDetailActions;
