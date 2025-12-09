
import React from "react";
import { Trash2, Check, Pencil, LoaderCircle } from "lucide-react";

interface HoverControlsProps {
  isDeleting: boolean;
  onEdit: ((e: React.MouseEvent) => void) | undefined;
  onDelete: ((e: React.MouseEvent) => void) | undefined;
  isSaving?: boolean;
  action?: "delete" | "save";
  isEditing?: boolean;
}

const HoverControls: React.FC<HoverControlsProps> = ({ 
  isDeleting, 
  onEdit, 
  onDelete,
  isSaving = false,
  action = "delete",
  isEditing = false
}) => {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-md p-1 shadow-sm z-20">
      {isSaving ? (
        <div className="p-1 flex items-center">
          <LoaderCircle size={16} className={`animate-spin ${action === "delete" ? "text-red-500" : "text-green-500"}`} />
          <span className={`ml-1 text-xs ${action === "delete" ? "text-red-500" : "text-green-500"}`}>
            {action === "delete" ? "Deleting..." : "Saving..."}
          </span>
        </div>
      ) : (
        <div className="flex">
          <button 
            onClick={onEdit}
            disabled={isDeleting}
            tabIndex={-1}
            className={`p-1 rounded-sm ${
              isEditing 
                ? 'bg-green-100 text-green-600' 
                : 'hover:bg-green-100 text-gray-600 hover:text-green-600'
            } ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''}`}
            title={isEditing ? "Save changes" : "Edit creation"}
          >
            {isEditing ? <Check size={16} /> : <Pencil size={16} />}
          </button>
          <button 
            onClick={onDelete}
            disabled={isEditing}
            tabIndex={-1}
            className={`p-1 rounded-sm hover:bg-red-100 ${
              isDeleting 
                ? 'bg-red-100 text-red-600' 
                : 'text-gray-600 hover:text-red-600'
            } ${isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
            title={isDeleting ? "Click again to confirm deletion" : "Delete creation"}
          >
            {isDeleting ? <Check size={16} /> : <Trash2 size={16} />}
          </button>
        </div>
      )}
    </div>
  );
};

export default HoverControls;
