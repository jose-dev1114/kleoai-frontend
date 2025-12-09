
import React, { useState, useEffect } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FloatingDeleteButtonProps {
  selectedCount: number;
  onDelete: () => void;
  onClearSelection?: () => void;
  setIsDeletingSelected?: (isDeletingSelected: boolean) => void;
}

const FloatingDeleteButton: React.FC<FloatingDeleteButtonProps> = ({ 
  selectedCount,
  onDelete,
  onClearSelection,
  setIsDeletingSelected
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Reset states when selection changes (i.e., after deletion completes)
  useEffect(() => {
    if (selectedCount === 0) {
      setConfirmDelete(false);
      setIsDeleting(false);
      if (setIsDeletingSelected) {
        setIsDeletingSelected(false);
      }
    }
  }, [selectedCount, setIsDeletingSelected]);
  
  if (selectedCount === 0) return null;
  
  const handleDeleteClick = () => {
    if (confirmDelete) {
      setIsDeleting(true);
      if (setIsDeletingSelected) {
        setIsDeletingSelected(true);
      }
      onDelete();
      // The states will be reset when selectedCount becomes 0 via the useEffect hook
    } else {
      setConfirmDelete(true);
    }
  };
  
  const handleMouseLeave = () => {
    if (confirmDelete && !isDeleting) {
      setConfirmDelete(false);
    }
  };
  
  return (
    <div className="fixed bottom-8 inset-x-0 flex justify-center z-50 animate-fade-in gap-4">
      <Button 
        onClick={onClearSelection}
        variant="outline"
        disabled={isDeleting}
        className="rounded-full text-black shadow-xl px-8 py-6 flex items-center gap-2 bg-white hover:bg-gray-100 transition-colors min-w-[140px] disabled:opacity-100 text-base h-16"
      >
        Cancel
      </Button>
      
      <Button 
        onClick={handleDeleteClick}
        onMouseLeave={handleMouseLeave}
        disabled={isDeleting}
        className={`
          rounded-full shadow-xl px-8 py-6 flex items-center justify-center gap-2 transition-colors w-[260px] h-16 text-base disabled:opacity-100
          ${confirmDelete || isDeleting
            ? "bg-[#ea384c] hover:bg-[#ea384c] text-white"
            : "bg-[#ea384c] hover:bg-[#ea384c] text-white"
          }
        `}
      >
        {isDeleting ? (
          <>
            <Loader2 size={22} className="animate-spin" />
            Deleting...
          </>
        ) : confirmDelete ? (
          "Click to Confirm"
        ) : (
          <>
            <Trash2 size={22} />
            Delete Selected ({selectedCount})
          </>
        )}
      </Button>
    </div>
  );
};

export default FloatingDeleteButton;
