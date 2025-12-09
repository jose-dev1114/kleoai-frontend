import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ImageCountSelectorProps {
  value: string;
  onChange: (value: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}

const ImageCountSelector: React.FC<ImageCountSelectorProps> = ({ value, onChange, open, onOpenChange, disabled = false }) => {
  return (
    <Select 
      value={value} 
      onValueChange={onChange}
      open={open}
      onOpenChange={onOpenChange}
      disabled={disabled}
    >
      <SelectTrigger 
        className={`w-[130px] h-8 bg-white border-gray-200 shadow-sm hover:border-gray-300 transition-all text-xs cursor-pointer focus:ring-0 focus:ring-offset-0 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none focus-visible:outline-none select-none ${
          disabled 
            ? 'opacity-50 cursor-not-allowed' 
            : 'cursor-pointer'
        } ${open ? 'cursor-pointer' : ''}`}
        style={{ outline: 'none' }}
        data-images-selector
        tabIndex={disabled ? -1 : 5}
        disabled={disabled}
      >
        <SelectValue placeholder="2 Images" />
      </SelectTrigger>
      <SelectContent className="bg-white w-[130px] select-none z-50" style={{ outline: 'none' }}>
        <SelectItem 
          value="1" 
          className="text-xs cursor-pointer select-none hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none focus-visible:outline-none"
          style={{ outline: 'none' }}
        >
          1 Image
        </SelectItem>
        <SelectItem 
          value="2" 
          className="text-xs cursor-pointer select-none hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none focus-visible:outline-none"
          style={{ outline: 'none' }}
        >
          2 Images
        </SelectItem>
        <SelectItem 
          value="3" 
          className="text-xs cursor-pointer select-none hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none focus-visible:outline-none"
          style={{ outline: 'none' }}
        >
          3 Images
        </SelectItem>
        <SelectItem 
          value="4" 
          className="text-xs cursor-pointer select-none hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none focus-visible:outline-none"
          style={{ outline: 'none' }}
        >
          4 Images
        </SelectItem>
  
      </SelectContent>
    </Select>
  );
};

export default ImageCountSelector;