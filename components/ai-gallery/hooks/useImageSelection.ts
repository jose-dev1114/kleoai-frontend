import { useState } from "react";
import { toast } from "sonner";
import { useSelectionMode } from "../hooks/useSelectionMode";
import { deleteStyleImage } from "@/utils/api.service";

export const useImageSelection = (
  images: {url: string, id: string}[], 
  setImages: React.Dispatch<React.SetStateAction<{url: string, id: string}[]>>,
  refreshImages?: () => Promise<void>
) => {
  const [isDeletingSelected, setIsDeletingSelected] = useState(false);
  
  const { 
    selectedItems: selectedImages, 
    isSelectionMode, 
    handleSelectionToggle, 
    handleClearSelection,
    setSelectedItems: setSelectedImages
  } = useSelectionMode();

  // Handle deletion of selected images
  const handleDeleteSelectedImages = async () => {
    if (selectedImages.length === 0) return;
    
    setIsDeletingSelected(true);
    
    try {
      // Get the actual image IDs from the selected indices
      const selectedImageIds = selectedImages.map(index => {
        const imageIndex = parseInt(index);
        return images[imageIndex]?.id;
      }).filter(Boolean);

      // Call API to delete each image
      await Promise.all(
        selectedImageIds.map(imageId => deleteStyleImage(imageId))
      );

      // Refresh images from API if refresh function is provided
      if (refreshImages) {
        await refreshImages();
      } else {
        // Fallback: Remove selected images from local state
        setImages(prevImages => 
          prevImages.filter((_, index) => !selectedImages.includes(index.toString()))
        );
      }
      
      // Show success toast
      const count = selectedImages.length;
      toast.success(`${count} ${count > 1 ? 'images' : 'image'} deleted successfully`);
      
      // Reset selection
      setSelectedImages([]);
      
    } catch (error) {
      console.error("Error deleting images:", error);
      toast.error("Failed to delete images. Please try again.");
    } finally {
      setIsDeletingSelected(false);
    }
  };

  return {
    selectedImages,
    isSelectionMode,
    handleSelectionToggle,
    handleClearSelection,
    isDeletingSelected,
    setIsDeletingSelected,
    handleDeleteSelectedImages
  };
};
