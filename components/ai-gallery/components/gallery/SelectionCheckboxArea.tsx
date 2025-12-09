
import React from "react";
import SelectionCheckbox from "./SelectionCheckbox";

interface SelectionCheckboxAreaProps {
  isLoading: boolean;
  isHovering: boolean;
  isSelectionMode: boolean;
  isDeletingSelected: boolean;
  isSelected: boolean;
  handleSelectionClick: (e: React.MouseEvent) => void;
}

const SelectionCheckboxArea: React.FC<SelectionCheckboxAreaProps> = ({
  isLoading,
  isHovering,
  isSelectionMode,
  isDeletingSelected,
  isSelected,
  handleSelectionClick
}) => {
  if (isLoading) return null;
  
  return (
    <div className={`absolute top-2 left-2 z-20 transition-opacity duration-200 ${(isHovering || isSelectionMode) && !isDeletingSelected ? 'opacity-100' : 'opacity-0'}`}>
      <SelectionCheckbox 
        isSelected={isSelected}
        isHovering={true} 
        onClick={handleSelectionClick}
      />
    </div>
  );
};

export default SelectionCheckboxArea;
