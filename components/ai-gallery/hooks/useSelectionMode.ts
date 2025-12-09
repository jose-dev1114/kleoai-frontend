import { useState, useEffect } from "react";

export const useSelectionMode = () => {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  
  // Toggle selection mode when an item is selected
  useEffect(() => {
    if (selectedItems.length > 0) {
      setIsSelectionMode(true);
    } else {
      setIsSelectionMode(false);
    }
  }, [selectedItems]);

  // Handle selection toggle for an item
  const handleSelectionToggle = (id: string) => {
    setSelectedItems(prev => {
      if (prev.includes(id)) {
        return prev.filter(itemId => itemId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Handle clearing selection
  const handleClearSelection = () => {
    setSelectedItems([]);
  };

  return {
    selectedItems,
    isSelectionMode,
    handleSelectionToggle,
    handleClearSelection,
    setSelectedItems
  };
};
