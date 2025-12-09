import { useState } from 'react';
import { toggleStyleImageFavorite } from '@/utils/api.service';
import { toast } from 'sonner';

export const useFavorites = (onFavoriteUpdate?: (imageId: string, isFavorite: boolean) => void) => {
  const [showFavorites, setShowFavorites] = useState<boolean>(false);
  const [isTogglingFavorites, setIsTogglingFavorites] = useState<boolean>(false);
  const [optimisticFavorites, setOptimisticFavorites] = useState<Record<string, boolean>>({});

  const toggleFavorite = async (id: string, currentFavoriteState: boolean) => {
    try {
      setIsTogglingFavorites(true);
      
      // Optimistically update the UI immediately
      const newFavoriteState = !currentFavoriteState;
      setOptimisticFavorites(prev => ({ ...prev, [id]: newFavoriteState }));
      
      // Call the callback immediately for optimistic update
      if (onFavoriteUpdate) {
        onFavoriteUpdate(id, newFavoriteState);
      }
      
      // Call the API endpoint to toggle favorite status
      const response = await toggleStyleImageFavorite(id);
      
      // Clear optimistic state since API call succeeded
      setOptimisticFavorites(prev => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
      
      // If API response differs from optimistic state, update again
      if (response && response.isFavorite !== newFavoriteState && onFavoriteUpdate) {
        onFavoriteUpdate(id, response.isFavorite);
      }
      
      toast.success('Favorite status updated');
    } catch (error) {
      console.error('Error toggling favorite:', error);
      
      // Rollback optimistic update on error
      setOptimisticFavorites(prev => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
      
      if (onFavoriteUpdate) {
        onFavoriteUpdate(id, currentFavoriteState); // Revert to original state
      }
      
      toast.error('Failed to update favorite status');
    } finally {
      setIsTogglingFavorites(false);
    }
  };

  const toggleShowFavorites = () => {
    setShowFavorites(!showFavorites);
  };

  const resetFavoritesFilter = () => {
    setShowFavorites(false);
  };

  // For backward compatibility, we'll derive favoriteImages from the images passed in
  const setFavoriteImages = (favoriteIds: string[]) => {
    // This is now just for initial sync, the real state is in the image objects
    console.log('Setting favorite images from backend:', favoriteIds);
  };

  return {
    favoriteImages: [], // Deprecated - favorites are now in image objects
    showFavorites,
    isTogglingFavorites,
    optimisticFavorites,
    toggleFavorite,
    toggleShowFavorites,
    resetFavoritesFilter,
    setFavoriteImages
  };
};
