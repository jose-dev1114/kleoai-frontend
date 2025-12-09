import styles from "../publish.module.sass";
import cx from "classnames";
import RemoveIcon from "@/icons/publish/remove.svg";
import PreviewIcon from "@/icons/publish/preview.svg";
import AddNewPhotoVector from "@/icons/publish/add-new-photo.svg";
// Removed icon import - using CSS-only solution
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Button from "@/components/button/button";
import { Button as Button2 } from "@/components/ui/button";
import { SupportedSocialPlatforms, analyzeImage, regnerateImagePost, toggleStyleImageFavorite } from "@/utils/api.service";
import { isVideo } from "@/lib/utils";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { usePublishStore, useUserStore, useModalStore , useStylesStore} from "../../../../store";
import SkeletonSpinner from "@/components/ui/skeleton-spinner";
import { FaWandMagicSparkles } from "react-icons/fa6";
import InpaintModal from "../../../modals/inpaint";
import PinturaModal from "../../../modals/pintura";
import { useActionLoading } from "../../../ai-gallery/hooks/useActionLoadingContext";
import {  toastSuccess, toastError } from '@/utils/toasters';
import { useRouter } from "next/router";
type Props = {
  maxImages: boolean;
  isCollapsed: boolean;
  notEditible: boolean;
  isLoading: boolean;
  photos: string[];
  isDragged: boolean;
  isPosted: boolean;
  currentTab: SupportedSocialPlatforms;
  handleAddPhoto: () => void;
  removePhoto: (photoIndex: number, tab: SupportedSocialPlatforms) => void;
  className?: string;
  isStory?: boolean;
  onRefreshImages?: () => Promise<void | boolean | undefined>;
  updatePhoto?: (photoIndex: number, newImageUrl: string, tab: SupportedSocialPlatforms) => void;
  isGeneratingImages?: boolean;
  postId?: string;
  setPostsGeneratingImages?: (updater: (prev: Set<string>) => Set<string>) => void;
};
const AddPhoto = ({
  maxImages,
  isCollapsed,
  notEditible,
  isLoading,
  photos,
  isDragged,
  currentTab,
  removePhoto,
  isPosted,
  handleAddPhoto,
  className,
  isStory,
  onRefreshImages,
  updatePhoto,
  isGeneratingImages,
  postId,
  setPostsGeneratingImages,
}: Props) => {
  const router = useRouter();
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [showMenu, setShowMenu] = useState<number | null>(null);
  const [isInpaintModalOpen, setIsInpaintModalOpen] = useState(false);
  const [isPinturaModalOpen, setIsPinturaModalOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [isMagicEraseLoading, setIsMagicEraseLoading] = useState<{ [key: number]: boolean }>({});
  const [analyzeImages, setAnalyzeImages] = useState<any>(null); 
  const [mediaGalleryAnalyzeImages, setMediaGalleryAnalyzeImages] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<{id: string, url: string, isFavorite: boolean, styleId: string} | null>(null);
  const [hoveredImageIndex, setHoveredImageIndex] = useState<number | null>(null);
  const { saveLoading, setSaveLoading } = usePublishStore();
  const { globalUser: user } = useUserStore(); 
  const { setShowModal } = useModalStore();
  const { setLoadingAction, isImageActionLoading } = useActionLoading();
  console.log(saveLoading, photos, 'postsLoadingpostsLoadingpostsLoadingpostsLoading')
const handleRegnerateImagePost = async (imgUrl: string) => {
  // Add post to generating images set if postId and setter are available
  if (postId && setPostsGeneratingImages) {
    setPostsGeneratingImages(prev => {
      const newSet = new Set(prev);
      newSet.add(postId);
      return newSet;
    });
  }
  
  setSaveLoading(true);
  try {
    const result = await regnerateImagePost(imgUrl);
    console.log('Generation result:', result);
    if (onRefreshImages) {
      await onRefreshImages();
    }
    setSaveLoading(false);
    
    // Remove post from generating images set
    if (postId && setPostsGeneratingImages) {
      setPostsGeneratingImages(prev => {
        const newSet = new Set(prev);
        newSet.delete(postId);
        return newSet;
      });
    }
    
    return result;
  } catch (error) {
    console.error('Error generating image:', error);
    setSaveLoading(false);
    
    // Remove post from generating images set even on error
    if (postId && setPostsGeneratingImages) {
      setPostsGeneratingImages(prev => {
        const newSet = new Set(prev);
        newSet.delete(postId);
        return newSet;
      });
    }
    
    throw error;
  }
}
  const handleAnalyzeImages = useCallback(async () => {
    if (photos.length === 0) {
      console.log('No photos to analyze');
      return;
    }

    try {
      console.log('Analyzing photos:', photos);
      const result = await analyzeImage(photos);
      console.log('Analysis result:', result);
      setAnalyzeImages(result.aiGallery);
      setMediaGalleryAnalyzeImages(result.mediaGallery);
      return result;
    } catch (error) {
      console.error('Error analyzing images:', error);
      throw error;
    }
  }, [photos]);

  const handleToggleFavorite = useCallback(async (imageId: string, isMediaGallery: boolean = false, isFavorite: boolean, isVideo: boolean = false) => {
    // Optimistically update the UI immediately
    const newFavoriteState = !isFavorite;
    
    // Update the analyze data optimistically
    if (isMediaGallery) {
      setMediaGalleryAnalyzeImages((prev: any) => prev ? prev.map((img: any) => 
        img.id === imageId ? { ...img, isFavorite: newFavoriteState } : img
      ) : prev);
    } else {
      setAnalyzeImages((prev: any) => prev ? prev.map((img: any) => 
        img.imageId === imageId ? { ...img, isFav: newFavoriteState } : img
      ) : prev);
    }
    
    // Show immediate feedback
    if (newFavoriteState) {
      toastSuccess(isVideo ? 'Video favorited successfully' : 'Image favorited successfully', '');
    } else {
      toastSuccess(isVideo ? 'Video unfavorited successfully' : 'Image unfavorited successfully', '');
    }
    
    try {
      await toggleStyleImageFavorite(imageId, isMediaGallery);
    } catch (error) {
      console.error('Error toggling favorite:', error);
      
      // Rollback optimistic update on error
      if (isMediaGallery) {
        setMediaGalleryAnalyzeImages((prev: any) => prev ? prev.map((img: any) => 
          img.id === imageId ? { ...img, isFavorite: !newFavoriteState } : img
        ) : prev);
      } else {
        setAnalyzeImages((prev: any) => prev ? prev.map((img: any) => 
          img.imageId === imageId ? { ...img, isFav: !newFavoriteState } : img
        ) : prev);
      }
      
      // Show error message
      toastError('Failed to update favorite status', '');
    }
  }, []);

  // Analyze images when photos change
  useEffect(() => {
    if (photos.length > 0 ) {
      handleAnalyzeImages();
    }
  }, [photos, handleAnalyzeImages]);

  const initialArr = analyzeImages ? analyzeImages.map((x: any) => {
    return{id: x.imageId,
    url: x.imageUrl,
    isFavorite: x.isFav,
    styleId: x.styleId
  }
  }) : [];

  const mediaGalleryArr = mediaGalleryAnalyzeImages ? mediaGalleryAnalyzeImages.map((x: any) => {
    return {
      id: x.id,
      url: x.url,
      isFavorite: x.isFavorite,
    }
  }) : [];
 
  // Get user's plan
  const primaryOrg = user?.primaryOrganization; 
  const noSubscription = user?.subscription === null;
  const handleMagicEraseClick = (imageIndex: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    // Check if user has FREE plan and show upgrade modal
    if (noSubscription) {
      setShowModal("showUpgradeModal", true);
      return;
    }
    
    if (!isImageActionLoading(imageIndex) && photos[imageIndex]) {
      setIsMagicEraseLoading(prev => ({ ...prev, [imageIndex]: true }));
      setLoadingAction({ imageIndex, actionType: 'magicErase' });
      setSelectedImageIndex(imageIndex);
      setIsInpaintModalOpen(true);
    }
  };

  const handleInpaintModalClose = () => {
    setIsInpaintModalOpen(false);
    if (selectedImageIndex !== null) {
      setIsMagicEraseLoading(prev => ({ ...prev, [selectedImageIndex]: false }));
      setLoadingAction(null);
    }
    setSelectedImageIndex(null);
  };

  const handleEditClick = (imageIndex: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    setSelectedImageIndex(imageIndex);
    setIsPinturaModalOpen(true);
    setShowMenu(null);
  };

  const handlePinturaModalClose = () => {
    setIsPinturaModalOpen(false);
    setSelectedImageIndex(null);

  };

  const handleSaveImage = async (newImageUrl: string) => {
    console.log("Inpainted image saved:", newImageUrl);
    
    if (selectedImageIndex !== null && updatePhoto) {
      // Update the photo in the array with the new inpainted image
      updatePhoto(selectedImageIndex, newImageUrl, currentTab);
    }
    
    // Clean up loading states
    if (selectedImageIndex !== null) {
      setIsMagicEraseLoading(prev => ({ ...prev, [selectedImageIndex]: false }));
      setLoadingAction(null);
    }
    
    setIsInpaintModalOpen(false);
    setSelectedImageIndex(null);
    
    // Refresh images if callback is provided
    if (onRefreshImages) {
      await onRefreshImages();
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      setShowMenu(null);
    };

    if (showMenu !== null) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMenu]);
  const mouseEnterHandler = () => {
    videoRef.current?.play();
  };

  const mouseLeaveHandler = () => {
    if (videoRef.current) {
      videoRef.current?.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const allowToAddPhoto = () => {
    switch (currentTab.toUpperCase()) {
      case "FACEBOOK":
      case "INSTAGRAM":
        return photos.find((link) => isVideo(link))
          ? photos.length < 1
          : (!photos.length || !photos.find((link) => isVideo(link))) &&
          photos.length < 9;
      case "X":
      case "LINKEDIN":
        return photos.find((link) => isVideo(link))
          ? photos.length < 1
          : (!photos.length || !photos.find((link) => isVideo(link))) &&
          photos.length < 8;
    }
    return true;
  };

  if (isGeneratingImages) {
    return (
      <div className={styles.forthRowContainer} style={{ overflow: 'hidden' }}>
        <div className={cx(
          styles.forthRow,
          isCollapsed ? styles.fadeout : styles.fadein,
          className
        )} style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
          <SkeletonSpinner size="medium" count={1} />
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: "relative" }} className={styles.forthRowContainer}>
      {isPosted && <span className={styles.layerForDisablingHigherIndex} />}
      <div
        className={cx(
          styles.forthRow,
          isCollapsed ? styles.fadeout : styles.fadein,
          className
        )}
      // style={{ animation: isDragged ? "none" : undefined }}
      >
 
        {   !isGeneratingImages &&
          photos?.map((link, i) => {
            const videoFile = isVideo(link);
            const dataImage = initialArr.find((x: any) => x.url === link);
            const mediaGalleryDataImage = mediaGalleryArr.find((x: any) => x.url === link);
            
            // Determine if this is an AI gallery image or media gallery image
            const isAiGalleryImage = !!dataImage;
            const isMediaGalleryImage = !!mediaGalleryDataImage && !isAiGalleryImage;
            const currentImageData = isAiGalleryImage ? dataImage : mediaGalleryDataImage;
            return (
              <div
                key={i}
                className={styles.photoDiv}
                style={{
                  backgroundImage: videoFile ? "none" : `url("${link}")`,
                  animation: isDragged ? "none" : undefined,
                }}
                onMouseEnter={() => {
                  mouseEnterHandler();
                  setHoveredImageIndex(i);
                }}
                onMouseLeave={() => {
                  mouseLeaveHandler();
                  setHoveredImageIndex(null);
                }}
              >
                {videoFile && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,

                      left: 0,
                      width: "100%",
                      height: "100%",
                      zIndex: 0,
                      borderRadius: "8px",
                      overflow: "hidden",
                    }}
                  >
                    <video
                      src={link}
                      muted
                      ref={videoRef}
                      playsInline
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </div>
                )}

                <Tooltip delayDuration={300} open={undefined}>
                  <TooltipTrigger>
                    <Button
                      onClick={() => removePhoto(i, currentTab)}
                      className={styles.removeBtn}
                      variant="none"
                      icon={RemoveIcon}
                      btnCustomSize={[16, 16]}
                    ></Button>
                  </TooltipTrigger>
                  <TooltipContent
                    className={"tooltip"}
                    sideOffset={8}
                    side="top"
                    align="start"
                  >
                    <p>Remove</p>
                  </TooltipContent>
                </Tooltip>

             

                {/* Conditional rendering based on media type */}
                {videoFile ? (
                  /* Video hover controls - favorite in middle top, download on right */
                  <>
                    {/* Favorite button - middle top */}
                    {hoveredImageIndex === i && (
                      <div 
                        className={styles.videoFavoriteBtn}
                        onClick={async (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (dataImage) {
                            await handleToggleFavorite(dataImage.id, false, dataImage.isFavorite, true);
                          } else if (mediaGalleryDataImage) {
                            await handleToggleFavorite(mediaGalleryDataImage.id, true, mediaGalleryDataImage.isFavorite, true);
                          }
                        }}
                        style={{
                          position: 'absolute',
                          top: '3px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          zIndex: 99,
                          backgroundColor: 'rgba(0, 0, 0, 0.7)',
                          borderRadius: '4px',
                          width: '16px',
                          height: '16px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.23s ease'
                        }}
                      >
                        <svg 
                          width="12" 
                          height="12" 
                          viewBox="0 0 24 24" 
                          fill={dataImage?.isFavorite || mediaGalleryDataImage?.isFavorite ? "#fbbf24" : "none"} 
                          stroke={dataImage?.isFavorite || mediaGalleryDataImage?.isFavorite ? "#fbbf24" : "white"} 
                          strokeWidth="2"
                        >
                          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                        </svg>
                      </div>
                    )}
                    
                    {/* Download button - right side */}
                    {hoveredImageIndex === i && (
                      <div 
                        className={styles.videoDownloadBtn}
                        onClick={async (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          
                          if (!isImageActionLoading(i)) {
                            try {
                              if (photos[i]) {
                                console.log("Starting download for video:", photos[i]);
                                
                                const randomString = Math.random().toString(36).substring(2, 8);
                                const fileName = `My-Kleo-Creation-${randomString}`;
                                
                                const response = await fetch(photos[i], {
                                  mode: 'cors',
                                  credentials: 'omit',
                                  headers: {
                                    "ngrok-skip-browser-warning": "true"
                                  }
                                });
                                
                                if (!response.ok) {
                                  throw new Error(`HTTP error! status: ${response.status}`);
                                }
                                
                                const blob = await response.blob();
                                const blobUrl = window.URL.createObjectURL(blob);
                                
                                const link = document.createElement("a");
                                link.href = blobUrl;
                                link.download = `${fileName}.mp4`;
                                link.style.display = 'none';
                                
                                document.body.appendChild(link);
                                
                                const clickEvent = new MouseEvent('click', {
                                  view: window,
                                  bubbles: true,
                                  cancelable: true
                                });
                                link.dispatchEvent(clickEvent);
                                
                                setTimeout(() => {
                                  if (document.body.contains(link)) {
                                    document.body.removeChild(link);
                                  }
                                  window.URL.revokeObjectURL(blobUrl);
                                }, 100);
                              }
                            } catch (error) {
                              console.error("Error downloading video:", error);
                              try {
                                window.open(photos[i], '_blank');
                              } catch (fallbackError) {
                                console.error("Fallback also failed:", fallbackError);
                              }
                            }
                          }
                        }}
                        style={{
                          position: 'absolute',
                          top: '3px',
                          right: '5px',
                          zIndex: 99,
                          backgroundColor: 'rgba(0, 0, 0, 0.7)',
                          borderRadius: '4px',
                          width: '16px',
                          height: '16px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.23s ease'
                        }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7,10 12,15 17,10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                      </div>
                    )}
                  </>
                ) : (
                  /* Image three dots menu */
                  <div className={styles.moreOptionsContainer}>
                    <button
                      className={styles.moreOptionsBtn}
                      onClick={() => setShowMenu(showMenu === i ? null : i)}
                    >
                      <span className={styles.threeDots}></span>
                    </button>

                    {showMenu === i && (
                      <div 
                        className={styles.dropdownMenu}
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        {/* Only show "View Image Style" for AI Gallery images */}
                        {isAiGalleryImage && (
                          <div 
                            className={styles.menuItem} 
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (dataImage) {
                                router.push(`/ai-gallery/${dataImage.styleId}`);
                              }
                              setShowMenu(null);
                            }}
                            onMouseDown={(e) => e.stopPropagation()}
                          >
                            View Image Style
                          </div>
                        )}
                        {/* Magic Erase available for both AI Gallery and Media Gallery images */}
                        <div 
                          className={`${styles.menuItem} ${(isMagicEraseLoading[i] || isImageActionLoading(i)) ? styles.menuItemDisabled : ''}`} 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (!isMagicEraseLoading[i] && !isImageActionLoading(i)) {
                              console.log('Magic Erase clicked', i);
                              setSelectedImage(currentImageData);
                              handleMagicEraseClick(i, e);
                              setShowMenu(null);
                            }
                          }}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          {(isMagicEraseLoading[i] || isImageActionLoading(i)) ? 'Processing...' : 'Magic Erase'}
                        </div>
                        {/* Edit available for both AI Gallery and Media Gallery images */}
                        <div 
                          className={styles.menuItem} 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setSelectedImage(currentImageData);
                            handleEditClick(i, e);
                          }}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          Edit
                        </div>
                        <div className={styles.menuItemWithIcons}>
                          <div className={styles.iconGroup}>
                            {/* Favorite only available for AI Gallery images */}
                            { 
                              <div 
                                className={styles.iconButton} 
                                onClick={async (e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (dataImage) {
                                    await handleToggleFavorite(dataImage.id, false,dataImage.isFavorite);
                                  } else {
                                    await handleToggleFavorite(mediaGalleryDataImage.id, true,mediaGalleryDataImage.isFavorite);
                                  }
                                  setShowMenu(null);
                                }}
                                onMouseDown={(e) => e.stopPropagation()}
                              >
                                <svg 
                                  width="12" 
                                  height="12" 
                                  viewBox="0 0 24 24" 
                                  fill={dataImage?.isFavorite || mediaGalleryDataImage?.isFavorite ? "#fbbf24" : "none"} 
                                  stroke={dataImage?.isFavorite || mediaGalleryDataImage?.isFavorite ? "#fbbf24" : "currentColor"} 
                                  strokeWidth="2"
                                >
                                  <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                                </svg>
                              </div>
                            }
                            <div 
                              className={styles.iconButton} 
                              onClick={async (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                
                                // Don't do anything if another action is already in progress
                                if (!isImageActionLoading(i)) {
                                  try {
                                    if (photos[i]) {
                                      console.log("Starting download for image:", photos[i]);
                                      
                                      // Generate a random 6-character alphanumeric string
                                      const randomString = Math.random().toString(36).substring(2, 8);
                                      const fileName = `My-Kleo-Creation-${randomString}`;
                                      
                                      // Use fetch API to get the image data and force download
                                      const response = await fetch(photos[i], {
                                        mode: 'cors',
                                        credentials: 'omit',
                                        headers: {
                                          "ngrok-skip-browser-warning": "true"
                                        }
                                      });
                                      
                                      if (!response.ok) {
                                        throw new Error(`HTTP error! status: ${response.status}`);
                                      }
                                      
                                      const blob = await response.blob();
                                      console.log("Blob created:", blob.size, blob.type);
                                      
                                      // Create object URL from the blob
                                      const blobUrl = window.URL.createObjectURL(blob);
                                      console.log("Blob URL created:", blobUrl);
                                      
                                      // Create a temporary anchor element with download attribute
                                      const link = document.createElement("a");
                                      link.href = blobUrl;
                                      link.download = `${fileName}.png`;
                                      link.style.display = 'none';
                                      
                                      document.body.appendChild(link);
                                      
                                      // Force click with user interaction
                                      const clickEvent = new MouseEvent('click', {
                                        view: window,
                                        bubbles: true,
                                        cancelable: true
                                      });
                                      link.dispatchEvent(clickEvent);
                                      
                                      console.log("Download triggered for:", fileName);
                                      
                                      // Clean up
                                      setTimeout(() => {
                                        if (document.body.contains(link)) {
                                          document.body.removeChild(link);
                                        }
                                        window.URL.revokeObjectURL(blobUrl);
                                        console.log("Cleanup completed");
                                      }, 100);
                                    }
                                  } catch (error) {
                                    console.error("Error downloading image:", error);
                                    
                                    // Fallback: try opening in new tab
                                    try {
                                      window.open(photos[i], '_blank');
                                    } catch (fallbackError) {
                                      console.error("Fallback also failed:", fallbackError);
                                    }
                                  }
                                }
                                setShowMenu(null);
                              }}
                              onMouseDown={(e) => e.stopPropagation()}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7,10 12,15 17,10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom button - Only show Regenerate for AI Gallery images */}
                {isAiGalleryImage && (
                  <div className={styles.bottomButton}>
                    <Button2
                      className="rounded-md px-1 py-1 w-[88px] h-[18px] flex justify-center items-center gap-1 z-0 text-[9px] bg-gradient-to-r from-[#f723f7] to-[#9333ea] hover:shadow-lg hover:shadow-purple-300/30 transition-all duration-300 active:scale-[0.98] border-0 disabled:opacity-60 disabled:cursor-not-allowed"
                      tabIndex={7}
                      onClick={() => handleRegnerateImagePost(link)}
                    >
                      <FaWandMagicSparkles className="h-2 w-2" />
                      {"Regenerate"}
                    </Button2>
                  </div>
                )}
              </div>
            );
          })}
        {!notEditible && !maxImages && allowToAddPhoto() && (
          <div className={styles.addNewPhoto}>
            {isLoading ? (
              <SkeletonSpinner size="medium" count={1} />
            ) : (
              <Tooltip delayDuration={10}>
                <TooltipTrigger>
                  <AddNewPhotoVector onClick={() => handleAddPhoto()} />
                </TooltipTrigger>
                <TooltipContent
                  className={"tooltip"}
                  sideOffset={4}
                  // alignOffset={-10}
                  side="top"
                // align="start"
                >
                  <p>Media upload</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        )}
      </div>

      {/* InpaintModal - Enhanced with image source context */}
      {selectedImageIndex !== null && photos[selectedImageIndex] && selectedImage && (
        <InpaintModal
          imgSrc={selectedImage.url || ""}
          isModalOpen={isInpaintModalOpen}
          onClose={handleInpaintModalClose}
          onSaveImage={handleSaveImage}
          imgId={`${selectedImage.id}`}
          onRefreshImages={onRefreshImages}
          imgPostToReplace={selectedImage.url} 
          isMediaGallery={!!mediaGalleryArr.find((x: any) => x.url === selectedImage.url)}
        />
      )}

      {/* PinturaModal - Enhanced with image source context */}
      {selectedImageIndex !== null && photos[selectedImageIndex] && selectedImage && (
        <PinturaModal
          imgSrc={selectedImage.url || ""}
          imgId={`${selectedImage.id}`}
          isModalOpen={isPinturaModalOpen}
          onClose={handlePinturaModalClose}
          onRefreshImages={async () => {
            if (onRefreshImages) {
               await onRefreshImages() 
            } 
          }}
          replaceImagePost={selectedImage.url} 
          isMediaGallery={!!mediaGalleryArr.find((x: any) => x.url === selectedImage.url)}
        />
      )}
    </div>
  );
};
export default AddPhoto;
