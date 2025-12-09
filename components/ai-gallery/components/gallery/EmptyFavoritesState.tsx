
import React from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyFavoritesStateProps {
  showFavorites: boolean;
  onToggleShowFavorites: () => void;
  onResetFilter?: () => void;
  totalImages?: number;
}

const EmptyFavoritesState: React.FC<EmptyFavoritesStateProps> = ({
  showFavorites,
  onToggleShowFavorites,
  onResetFilter,
  totalImages
}) => {
  const handleReset = () => {
    if (onResetFilter) {
      onResetFilter();
    } else {
      onToggleShowFavorites();
    }
  };

  return <div>
      {/* Sticky filter container */}
      
      
      {/* Empty state content */}
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <div className="bg-gray-100 rounded-full p-4 mb-6 px-[15px] py-0">
          <Star className="w-8 h-8 text-gray-400" strokeWidth={1.5} />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
        <p className="text-sm text-gray-500 max-w-md mb-6">
          Click the star icon on any image to add it to your favorites
        </p>
        {/* Add the neutral button */}
        <Button variant="outline" onClick={handleReset} className="mt-2 text-black">
          View all images
        </Button>
      </div>
    </div>;
};

export default EmptyFavoritesState;
