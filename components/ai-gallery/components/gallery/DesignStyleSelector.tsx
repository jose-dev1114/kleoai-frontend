import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import AutoIcon from "@/icons/design-style-selector/auto-star.svg"; 
import GeneralIcon from "@/icons/design-style-selector/general.svg";
import DesignIcon from "@/icons/design-style-selector/design.svg";
import RealisticIcon from "@/icons/design-style-selector/gallery.svg";

interface DesignStyleSelectorProps {
  value: string;
  onChange: (value: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}

const designStyleOptions = [
  { 
    value: "AUTO", 
    icon: <AutoIcon />, 
    label: "Auto",
    tooltip: "chooses the optimal style based on your prompt."
  },
  { 
    value: "REALISTIC", 
    icon: <RealisticIcon />, 
    label: "Realistic",
    tooltip: "creates lifelike photography with authentic colors, textures and lighting."
  },
  { 
    value: "GENERAL", 
    icon: <GeneralIcon />, 
    label: "General",
    tooltip: "is a flexible style suitable for most uses, including artistic and abstract work."
  },
  { 
    value: "DESIGN", 
    icon: <DesignIcon />, 
    label: "Design",
    tooltip: "is ideal for vector-style art like logo, t-shirts, and more."
  },
];

const DesignStyleSelector: React.FC<DesignStyleSelectorProps> = ({ 
  value, 
  onChange, 
  open, 
  onOpenChange, 
  disabled = false 
}) => {
  const selectedOption = designStyleOptions.find(option => option.value === value);

  return (
    <TooltipProvider>
      <Select 
        value={value} 
        onValueChange={onChange}
        open={open}
        onOpenChange={onOpenChange}
        disabled={disabled}
      >
        <SelectTrigger 
          className={`w-[140px] h-8 bg-white border-gray-200 shadow-sm hover:border-gray-300 transition-all text-xs flex justify-between cursor-pointer focus:ring-0 focus:ring-offset-0 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none focus-visible:outline-none select-none ${
            disabled 
              ? 'opacity-50 cursor-not-allowed' 
              : 'cursor-pointer'
          } ${open ? 'cursor-pointer' : ''}`}
          style={{ outline: 'none' }}
          data-design-style-selector
          tabIndex={disabled ? -1 : 8}
          disabled={disabled}
        >
          <div className="flex items-center gap-2">
     
            <SelectValue placeholder="Auto Style" />
          </div>
        </SelectTrigger>
        <SelectContent className="bg-white w-[140px] select-none z-50 border-gray-200" style={{ outline: 'none' }}>
          {designStyleOptions.map((option) => (
            <Tooltip key={option.value} delayDuration={700}>
              <TooltipTrigger asChild>
                <div className="w-full">
                  <SelectItem 
                    value={option.value} 
                    className="text-xs cursor-pointer select-none hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none focus-visible:outline-none"
                    style={{ outline: 'none' }}
                    onFocus={(e) => e.preventDefault()}
                  >
                    <div className="flex items-center gap-2">
                      <span> {option.icon} </span>
                      <span>{option.label}</span>
                    </div>
                  </SelectItem>
                </div>
              </TooltipTrigger>
              <TooltipContent 
                side="right" 
                className="bg-gray-800 text-white text-xs max-w-[200px] z-[60]"
                onPointerDownOutside={(e) => e.preventDefault()}
              >
                <p><strong>{option.label}</strong> {option.tooltip}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </SelectContent>
      </Select>
    </TooltipProvider>
  );
};

export default DesignStyleSelector;
