import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface QualitySelectorProps {
  value: string;
  onChange: (value: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}

const QualitySelector: React.FC<QualitySelectorProps> = ({ value, onChange, open, onOpenChange, disabled = false }) => {
  return (
    <Select 
      value={value} 
      onValueChange={onChange}
      open={open}
      onOpenChange={onOpenChange}
      disabled={disabled}
    >
      <SelectTrigger 
        className={`w-[130px] h-8 bg-white border-gray-200 shadow-sm hover:border-gray-300 transition-all text-xs flex justify-between cursor-pointer focus:ring-0 focus:ring-offset-0 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none focus-visible:outline-none select-none ${
          disabled 
            ? 'opacity-50 cursor-not-allowed' 
            : 'cursor-pointer'
        } ${open ? 'cursor-pointer' : ''}`}
        style={{ outline: 'none' }}
        data-quality-selector
        tabIndex={disabled ? -1 : 6}
        disabled={disabled}
      >
        <SelectValue placeholder="Ultra Quality" />
      </SelectTrigger>
      <SelectContent className="bg-white w-[130px] select-none z-50 border-gray-200" style={{ outline: 'none' }}>
        <SelectItem 
          value="high" 
          className="text-xs cursor-pointer select-none hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none focus-visible:outline-none"
          style={{ outline: 'none' }}
        >
          High Quality
        </SelectItem>
        <SelectItem 
          value="ultra" 
          className="text-xs cursor-pointer select-none hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none focus-visible:outline-none"
          style={{ outline: 'none' }}
        >
          Ultra Quality
        </SelectItem>
      </SelectContent>
    </Select>
  );
};

export default QualitySelector;