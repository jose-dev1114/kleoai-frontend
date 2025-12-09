
import React from "react";
import { Star } from "lucide-react";
import ActionButton from "./ActionButton";
import { useActionLoading } from "../../../hooks/useActionLoadingContext";

interface FavoriteButtonProps {
  index: number;
  isFavorite: boolean;
  isVisible: boolean;
  buttonTransition: string;
  onToggleFavorite?: (index: number) => void;
  isDisabled?: boolean;
}

const FavoriteButton: React.FC<FavoriteButtonProps> = ({
  index,
  isFavorite,
  isVisible,
  buttonTransition,
  onToggleFavorite,
  isDisabled = false
}) => {
  const { isImageActionLoading } = useActionLoading();
  
  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Only allow click if no action is loading for this specific image
    if (!isImageActionLoading(index)) {
      if (onToggleFavorite) {
        onToggleFavorite(index);
      }
    }
  };

  return (
    <ActionButton
      onClick={handleFavoriteClick}
      isLoading={false} // Never show loading state for favorite button
      isDisabled={isDisabled} // Pass disabled state
      icon={<Star size={16} fill={isFavorite ? "#f723f7" : "none"} color={isFavorite ? "#f723f7" : "white"} />}
      className={`absolute bottom-2 right-12 z-20 h-8 w-8 border-none ${buttonTransition} ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      testId="favorite-button"
    />
  );
};

export default FavoriteButton;
