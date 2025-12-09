import { useState, useEffect } from "react";
import { GalleryItem } from "../types/gallery";
import { useSelectionMode } from "../hooks/useSelectionMode";
import { useGalleryPagination } from "../hooks/useGalleryPagination";
import { useItemActions } from "../hooks/useItemActions";
import { StyleSchemaExtended } from "@/utils/api.types";

// Re-export the GalleryItem type
export type { GalleryItem } from "../types/gallery";

export const useGallery = (
  externalGalleryItems?: StyleSchemaExtended[],
  refreshStyleSchemas?: () => Promise<void>
) => {
  const [activeTab, setActiveTab] = useState("creations");
  
  // Use external items if provided, otherwise use empty array
  const initialGalleryItems: StyleSchemaExtended[] = externalGalleryItems || [];
  const [allGalleryItems, setAllGalleryItems] = useState(initialGalleryItems);
  
  // Items per page for pagination
  const ITEMS_PER_PAGE = 12;
  
  // Content for different tabs - empty array for library
  const libraryItems: GalleryItem[] = [];

  // Use the selection mode hook
  const { 
    selectedItems, 
    isSelectionMode, 
    handleSelectionToggle, 
    handleClearSelection,
    setSelectedItems 
  } = useSelectionMode();

  // Use the pagination hook
  const {
    displayedItems: displayedGalleryItems,
    setDisplayedItems: setDisplayedGalleryItems,
    hasMore,
    loadingMore,
    loadMoreItems,
    updateItems
  } = useGalleryPagination({
    initialItems: allGalleryItems,
    itemsPerPage: ITEMS_PER_PAGE
  });

  // Use the item actions hook
  const {
    handleTitleUpdate,
    handleDelete,
    handleDeleteSelected: handleDeleteSelectedFromActions,
    isDeleteConfirmActive,
    setIsDeleteConfirmActive
  } = useItemActions({
    allItems: allGalleryItems,
    setAllItems: setAllGalleryItems,
    displayedItems: displayedGalleryItems,
    setDisplayedItems: setDisplayedGalleryItems,
    selectedItems,
    setSelectedItems,
    refreshStyleSchemas
  });

  // Update items when external items change
  useEffect(() => {
    if (externalGalleryItems) {
      setAllGalleryItems(externalGalleryItems);
      updateItems(externalGalleryItems);
    }
  }, [externalGalleryItems, updateItems]);

  // Handle tab changes
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    handleClearSelection();
  };

  // Handle deleting selected items
  const handleDeleteSelected = async () => {
    await handleDeleteSelectedFromActions();
    handleClearSelection();
  };

  return {
    activeTab,
    isDeleteConfirmActive,
    setIsDeleteConfirmActive,
    selectedItems,
    isSelectionMode,
    galleryItems: displayedGalleryItems,
    libraryItems,
    hasMore,
    loadingMore,
    loadMoreItems,
    handleTabChange,
    handleTitleUpdate,
    handleSelectionToggle,
    handleDeleteSelected,
    handleDelete,
    handleClearSelection
  };
};
