import React from "react";
import MagicEraseButton from "./hover-actions/MagicEraseButton";
import EditButton from "./hover-actions/EditButton";
import CreatePostButton from "./hover-actions/CreatePostButton";
import FavoriteButton from "./hover-actions/FavoriteButton";
import DownloadButton from "./hover-actions/DownloadButton";
import { useActionLoading } from "../../hooks/useActionLoadingContext";

interface ImageHoverActionsProps {
  index: number;
  isSelectionMode: boolean;
  isHovered: boolean;
  isDeletingSelected: boolean;
  imageUrl: string;
  imgId?: string;
  isFavorite?: boolean;
  onToggleFavorite?: (index: number) => void;
  isDisabled?: boolean;
  activeActionType?: 'edit' | 'magicErase' | 'createPost' | 'download' | 'favorite' | null;
  onRefreshImages: () => Promise<void>;
  onCreatePost?: (date: Date, uploadedImage?: any) => Promise<void>;
  isGeneratingImages?: boolean;
}

const ImageHoverActions: React.FC<ImageHoverActionsProps> = ({
  index,
  isSelectionMode,
  isHovered,
  isDeletingSelected,
  imageUrl = "",
  imgId = "",
  isFavorite = false,
  onToggleFavorite,
  isDisabled = false,
  activeActionType,
  onRefreshImages,
  onCreatePost,
  isGeneratingImages = false
}) => {
  const { isImageActionLoading, loadingAction } = useActionLoading();
  
  // Check if any action is loading on this specific image
  const thisImageHasLoadingAction = isImageActionLoading(index);
  
  // Only show buttons when this image is being hovered OR this specific image has a loading action
  // This ensures buttons only remain visible on the image where an action was triggered
  const isVisible = (!isSelectionMode && (isHovered || thisImageHasLoadingAction) && !isDeletingSelected);
  
  // Apply a common transition to all elements
  const buttonTransition = "transition-opacity duration-200";
  const mediaUrl = process.env.NEXT_PUBLIC_BASE + `/image/${imgId}`;
  
  // Disable all buttons only when this specific image has an action loading
  const allButtonsDisabled = isDisabled;
  
  return (
    <>
      <EditButton 
        index={index}
        isVisible={isVisible}
        buttonTransition={buttonTransition}
        isDisabled={allButtonsDisabled && activeActionType !== 'edit'}
        isActive={activeActionType === 'edit'}
        imageUrl={imageUrl}
        imgId={imgId}
        onRefreshImages={onRefreshImages}
      />
      
      <MagicEraseButton 
        index={index}
        isVisible={isVisible}
        buttonTransition={buttonTransition}
        isDisabled={allButtonsDisabled && activeActionType !== 'magicErase'}
        isActive={activeActionType === 'magicErase'}
        imageUrl={imageUrl}
        imgId={imgId}
        onRefreshImages={onRefreshImages}
      />
      
      <CreatePostButton 
        index={index}
        isVisible={isVisible}
        buttonTransition={buttonTransition}
        isDisabled={allButtonsDisabled && activeActionType !== 'createPost'}
        isActive={activeActionType === 'createPost'}
        imageUrl={imageUrl}
        imgId={imgId}
        onCreatePost={onCreatePost}
      />
      
      <FavoriteButton 
        index={index}
        isFavorite={isFavorite}
        isVisible={isVisible}
        buttonTransition={buttonTransition}
        onToggleFavorite={onToggleFavorite}
        isDisabled={allButtonsDisabled}
      />
      
      <DownloadButton 
        index={index}
        imageUrl={mediaUrl}
        isVisible={isVisible}
        buttonTransition={buttonTransition}
        isDisabled={allButtonsDisabled && activeActionType !== 'download'}
        isActive={activeActionType === 'download'}
      />
    </>
  );
};

export default ImageHoverActions;
