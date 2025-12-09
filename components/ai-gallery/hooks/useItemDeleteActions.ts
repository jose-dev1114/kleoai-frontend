import { useState } from "react";
import { toast } from "sonner";
import { StyleSchemaExtended } from "@/utils/api.types";
import { deleteStyle } from "@/utils/api.service";

export const useItemDeleteActions = (
  setDisplayedItems: React.Dispatch<React.SetStateAction<StyleSchemaExtended[]>>,
  allItems: StyleSchemaExtended[],
  setAllItems: React.Dispatch<React.SetStateAction<StyleSchemaExtended[]>>,
  selectedItems: string[],
  setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>,
  refreshStyleSchemas?: () => Promise<void>
) => {
  const [isDeletingInProgress, setIsDeletingInProgress] = useState(false);
  const [isDeleteConfirmActive, setIsDeleteConfirmActive] = useState(false);

  // Handle deletion of selected items
  const handleDeleteSelected = async () => {
    if (selectedItems.length === 0) return;
    
    setIsDeletingInProgress(true);
    
    try {
      // Delete all selected items via API
      await Promise.all(selectedItems.map(id => deleteStyle(id)));
      
      // Refresh the list from API after successful deletion
      if (refreshStyleSchemas) {
        await refreshStyleSchemas();
      } else {
        // Fallback: update local state if refresh function not provided
        setAllItems(prevItems => 
          prevItems.filter(item => !selectedItems.includes(item.id))
        );
        setDisplayedItems(prevItems => 
          prevItems.filter(item => !selectedItems.includes(item.id))
        );
      }
      
      const count = selectedItems.length;
      setSelectedItems([]);
      toast.success(`${count} style${count > 1 ? 's' : ''} deleted successfully`);
    } catch (error) {
      console.error("Failed to delete items:", error);
      toast.error("Failed to delete some items");
    } finally {
      setIsDeletingInProgress(false);
    }
  };

  // Handle deletion of a single item
  const handleDelete = async (id: string) => {
    try {
      await deleteStyle(id);
      
      // Refresh the list from API after successful deletion
      if (refreshStyleSchemas) {
        await refreshStyleSchemas();
      } else {
        // Fallback: update local state if refresh function not provided
        setAllItems(prevItems => 
          prevItems.filter(item => item.id !== id)
        );
        setDisplayedItems(prevItems => 
          prevItems.filter(item => item.id !== id)
        );
      }
      
      toast.success("Style deleted successfully");
    } catch (error) {
      console.error("Failed to delete item:", error);
      toast.error("Failed to delete item");
    }
    setIsDeleteConfirmActive(false);
  };

  return {
    isDeletingInProgress,
    isDeleteConfirmActive,
    setIsDeleteConfirmActive,
    handleDeleteSelected,
    handleDelete
  };
};
