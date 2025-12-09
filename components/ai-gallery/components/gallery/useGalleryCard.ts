import { useState, useEffect } from "react";
import { toast } from "sonner";

interface UseGalleryCardProps {
  id: string;
  title: string;
  onTitleUpdate?: (id: string, newTitle: string) => void;
  onDelete?: (id: string) => void;
  isDeleteConfirmActive?: boolean;
  setIsDeleteConfirmActive?: (isActive: boolean) => void;
}

export const useGalleryCard = ({ 
  id, 
  title, 
  onTitleUpdate, 
  onDelete,
  isDeleteConfirmActive,
  setIsDeleteConfirmActive
}: UseGalleryCardProps) => {
  const [isHovering, setIsHovering] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(title);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false); 
  const [action, setAction] = useState<"delete" | "save">("save");

  // Reset edited title when the original title changes
  useEffect(() => {
    setEditedTitle(title);
  }, [title]);

  // Reset hover state when saving completes
  useEffect(() => {
    if (!isSaving) {
      setIsHovering(false);
    }
  }, [isSaving]);

  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Don't allow editing when in saving mode or deletion confirmation is active
    if (isSaving || isDeleting) return;
    
    // Toggle edit mode
    if (isEditing) {
      // If already editing, treat it as save
      handleSaveClick(e);
      return;
    }
    
    // Set edited title to current title before enabling edit mode to prevent flicker
    setEditedTitle(title);
    // Use requestAnimationFrame to prevent flicker
    requestAnimationFrame(() => {
      setIsEditing(true);
    });
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Don't allow deletion when in saving mode or in edit mode
    if (isSaving || isEditing) return;
    
    if (isDeleting) {
      // This is the confirmation click - start saving mode
      setIsSaving(true);
      setIsDeleting(false);
      setAction("delete");
      
      // Delay the actual delete to show the saving spinner
      setTimeout(() => {
        onDelete?.(id);
        // toast("style deleted", {
        //   description: `"${title}" has been removed.`,
        // });
        setIsSaving(false);
        if (setIsDeleteConfirmActive) {
          setIsDeleteConfirmActive(false);
        }
      }, 1500); // Changed from 1000 to 1500 (1.5 seconds)
    } else {
      // First delete click - show checkmark
      setIsDeleting(true);
      if (setIsDeleteConfirmActive) {
        setIsDeleteConfirmActive(true);
      }
    }
  };

  const handleSaveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Don't allow saving when deletion confirmation is active
    if (isDeleting) return;
    
    if (editedTitle.trim() !== '') {
      // Only update if the title has actually changed
      if (editedTitle !== title) {
        // First exit edit mode immediately
        setIsEditing(false);
        
        // Then set saving state to true when saving begins
        setIsSaving(true);
        setAction("save");
        onTitleUpdate?.(id, editedTitle);
        
        // Show toast AFTER saving is complete (1.5 seconds delay)
        setTimeout(() => {
          toast("Style updated", {
            description: "",
          });
          setIsSaving(false);
        }, 1500); // Changed from 1000 to 1500 (1.5 seconds)
      } else {
        // If no changes, just exit edit mode
        setIsEditing(false);
      }
    } else {
      // If empty string, treat it as cancel (same as Escape key)
      handleCancelClick(e);
    }
  };

  const handleCancelClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setEditedTitle(title);
    
    // Use requestAnimationFrame to prevent flicker when exiting edit mode
    requestAnimationFrame(() => {
      setIsEditing(false);
    });
    if (isDeleting && setIsDeleteConfirmActive) {
      setIsDeleteConfirmActive(false);
    }
    setIsDeleting(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedTitle(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveClick(e as unknown as React.MouseEvent);
    } else if (e.key === 'Escape') {
      handleCancelClick(e as unknown as React.MouseEvent);
    }
  };

  const handleMouseEnter = () => {
    // Only set hovering if not in saving mode
    if (!isSaving) {
      setIsHovering(true);
    }
  };
  
  const handleMouseLeave = () => {
    setIsHovering(false);
    setIsDeleting(false);
    if (setIsDeleteConfirmActive) {
      setIsDeleteConfirmActive(false);
    }
  };

  return {
    isHovering,
    isEditing,
    editedTitle,
    isDeleting,
    isSaving,
    action,
    setIsEditing,
    handleEditClick,
    handleDeleteClick,
    handleSaveClick,
    handleCancelClick,
    handleInputChange,
    handleKeyDown,
    handleMouseEnter,
    handleMouseLeave
  };
};
