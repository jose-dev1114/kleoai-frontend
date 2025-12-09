import { useItemTitleActions } from "./useItemTitleActions";
import { useItemDeleteActions } from "./useItemDeleteActions";
import { StyleSchemaExtended } from "@/utils/api.types";

interface UseItemActionsProps {
  allItems: StyleSchemaExtended[];
  setAllItems: React.Dispatch<React.SetStateAction<StyleSchemaExtended[]>>;
  displayedItems: StyleSchemaExtended[];
  setDisplayedItems: React.Dispatch<React.SetStateAction<StyleSchemaExtended[]>>;
  selectedItems: string[];
  setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>;
  refreshStyleSchemas?: () => Promise<void>;
}

export const useItemActions = ({
  allItems,
  setAllItems,
  displayedItems,
  setDisplayedItems,
  selectedItems,
  setSelectedItems,
  refreshStyleSchemas
}: UseItemActionsProps) => {
  // Use the title actions hook
  const { 
    handleTitleUpdate 
  } = useItemTitleActions(setDisplayedItems, allItems, setAllItems, refreshStyleSchemas);
  
  // Use the delete actions hook
  const {
    isDeleteConfirmActive,
    setIsDeleteConfirmActive,
    handleDelete,
    handleDeleteSelected
  } = useItemDeleteActions(setDisplayedItems, allItems, setAllItems, selectedItems, setSelectedItems, refreshStyleSchemas);

  return {
    // Combine and return all actions and states
    handleTitleUpdate,
    handleDelete,
    handleDeleteSelected,
    isDeleteConfirmActive,
    setIsDeleteConfirmActive
  };
};
