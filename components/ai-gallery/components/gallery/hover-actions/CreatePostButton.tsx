import React, { useState } from "react";
import ActionButton from "./ActionButton";
import { useActionLoading } from "../../../hooks/useActionLoadingContext";
import { usePostActions } from '../../../../../hooks/usePostActions';
import { imageUrlToFile } from '@/utils/handlers';
import { createMediaGallery } from '@/utils/api.service';
import { toastError } from '@/utils/toasters';
import { handleErrorRequest } from '@/utils/error-handler';

interface CreatePostButtonProps {
  index: number;
  isVisible: boolean;
  buttonTransition: string;
  isDisabled: boolean;
  isActive: boolean;
  imageUrl?: string;
  imgId?: string;
  onCreatePost?: (date: Date, uploadedImage?: any) => Promise<void>;

}

const CreatePostButton: React.FC<CreatePostButtonProps> = ({
  index,
  isVisible,
  buttonTransition,
  isDisabled,
  isActive,
  imageUrl,
  imgId,
}) => {
  const [isCreatePostLoading, setIsCreatePostLoading] = useState(false);
  const {
    isImageActionLoading,
    setLoadingAction,
  } = useActionLoading();
  const { handleCreateSinglePost } = usePostActions();

  const handleCreatePostClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
     
      try {
        setIsCreatePostLoading(true);
        setLoadingAction({ imageIndex: index, actionType: 'createPost' });
        
        await handleCreateSinglePost(new Date(), imageUrl);
       
        
    
        
      } catch (error) {
        console.error('Error creating post with image:', error);
        toastError('Create Post', handleErrorRequest(error));
      } finally {
        setIsCreatePostLoading(false);
        setLoadingAction(null);
      } 
  };

  // Show button only when it should be visible or when it's loading
  const shouldShowButton = isVisible || isCreatePostLoading || isActive;

  return (
    <ActionButton
      onClick={handleCreatePostClick}
      isLoading={isCreatePostLoading}
      isDisabled={isDisabled}
      text="Create Post"
      className={`absolute bottom-2 left-2 right-24 z-20 h-8 bg-gradient-to-r from-[#f723f7]/70 to-[#9333ea]/70 hover:from-[#f723f7]/80 hover:to-[#9333ea]/80 px-3 border-none ${buttonTransition} ${
        shouldShowButton ? 'opacity-100' : 'opacity-0'
      }`}
      testId="create-post-button"
    />
  );
};

export default CreatePostButton;
