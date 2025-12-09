
import React from "react";
import { Checkbox } from "@/components/ui/checkbox";

interface FavoritesFilterProps {
  showFavorites: boolean;
  onToggleShowFavorites: () => void;
  disabled?: boolean;
  favoriteCount?: number;
  isDisabled?: boolean;
}

const FavoritesFilter: React.FC<FavoritesFilterProps> = ({
  showFavorites,
  onToggleShowFavorites,
  disabled = false,
  isDisabled,
  favoriteCount
}) => {
  // Use either disabled or isDisabled prop (for backward compatibility)
  const isDisabledFinal = disabled || isDisabled;
  
  return (
    <div className="flex items-center space-x-2 px-0 py-[10px] z-56">
      <Checkbox 
        id="show-favorites" 
        checked={showFavorites} 
        onCheckedChange={onToggleShowFavorites}
        disabled={isDisabledFinal}
        className="text-neutral-600 border-neutral-400"
        isWeird
      />
      <label 
        htmlFor="show-favorites" 
        className={`text-sm font-medium text-neutral-600 ${isDisabledFinal ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
      >
        Show favorites only
      </label>
    </div>
  );
};

export default FavoritesFilter;
