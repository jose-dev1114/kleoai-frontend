import { useState } from "react";
import { StyleSchemaExtended } from "@/utils/api.types";
import { galleryItems as globalGalleryItems } from "../data/galleryData";
import { updateStyle } from "@/utils/api.service";

export const useItemTitleActions = (
  setDisplayedItems: React.Dispatch<React.SetStateAction<StyleSchemaExtended[]>>,
  allItems: StyleSchemaExtended[],
  setAllItems: React.Dispatch<React.SetStateAction<StyleSchemaExtended[]>>,
  refreshStyleSchemas?: () => Promise<void>
) => {
  const [isSavingInProgress, setIsSavingInProgress] = useState(false);

  // Handle title update with saving state management
  const handleTitleUpdate = async (id: string, newTitle: string) => {
    if (newTitle.trim() === '') return;
    
    setIsSavingInProgress(true);
    
    try {
      // Update the style via API
      await updateStyle(id, { name: newTitle });
      
      // If refresh function is provided, refresh the data from API
      if (refreshStyleSchemas) {
        await refreshStyleSchemas();
      } else {
        // Fallback: Update local state arrays if no refresh function
        setAllItems(prevItems => 
          prevItems.map(item => 
            item.id === id ? { ...item, name: newTitle } : item
          )
        );
        
        setDisplayedItems(prevItems => 
          prevItems.map(item => 
            item.id === id ? { ...item, name: newTitle } : item
          )
        );
        
        // Update the global gallery items array
        const updatedGlobalItems = globalGalleryItems.map(item => 
          item.id === id ? { ...item, title: newTitle } : item
        );
        
        Object.assign(globalGalleryItems, updatedGlobalItems);
      }
    } catch (error) {
      console.error("Failed to update style:", error);
      // Could add error handling/notification here
    } finally {
      setIsSavingInProgress(false);
    }
  };

  return {
    isSavingInProgress,
    handleTitleUpdate
  };
};
