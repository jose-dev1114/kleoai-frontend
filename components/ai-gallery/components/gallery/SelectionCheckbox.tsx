
import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Check } from "lucide-react";

interface SelectionCheckboxProps {
  isSelected: boolean;
  isHovering: boolean;
  onClick: (e: React.MouseEvent) => void;
  isDisabled?: boolean;
}

const SelectionCheckbox: React.FC<SelectionCheckboxProps> = ({ 
  isSelected,
  isHovering,
  onClick,
  isDisabled = false
}) => {
  const handleClick = (e: React.MouseEvent) => {
    if (!isDisabled) {
      onClick(e);
    }
  };
  
  return (
    <div 
      className={`rounded h-8 w-8 flex items-center justify-center ${
        !isDisabled ? 'cursor-pointer' : 'cursor-default'
      } border ${
        isSelected 
          ? `bg-[#ea384c] border-2 border-white ${isDisabled ? 'opacity-40' : ''}` 
          : `bg-[#f1f1f1] border-gray-300 ${isDisabled ? 'opacity-40' : ''}`
      }`}
      onClick={handleClick}
    >
      {isSelected && <Check size={16} color="white" strokeWidth={3} />}
    </div>
  );
};

export default SelectionCheckbox;
