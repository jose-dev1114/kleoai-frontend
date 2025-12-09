import React, { useState } from "react";
import ActionButton from "./ActionButton";
import { useActionLoading } from "../../../hooks/useActionLoadingContext";
import InpaintModal from "../../../../../components/modals/inpaint";
import { useUserStore, useModalStore } from "../../../../../store";

interface MagicEraseButtonProps {
  index: number;
  isVisible: boolean;
  buttonTransition: string;
  isDisabled?: boolean;
  isActive?: boolean;
  imageUrl?: string;
  imgId?: string;
  onRefreshImages?: () => Promise<void>;
}

const MagicEraseButton: React.FC<MagicEraseButtonProps> = ({
  index,
  isVisible,
  buttonTransition,
  isDisabled = false,
  isActive = false,
  imageUrl = "",
  imgId = "",
  onRefreshImages
}) => {
  const [isMagicEraseLoading, setIsMagicEraseLoading] = useState(false);
  const [isInpaintModalOpen, setIsInpaintModalOpen] = useState(false);
  const { setLoadingAction, isImageActionLoading } = useActionLoading();
  const { globalUser: user } = useUserStore();
  const { setShowModal } = useModalStore();
  
  // Get user's plan
  const primaryOrg = user?.primaryOrganization;
   const noSubscription = user?.subscription === null;
  const handleMagicEraseClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Check if user has FREE plan and show upgrade modal
    if (noSubscription) {
      setShowModal("showUpgradeModal", true);
      return;
    }
    
    if (!isImageActionLoading(index) && imageUrl) {
      // Open the inpaint modal; we'll set loading only when refresh actually starts
      setIsInpaintModalOpen(true);
    }
  };
  
  const handleInpaintModalClose = () => {
    setIsInpaintModalOpen(false);
    setIsMagicEraseLoading(false);
    setLoadingAction(null);
  };
  
  const handleSaveImage = (newImageUrl: string) => {
    // Here you can implement the logic to save the inpainted image
    console.log("[MagicEraseButton] Inpainted image saved, starting overlay before refresh:", { index, newImageUrl });
    // Start showing the overlay now; will be cleared in onRefreshImages finally
    setIsMagicEraseLoading(true);
    setLoadingAction({ imageIndex: index, actionType: 'magicErase' });
  };

  // Show button only when it should be visible or when it's loading
  const shouldShowButton = isVisible || isMagicEraseLoading || isActive;

  return (
    <>
      <ActionButton
        onClick={handleMagicEraseClick}
        isLoading={isMagicEraseLoading}
        isDisabled={isDisabled || !imageUrl}
        text="Magic Erase"
        className={`absolute top-2 right-[66px] z-20 h-8 w-24 px-2 border-none ${buttonTransition} ${
          shouldShowButton ? 'opacity-100' : 'opacity-0'
        }`}
        testId="magic-erase-button"
      />
      
      {imageUrl && (
        <InpaintModal
          imgSrc={imageUrl}
          isModalOpen={isInpaintModalOpen}
          onClose={handleInpaintModalClose}
          onSaveImage={handleSaveImage}
          imgId={imgId}
          onRefreshImages={async () => {
            try {
              // Start per-image loading now (after finishing work and beginning refresh)
              setIsMagicEraseLoading(true);
              setLoadingAction({ imageIndex: index, actionType: 'magicErase' });
              if (onRefreshImages) {
                await onRefreshImages();
              }
            } finally {
              // Only clear loading after refresh is done
              setIsInpaintModalOpen(false);
              setIsMagicEraseLoading(false);
              setLoadingAction(null);
            }
          }}
        />
      )}
    </>
  );
};

export default MagicEraseButton;
