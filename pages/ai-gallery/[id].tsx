import React, { useState, useEffect, ReactNode } from "react";
import { useParams } from "react-router-dom";
import GalleryDetailHeader from "@/components/ai-gallery/components/gallery/GalleryDetailHeader";
 
import { galleryItems } from "@/components/ai-gallery/data/galleryData";
import ImageInputSection from "@/components/ai-gallery/components/gallery/detail/ImageInputSection";
import GalleryDetailContent from "@/components/ai-gallery/components/gallery/detail/GalleryDetailContent";
import { useImageGeneration } from "@/components/ai-gallery/hooks/useImageGeneration";
import { useImageSelection } from "@/components/ai-gallery/hooks/useImageSelection";
import { useFavorites } from "@/components/ai-gallery/hooks/useFavorites";
import { toast } from "sonner";
import Layout from "@/components/layout/layout";
import { getStyleImages, updateStyle } from "@/utils/api.service";
import { ImageStyle } from "@/utils/api.types";
import { useRouter } from "next/router";
import { usePostActions } from "../../hooks/usePostActions";

interface NewGalleryItemData {
  contextUrl: string;
  instructions: string;
  numberOfImages: string;
  quality: string;
}

const GalleryDetail = () => {
  const router = useRouter();
  const { id } = router.query;
  const [creationTitle, setCreationTitle] = useState<string>("");
  const [emoji, setEmoji] = useState<string>("");
  const [contextUrl, setContextUrl] = useState<string>("");
  const [initialInstructions, setInitialInstructions] = useState<string>("");
  const [isImageTextExpanded, setIsImageTextExpanded] = useState<boolean>(false);
  const [styleSchemaData, setStyleSchemaData] = useState<ImageStyle | null>(null);
  const [isLoadingStyleData, setIsLoadingStyleData] = useState<boolean>(false);
  const [imagesId, setImagesId] = useState<string[]>([]);
  const [inspirationImage, setInspirationImage] = useState<string>("");
  
  // Text fields from style data
  const [headlineText, setHeadlineText] = useState<string>("");
  const [subtextText, setSubtextText] = useState<string>("");
  const [ctaText, setCtaText] = useState<string>("");
  
  // Hide flags from style data (inverted from use flags)
  const [hideHeadline, setHideHeadline] = useState<boolean>(false);
  const [hideTagline, setHideTagline] = useState<boolean>(false);
  const [hideCta, setHideCta] = useState<boolean>(false);
  // Use favorites hook with the resetFavoritesFilter function
  const {
    favoriteImages,
    showFavorites,
    toggleFavorite,
    toggleShowFavorites,
    resetFavoritesFilter
  } = useFavorites((imageId: string, isFavorite: boolean) => {
    // Update the image's isFavorite property with the new state
    setImages(prevImages => 
      prevImages.map(img => 
        img.id === imageId ? { ...img, isFavorite } : img
      )
    );
  });
  
  // Create a wrapper function for toggleFavorite that finds the current state
  const handleToggleFavorite = (imageId: string) => {
    const currentImage = images.find(img => img.id === imageId);
    const currentFavoriteState = currentImage?.isFavorite || false;
    toggleFavorite(imageId, currentFavoriteState);
  };
  
  // Create a refresh function to reload images from API
  const refreshImages = async () => {
    if (id) {
      try {
        const styleData = await getStyleImages(id as string);

        setInspirationImage(styleData.inspirationImageUrl || "");
        setImages(styleData.images.map((image) => ({url: image.url, id: image.id, isFavorite: image.isFavorite})));
        setImagesId(styleData.images.map((image) => image.id));
      } catch (error) {
        console.error("Error refreshing images:", error);
      }
    }
  };
  
  // Use custom hooks for image generation and selection
  const { 
    images, 
    setImages, 
    isLoadingImages, 
    pendingBatches,
    setPendingBatches, 
    numImages, 
    setNumImages,
    imageText, 
    handleRegenerate 
  } = useImageGeneration([], id as string, refreshImages);
  
  const {
    selectedImages,
    isSelectionMode,
    handleSelectionToggle,
    handleClearSelection,
    isDeletingSelected,
    setIsDeletingSelected,
    handleDeleteSelectedImages
  } = useImageSelection(images, setImages, refreshImages);

  const { handleCreateSinglePost } = usePostActions();

  // Reference to handle scrolling to the image input
  const imageInputRef = React.useRef<HTMLDivElement>(null);

  // Load creation data based on ID or create it if it's a new item from the Generate page
  useEffect(() => {
    console.log(id, 'id')
    if (id) {
      // Try to fetch style schema data from API first
      const fetchStyleData = async () => {
        try {
          setIsLoadingStyleData(true);
          const styleData = await getStyleImages(id as string);
          setInspirationImage(styleData.inspirationImageUrl || "");
          const processedImages = styleData.images.map((image) => ({url: image.url, id: image.id, isFavorite: image.isFavorite}));
          setImages(processedImages);
          setImagesId(styleData.images.map((image) => image.id));
          
          // Note: No need to sync favorites separately - they're now in the image objects
          
          // Set the creation title from the style schema
          if (styleData?.name) {
            setCreationTitle(styleData.name);
          }
          if (styleData?.contextUrl) {
            setContextUrl(styleData.contextUrl);
          }
          // Set the emoji from the style schema
          if (styleData?.emoji) {
            setEmoji(styleData.emoji);
          }
          
          // Set text fields from style data
          if (styleData?.headlineText) {
            setHeadlineText(styleData.headlineText);
          }
          if (styleData?.subtextText) {
            setSubtextText(styleData.subtextText);
          }
          if (styleData?.ctaText) {
            setCtaText(styleData.ctaText);
          }
          
          // Set hide flags - invert the "use" flags as requested (!)
          if (styleData?.useHeadline !== undefined) {
            setHideHeadline(!styleData.useHeadline);
          }
          if (styleData?.useSubtext !== undefined) {
            setHideTagline(!styleData.useSubtext);
          }
          if (styleData?.useCta !== undefined) {
            setHideCta(!styleData.useCta);
          }
        } catch (error) {
          console.error("Error fetching style schema data:", error);
          
          // // Fallback to static data if API call fails
          // const item = galleryItems.find(item => item.styleSchemaId === id);
          
          // if (item) {
          //   setCreationTitle(item.name);
          // }
        } finally {
          setIsLoadingStyleData(false);
        }
      };

      fetchStyleData();
      
      // Find the creation title based on ID
      const item = galleryItems.find(item => item.styleSchemaId === id);
      
      if (item) {
        console.log(item, 'itemitemitem')
        // Check if this is a newly created gallery item from Generate page
        const newItemData = sessionStorage.getItem('newGalleryItem');
        if (newItemData) {
          try {
            const parsedData: NewGalleryItemData = JSON.parse(newItemData);
            
            // Set context URL for button
            if (parsedData.contextUrl) {
              setContextUrl(parsedData.contextUrl);
            }
            
            // Set instructions for prompt field
            if (parsedData.instructions) {
              setInitialInstructions(parsedData.instructions);
            }
            
            // Set number of images
            const numImagesCount = parseInt(parsedData.numberOfImages);
            setNumImages(numImagesCount);
            
            // Trigger auto-generation of images
            const newBatchId = Date.now().toString();
            setPendingBatches(prev => [{ 
              id: newBatchId, 
              count: numImagesCount,
              progress: 0,
              status: 'pending' as const
            }, ...prev]);
            
            // Clear the session storage data to prevent reuse
            sessionStorage.removeItem('newGalleryItem');
            
          } catch (error) {
            console.error("Error parsing new gallery item data:", error);
          }
        } 
       
         
        
      }
    }
  }, [id, setImages, setPendingBatches, setNumImages]);

  // Function to update title
  const handleTitleUpdate = async (newTitle: string) => {
    if (newTitle.trim() === '') return;
    
    try {
      // Update via API
      if (id && typeof id === 'string') {
        await updateStyle(id, { name: newTitle });
        
        // Update local state
        setCreationTitle(newTitle);
        
        toast("Style updated", {
          description: "",
        });
      }
    } catch (error) {
      console.error('Error updating style name:', error);
      toast.error("Failed to update style name");
    }
  };

  // Function to update emoji
  const handleEmojiUpdate = async (newEmoji: string) => {
    try {
      // Update via API
      if (id && typeof id === 'string') {
        await updateStyle(id, { emoji: newEmoji });
        
        // Update local state
        setEmoji(newEmoji);
        
        toast("Style updated", {
          description: "The emoji has been updated successfully.",
        });
      }
    } catch (error) {
      console.error('Error updating style emoji:', error);
      toast.error("Failed to update style emoji");
    }
  };

  // Function to scroll to image input when clicked in the empty state
  const handleScrollToGenerateForm = () => {
    if (imageInputRef.current) {
      // Scroll smoothly to the image input form
      imageInputRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
      
      // Focus the prompt input after scrolling (with a small delay)
      setTimeout(() => {
        const promptInput = document.querySelector('textarea[name="prompt"]') as HTMLTextAreaElement;
        if (promptInput) {
          promptInput.focus();
        }
      }, 500);
    }
  };

  // Modified regenerate handler that includes clearing selection and resetting favorites
  const handleRegenerateWithClear = (options: any) => {
    // Reset favorites filter when generating new images
    resetFavoritesFilter();
    
    // Add the clear selection function to the options
    handleRegenerate({
      ...options,
      onClearSelection: handleClearSelection
    });
  };

  return (
    <div className="relative z-0 bg-[#F1F2F5] min-h-screen font-[Manrope,sans-serif] text-base leading-[24px]">
      {/* Header Component - Sticky at the top */}
      <div className="sticky top-0 z-50 bg-[#F1F2F5]">
        <GalleryDetailHeader 
          creationTitle={creationTitle} 
          emoji={emoji}
          onTitleUpdate={handleTitleUpdate}
          onEmojiUpdate={handleEmojiUpdate}
          contextUrl={contextUrl}
          inspirationImage={inspirationImage}
        />
      </div>

      {/* Advanced image input component - sticky below header */}
      <div className="sticky top-[85px] z-40 bg-[#F1F2F5] pb-2">
        <div className="mx-auto w-[930px] pt-8">
          <ImageInputSection
            onRegenerate={handleRegenerateWithClear}
            disableControls={isDeletingSelected}
            initialInstructions={initialInstructions}
            onImageTextExpandedChange={setIsImageTextExpanded}
            initialHeadline={headlineText}
            initialTagline={subtextText}
            initialCta={ctaText}
            initialHideHeadline={hideHeadline}
            initialHideTagline={hideTagline}
            initialHideCta={hideCta}
            inspirationImage={inspirationImage}
          />
        </div>
      </div>
      
      {/* Gallery content - image grid and delete button */}
      <div className="mx-auto w-[930px] pb-16">
        <GalleryDetailContent
          images={images.map(img =>{
            return {url: img.url, id: img.id, isFavorite: img.isFavorite}})}
          imagesId={images.map(img => img.id)}
          creationTitle={creationTitle}
          isLoadingImages={isLoadingStyleData}
          pendingBatches={pendingBatches}
          numImages={numImages}
          imageText={imageText}
          selectedImages={selectedImages}
          onSelectionToggle={handleSelectionToggle}
          isSelectionMode={isSelectionMode}
          isDeletingSelected={isDeletingSelected}
          onGenerateClick={handleScrollToGenerateForm}
          onDeleteSelected={handleDeleteSelectedImages}
          onClearSelection={handleClearSelection}
          setIsDeletingSelected={setIsDeletingSelected}
          selectedCount={selectedImages.length}
          favoriteImages={favoriteImages}
          onToggleFavorite={handleToggleFavorite}
          showFavorites={showFavorites}
          onToggleShowFavorites={toggleShowFavorites}
          resetFavoritesFilter={resetFavoritesFilter}
          contextUrl={contextUrl}
          isImageTextExpanded={isImageTextExpanded}
          onRefreshImages={refreshImages}
          onCreatePost={handleCreateSinglePost}
          isGeneratingImages={false}
        />
      </div>
    </div>
  );
};

GalleryDetail.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default GalleryDetail;
