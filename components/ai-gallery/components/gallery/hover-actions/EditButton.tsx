
import React, { useState } from "react";
import ActionButton from "./ActionButton";
import { useActionLoading } from "../../../hooks/useActionLoadingContext";
import PinturaModal from "../../../../../components/modals/pintura";
import { useUserStore, useModalStore } from "../../../../../store";

interface EditButtonProps {
  index: number;
  isVisible: boolean;
  buttonTransition: string;
  isDisabled?: boolean;
  isActive?: boolean;
  imageUrl?: string;
  imgId?: string;
  onRefreshImages: () => Promise<void>;
}

const EditButton: React.FC<EditButtonProps> = ({
  index,
  isVisible,
  buttonTransition,
  isDisabled = false,
  isActive = false,
  imageUrl = "",
  imgId = "",
  onRefreshImages
}) => {
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [isPinturaModalOpen, setIsPinturaModalOpen] = useState(false);
  const { setLoadingAction, isImageActionLoading } = useActionLoading();
  const { globalUser: user } = useUserStore();
  const { setShowModal } = useModalStore();
  
  // Get user's plan
  const primaryOrg = user?.primaryOrganization;
   
  const noSubscription = user?.subscription === null;
  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Check if user has FREE plan and show upgrade modal
    if (noSubscription) {
      setShowModal("showUpgradeModal", true);
      return;
    }
    
    if (!isImageActionLoading(index)) {
      // Start showing overlay immediately when opening editor
      setIsEditLoading(true);
      setLoadingAction({ imageIndex: index, actionType: 'edit' });
      setIsPinturaModalOpen(true);
    }
  };

  // Show button only when it should be visible or when it's loading
  const shouldShowButton = isVisible || isEditLoading || isActive;

  return (
    <>
      <ActionButton
        onClick={handleEditClick}
        isLoading={isEditLoading}
        isDisabled={isDisabled}
        text="Edit"
        className={`absolute top-2 right-2 z-20 h-8 w-12 px-2 border-none ${buttonTransition} ${
          shouldShowButton ? 'opacity-100' : 'opacity-0'
        }`}
        testId="edit-button"
      />
      {isPinturaModalOpen && (
        <PinturaModal 
          imgSrc={imageUrl} 
          imgId={imgId}
          isModalOpen={isPinturaModalOpen}
          onClose={() => {
            setIsPinturaModalOpen(false);
            setIsEditLoading(false);
            setLoadingAction(null);
          }}
          onRefreshImages={async () => {
            try {
              // Start per-image loading now (after finishing work and beginning refresh)
              setIsEditLoading(true);
              setLoadingAction({ imageIndex: index, actionType: 'edit' });
              console.log('[EditButton] Starting image refresh with loading overlay for index', index);
              if (onRefreshImages) {
                await onRefreshImages();
              }
            } finally {
              // Only clear loading after refresh is done
              console.log('[EditButton] Finished image refresh, clearing loading overlay for index', index);
              setIsPinturaModalOpen(false);
              setIsEditLoading(false);
              setLoadingAction(null);
            }
          }} 
        />
      )}
    </>
  );
};

export default EditButton;
