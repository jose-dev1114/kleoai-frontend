/* eslint-disable react/no-unescaped-entities */
import HorizontalDots from "@/icons/post-cards/horizontal-dots.svg";
import {
  ChangeEvent,
  FC,
  MouseEvent,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import styles from "@/components/routes/mediagallery/media.module.scss";
import LottieJson from "@/lottie/spinner-lottie.json";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { PopoverTrigger } from "@radix-ui/react-popover";
import CrossSvg from "@/icons/cross.svg";
import Image from "next/image";
import { LottieSvg } from "@/components/lottie/lottie";
import { LoaderLottie } from "@/utils/loading-lottie";
import UpdateCompaignModal from "@/components/modals/update-tag";
import SearchBar from "@/components/search-bar/seach-bar";
import classNames from "classnames";
import Button from "@/components/button/button";
import PlusIcon from "@/icons/plus.svg";
import UploadIcon from "@/icons/upload-square.svg";
import CheckMarkIcon from "@/icons/checkmark.svg";
import EyeIcon from "@/icons/eye.svg";
import VerticalDotsIcon from "@/icons/threedots-vertical.svg";
import InfoCircleIcon from "@/icons/info-circle.svg";
import ClickDropdowns from "@/components/dropdown/click-dropdown";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import UploadMediaModal from "@/components/modals/upload-media";
import {
  MediaGallery,
  useMediaStore,
  useModalStore,
  useUserStore,
} from "../../../../store";
import { toast } from "sonner";
import { formatFileSize, getFileType, imageUrlToFile } from "@/utils/handlers";
import { handleErrorRequest } from "@/utils/error-handler";
import {
  createMediaGallery,
  deleteUserMedia,
  fetchMediaGallery,
  updateUserMedia,
  toggleStyleImageFavorite,
} from "@/utils/api.service";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import useClickOutside from "@/components/MultiChipInput/useClickOutside";
import VideoPreview from "@/components/video-preview";
import PlayIcon from "@/icons/play-icon.svg";
import NoSearchResult from "@/imgs/NoSearchResult.png";
import NoMediaImage from "@/imgs/nomedia.png";
import { toastError } from "@/utils/toasters";
import PageHead from "@/components/page-head";
import Head from "next/head";
import SelectionCheckbox from "../gallery/SelectionCheckbox";
import FloatingDeleteButton from "../gallery/FloatingDeleteButton";
import { Loader } from "@/utils/loading";
import { usePostActions } from "../../../../hooks/usePostActions";
import { ActionLoadingProvider } from "../../hooks/useActionLoadingContext";
import { useActionLoading } from "../../hooks/useActionLoadingContext";
import ActionButton from "../gallery/hover-actions/ActionButton";
import InpaintModal from "@/components/modals/inpaint";
import PinturaModal from "@/components/modals/pintura";
import { Star, Download, Edit, Wand2 } from "lucide-react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";

export interface Counts {
  draftsCount: Record<string, number>;
  failedCount: Record<string, number>;
  postsCount: Record<string, number>;
  scheduledCount: Record<string, number>;
}

const filters = [
  {
    value: "all",
    label: "All Media",
  },
  {
    value: "image",
    label: "Images",
  },
  {
    value: "video",
    label: "Videos",
  },
];

export const allowedColors = [
  "#7C3AED",
  "#C026D3",
  "#DB2777",
  "#F43F5E",
  "#EA580C",
  "#F59E0B",
  "#EAB308",
  "#22C55E",
  "#06B6D4",
  "#374151",
  "#C4B5FD",
  "#F0ABFC",
  "#F9A8D4",
  "#FDA4AF",
  "#FDBA74",
  "#FDE68A",
  "#FEF08A",
  "#BBF7D0",
  "#A5F3FC",
  "#D1D5DB",
];

const MenuPopoverImage: FC<{
  onEditClick: () => void;
  onDeleteClick: () => void;
  onFocus: (focused: boolean) => void;
  loadingDelete?: boolean;
  disabled?: boolean;
  children: ReactNode;
  id: number | string;
  classNameTriggerButton: string;
}> = ({
  onEditClick,
  classNameTriggerButton,
  onDeleteClick,
  children,
  id,
  onFocus,
  loadingDelete,
  disabled,
}) => {
  return (
    <Popover key={id} onOpenChange={(open) => onFocus(open)}>
      <PopoverTrigger className={classNameTriggerButton}>
        {children}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={4}
        className={styles.popovercontent}
      >
        <button
          onClick={() => {
            onEditClick();
          }}
          disabled={!!disabled || loadingDelete}
        >
          Rename
        </button>
        <button
          onClick={() => onDeleteClick()}
          disabled={!!disabled || loadingDelete}
        >
          {loadingDelete ? "Removing.." : "Remove"}
        </button>
      </PopoverContent>
    </Popover>
  );
};

export const ImageContent: FC<{
  imageObject: MediaGallery;
  previewOnly?: boolean;
  classNamesStyle?: any;
  children?: ReactNode;
  onClick?: () => void;
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onSelectionChange?: (id: string, selected: boolean) => void;
  fetchMedia?: (skip?: boolean) => void;
}> = ({ imageObject, classNamesStyle, previewOnly, children, onClick, isSelectionMode = false, isSelected = false, onSelectionChange, fetchMedia }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [loadingImage, setLoadingImage] = useState(true);
  const [loadingDelete, setLoadingDelete] = useState<boolean>(false);
  const [loadingUpdate, setLoadingUpdate] = useState<boolean>(false);
  const [isFavorite, setIsFavorite] = useState(imageObject.isFavorite || false);
  const [isInpaintModalOpen, setIsInpaintModalOpen] = useState(false);
  const [isPinturaModalOpen, setIsPinturaModalOpen] = useState(false);
  const [isMagicEraseLoading, setIsMagicEraseLoading] = useState(false);
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [isCreatePostLoading, setIsCreatePostLoading] = useState(false);
  const { setUserGallery, setUpdateModal } = useMediaStore();
  const { globalUser: user } = useUserStore();
  const { setShowModal } = useModalStore();
  const { handleCreateSinglePost } = usePostActions();
  const { setLoadingAction, isImageActionLoading } = useActionLoading();

  useClickOutside(containerRef, (event) => {
    let _event = event as any;
    let innerText = _event?.target?.innerText ?? null;
    if (innerText !== "Remove" && innerText !== "Rename") {
      setFocused(false);
      setHover(false);
    }
  });

  const handleDeleteTag = async (id: string) => {
    try {
      setLoadingDelete(true);
      const deleteTag = await deleteUserMedia(id);
      setLoadingDelete(false);

      if (deleteTag) {
        let prevstate = useMediaStore.getState().mediagallery;

        if (prevstate) {
          setUserGallery(prevstate?.filter((tt) => tt.id !== id));
        }

        toast.success("Media has been deleted", {
          duration: 5000,
        });
      }
    } catch (e) {
      setLoadingDelete(false);
      toastError("Tags", handleErrorRequest(e));
    }
  };

 
 
  const noSubscription = user?.subscription === null
  const handleMagicEraseClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (noSubscription) {
      setShowModal("showUpgradeModal", true);
      return;
    }
    
    if (imageObject.previewlink) {
      setIsMagicEraseLoading(true);
      setIsInpaintModalOpen(true);
    }
  };
  
  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (noSubscription) {
      setShowModal("showUpgradeModal", true);
      return;
    }
    
    setIsEditLoading(true);
    setIsPinturaModalOpen(true);
    
    setTimeout(() => {
      setIsEditLoading(false);
    }, 500);
  };
  
  const handleCreatePostClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (imageObject.previewlink) {
      try {
        setIsCreatePostLoading(true);
        
        await handleCreateSinglePost(new Date(), imageObject.previewlink);
          
      } catch (error) {
        console.error('Error creating post with image:', error);
        toastError('Create Post', handleErrorRequest(error));
      } finally {
        setIsCreatePostLoading(false);
      }
    }
  };
  
  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Optimistically update the UI immediately
    const newFavoriteState = !isFavorite;
    setIsFavorite(newFavoriteState);
    
    // Update the media gallery store immediately for optimistic UI
    const prevState = useMediaStore.getState().mediagallery;
    if (prevState) {
      setUserGallery(
        prevState.map((item) =>
          item.id === imageObject.id 
            ? { ...item, isFavorite: newFavoriteState }
            : item
        )
      );
    }
    
    try {
      // Call API in the background
      await toggleStyleImageFavorite(imageObject.id, true);
      
      toast.success(
        newFavoriteState ? "Added to favorites" : "Removed from favorites",
        { duration: 3000 }
      );
      
    } catch (error) {
      console.error("Error toggling favorite:", error);
      
      // Rollback optimistic update on error
      setIsFavorite(!newFavoriteState);
      
      const currentState = useMediaStore.getState().mediagallery;
      if (currentState) {
        setUserGallery(
          currentState.map((item) =>
            item.id === imageObject.id 
              ? { ...item, isFavorite: !newFavoriteState }
              : item
          )
        );
      }
      
      toastError("Favorites", handleErrorRequest(error));
    }
  };
  
  const handleDownloadClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      if (imageObject.previewlink) {
        const randomString = Math.random().toString(36).substring(2, 8);
        const fileName = `My-Kleo-Creation-${randomString}`;
        
        const response = await fetch(imageObject.previewlink, {
          headers: {
            "ngrok-skip-browser-warning": "true"
          }
        });
        const blob = await response.blob();
        
        const blobUrl = window.URL.createObjectURL(blob);
        
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = `${fileName}.png`;
        document.body.appendChild(link);
        link.click();
        
        setTimeout(() => {
          document.body.removeChild(link);
          window.URL.revokeObjectURL(blobUrl);
        }, 100);
      }
    } catch (error) {
      console.error("Error downloading image:", error);
    }
  };
  
  const handleInpaintModalClose = () => {
    setIsInpaintModalOpen(false);
    setIsMagicEraseLoading(false);
  };
  
  const handleSaveImage = async (newImageUrl: string) => {
    console.log("Inpainted image saved:", newImageUrl);
    setIsInpaintModalOpen(false);
    setIsMagicEraseLoading(false);
    
   
  };
  
  const refreshImages = async () => {
    if (!fetchMedia) return;
    // Refresh the media gallery
     await fetchMedia(true);
  };

  return (
    <div 
      className={`aspect-square rounded-md overflow-hidden shadow-sm relative group transition-opacity duration-300`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => !focused && setHover(false)}
      onClick={() => onClick?.()}
    >
      {/* Image loading skeleton */}
      {loadingImage && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse"></div>
      )}

      {/* Selection Checkbox with container-controlled visibility */}
      <div className={`absolute top-2 left-2 z-20 transition-opacity duration-200 ${
        ((isSelectionMode || hover || isSelected) && !loadingDelete) ? 'opacity-100' : 'opacity-0'
      }`}>
        <SelectionCheckbox 
          isSelected={isSelected}
          isHovering={hover || loadingImage}
          onClick={(e) => {
            e.stopPropagation();
            onSelectionChange?.(imageObject.id, !isSelected);
          }}
          isDisabled={loadingDelete || loadingUpdate}
        />
      </div>

      {imageObject.fileType.includes("video") ? (
        <>
          <VideoPreview
            videoSrc={imageObject.previewlink}
            isHovered={hover}
            onLoad={() => {
              setLoadingImage(false);
            }}
          />
          <PlayIcon className="absolute bottom-2 left-2 w-6 h-6 text-white z-10" />
        </>
      ) : (
        <img
          className={`w-full h-full object-cover transition-opacity duration-300 ${!loadingImage ? 'opacity-100' : 'opacity-0'}`}
          src={imageObject.previewlink}
          alt="Image"
          onLoad={() => {
            setLoadingImage(false);
          }}
          onError={(e) => {
            e.currentTarget.src = 'https://placehold.co/500x500/gray/white?text=Image';
            setLoadingImage(false);
          }}
        />
      )}

      {!previewOnly && (
        <>
          {/* New hover action buttons */}
          {hover && (
            <>
              {/* Image-only buttons (Magic Erase and Edit) */}
              {!imageObject.fileType.includes("video") && (
                <>
                  {/* Top row buttons - inline */}
                  <ActionButton
                    onClick={handleMagicEraseClick}
                    isLoading={isMagicEraseLoading}
                    isDisabled={false}
                    text="Magic Erase"
                    className="absolute top-2 right-20 z-20 h-8 w-24 px-2 border-none transition-opacity duration-200 opacity-100 text-xs whitespace-nowrap"
                  />
                  
                  <ActionButton
                    onClick={handleEditClick}
                    isLoading={isEditLoading}
                    isDisabled={false}
                    text="Edit"
                    className="absolute top-2 right-2 z-20 h-8 w-16 px-2 border-none transition-opacity duration-200 opacity-100 text-xs"
                  />
                </>
              )}
              
              {/* Common buttons for both images and videos */}
              <ActionButton
                onClick={handleCreatePostClick}
                isLoading={isCreatePostLoading}
                isDisabled={false}
                text="Create Post"
                className="absolute bottom-2 left-2 right-20 z-20 h-8 bg-gradient-to-r from-[#f723f7]/70 to-[#9333ea]/70 hover:from-[#f723f7]/80 hover:to-[#9333ea]/80 px-3 border-none transition-opacity duration-200 opacity-100 text-xs"
              />
              
              <ActionButton
                onClick={handleFavoriteClick}
                isLoading={false}
                isDisabled={false}
                icon={<Star size={16} fill={isFavorite ? "#f723f7" : "none"} color={isFavorite ? "#f723f7" : "white"} />}
                className="absolute bottom-2 right-11 z-20 h-8 w-8 border-none transition-opacity duration-200 opacity-100"
              />
              
              <ActionButton
                onClick={handleDownloadClick}
                isLoading={false}
                isDisabled={false}
                icon={<Download size={16} color="white" />}
                className="absolute bottom-2 right-2 z-20 h-8 w-8 border-none transition-opacity duration-200 opacity-100"
              />
            </>
          )}
        </>
      )}
      {children}
      
      {/* Modals */}
      {imageObject.previewlink && (
        <>
          <InpaintModal
            imgSrc={imageObject.previewlink}
            isModalOpen={isInpaintModalOpen}
            onClose={handleInpaintModalClose}
            onSaveImage={handleSaveImage}
            imgId={imageObject.id}
            isMediaGallery={true}
            onRefreshImages={refreshImages}
          />
          
          <PinturaModal 
            imgSrc={imageObject.previewlink} 
            imgId={imageObject.id}
            isMediaGallery={true}
            isModalOpen={isPinturaModalOpen}
            onClose={() => {
              setIsPinturaModalOpen(false);
              setIsEditLoading(false);
            }}
            onRefreshImages={refreshImages} 
          />
        </>
      )}
    </div>
  );
};

const MediaGalleryComponent = () => {
  const inputHiddenRef = useRef<HTMLInputElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const { setShowModal, showUploadMediaModal, setShowExternalUpload } =
    useModalStore();
  const [nameInput, setNameInput] = useState<string>("");
  const [filterBy, setFilterBy] = useState<string>("all");
  const [uploadLoading, setUploadLoading] = useState<boolean>(false);
  const [cameFromUpload, setCFP] = useState<boolean>(false);
  const [resultUploaded, setResultUploaded] = useState<null | MediaGallery[]>(
    null
  );
  const [search, setSearch] = useState("");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState<boolean>(false);
  
  // Selection state management
  const [isSelectionMode, setIsSelectionMode] = useState<boolean>(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const {
    page,
    setPageState,
    setUserGallery,
    updateState,
    mediagallery,
    updateModal,
    isScrolledToBottom,
    setUpdateModal,
  } = useMediaStore();
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [loading, setLoading] = useState<boolean>(true);

  // Selection handling functions
  const handleSelectionChange = (id: string, selected: boolean) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(id);
      } else {
        newSet.delete(id);
      }
      return newSet;
    });
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    if (isSelectionMode) {
      setSelectedItems(new Set()); // Clear selections when exiting selection mode
    }
  };

  const selectAll = () => {
    if (mediagallery) {
      setSelectedItems(new Set(mediagallery.map(item => item.id)));
    }
  };

  const clearSelection = () => {
    setSelectedItems(new Set());
  };

  // Bulk delete functionality
  const handleBulkDelete = async () => {
    if (selectedItems.size === 0) return;

    setIsDeleting(true);
    const deletePromises = Array.from(selectedItems).map(id => deleteUserMedia(id));

    try {
      await Promise.all(deletePromises);
      
      // Refresh gallery data from server
      await fetchMedia(true);

      toast.success(`${selectedItems.size} item(s) deleted successfully`, {
        duration: 5000,
      });

      // Clear selection and exit selection mode
      setSelectedItems(new Set());
      setIsSelectionMode(false);
    } catch (error) {
      console.error("Error deleting items:", error);
      toast.error("Failed to delete some items", {
        duration: 5000,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClearSelection = () => {
    setSelectedItems(new Set());
    setIsSelectionMode(false);
  };

  const { globalUser } = useUserStore();

  const fetchMedia = useCallback(async (skip: boolean = false) => {
    try {
      // if (page.lastSearch && page.lastSearch === search) {
      //   return;
      // }

      const result = await fetchMediaGallery(
        page.index,
        page.size,
        filterBy,
        skip ? "" : debouncedSearch,
        showFavoritesOnly
      );

      if (result && result.totalCount === 0x0 && result.totalPages === 0x1) {
        setUserGallery([]);
      }

      if (
        !skip &&
        ((filterBy && filterBy !== "all") ||
          (debouncedSearch.length && Array.isArray(result?.mediagallery)) ||
          showFavoritesOnly)
      ) {
        debouncedSearch.length &&
          setPageState({ lastSearch: debouncedSearch, index: 0x0 });
        setUserGallery(result?.mediagallery);
      } else if (result?.mediagallery) {
        if (skip || showFavoritesOnly) {
          // When skipping (e.g., after delete/upload) or filtering favorites, replace the entire gallery
          setUserGallery(result.mediagallery);
        } else {
          // Normal pagination - merge with existing data
          let prevTags = useMediaStore.getState().mediagallery;
          let ids = (prevTags ?? []).map((l) => l.id);
          let filtered = [
            ...(prevTags ?? []),
            ...(result?.mediagallery ?? []).filter((l) => !ids.includes(l.id)),
          ];

          setUserGallery(filtered);
        }
      }

      updateState("isScrolledToBottom", false);
      updateState("mediaCount", result.totalCount);
      setLoading(false);

      if (typeof result?.totalPages === "number") {
        setPageState({
          total: result.totalPages,
        });
      }
    } catch (e) {
      updateState("isScrolledToBottom", false);
      setLoading(false);
      console.log(e);
      toastError("Fetch Media", handleErrorRequest(e));
    }
  }, [page.index, page.size, filterBy, debouncedSearch, showFavoritesOnly, setUserGallery, setPageState, updateState]);

  const handleUpdateMedia = async () => {
    try {
      if (!nameInput || nameInput.length > 38) {
        return;
      }

      if (!updateModal) {
        return;
      }

      setUploadLoading(true);

      await updateUserMedia(updateModal.id, nameInput);

      setUploadLoading(false);

      // if (resultUploaded) {
      //   setResultUploaded(null);
      //   let prevstate = useMediaStore.getState().mediagallery;
      //   setUserGallery([resultUploaded, ...(prevstate ?? [])]);
      // }

      setShowModal("showUploadMediaModal", null);
      updateState("updateModal", null);

      let prev = useMediaStore.getState().mediagallery;

      if (prev) {
        setUserGallery(
          prev?.map((tt) =>
            tt.id === updateModal.id ? { ...tt, name: nameInput } : tt
          )
        );
      }

      toast.success("Media has been updated", {
        duration: 5000,
      });
    } catch (e) {
      setUploadLoading(false);
      console.log(e);
      toastError("Tags", handleErrorRequest(e));
    }
  };

  const handleUploadChange = async (event: ChangeEvent<HTMLInputElement>) => {
    // const selectedFile = event.target.files?.[0x0];
    // event.target.value = "";
    let toUpload: Record<string, File> = {};

    setUploadLoading(true);

    for (let selectedFileKey of Object.keys(event.target?.files ?? [])) {
      if (String(selectedFileKey).match(/^\d+$/)) {
        let selectedFile = event.target.files?.[Number(selectedFileKey)];
        if (selectedFile) {
          const validTypes = [
            "image/png",
            "image/jpeg",
            "video/mp4",
            "video/mov",
            "video/avi",
            "image/webp",
          ];
          const maxSize = 25 * 1024 * 1024;

          if (!validTypes.includes(selectedFile.type)) {
            toastError(
              "Upload Media",
              "Media type incompatible, Allowed extensions: JPG and PNG and MP4, MOV"
            );
            return;
          }

          if (selectedFile.size > maxSize) {
            toastError(
              "Upload Media",
              "Media size exceeds 25 MB. Please upload a smaller file."
            );
            return;
          }

          let name = generateDefaultName(selectedFile);
          console.log("NEW NAME", name);
          setNameInput(name);
          setResultUploaded(null);
          setShowModal("showUploadMediaModal", selectedFile);
          console.log(name);

          toUpload[name] = selectedFile;

          // handleUpload(name, selectedFile);
        }
      }
    }

    setUploadLoading(true);

    // Show loading toast while uploading (no explicit infinite duration)
    const uploadingToastId = toast.loading("Uploading media");

    await Promise.all(
      Object.entries(toUpload).map(([name, file]) => {
        return handleUpload(name, file);
      })
    );

    setUploadLoading(false);

    // Refresh gallery data from server after upload
    await fetchMedia(true);

    // Replace loading toast with success toast
    toast.success(
      Object.keys(toUpload).length > 1
        ? "Media files uploaded successfully."
        : "Media uploaded successfully.",
      { id: uploadingToastId }
    );
  };

  const handleUpload = async (nameFile: string, fileUploaded: File) => {
    try {
      if (!nameFile || nameFile.length > 38) {
        toastError(
          "Upload Media",
          "Name must be valid and maximum 38 Characters"
        );
        return;
      }
      if (!fileUploaded) {
        toastError("Upload Media", "Something went wrong, Please upload again");
        return;
      }

      const result = await createMediaGallery(nameFile, fileUploaded);

      if (result?.status && result?.content) {
        // toast.success("Media uploaded successfully");
        setResultUploaded((p) => [result?.content, ...(p ?? [])]);
      }
    } catch (e) {
      console.log(e);
      toastError("Upload Media", handleErrorRequest(e));
    }
  };

  const uid = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  const generateDefaultName = (file: File) => {
    if (!file) return "";
    return `${file.name.replace(/\..*/g, "").slice(0x0, 18)}-${uid()}`;
  };

  const hasMorefacts = (_page: number, limit: number, total: number) => {
    const startIndex = (_page - 1) * limit + 1;
    return total === 0 || startIndex < total - 1;
  };

  useEffect(() => {
    setLoading(true);
    page.index !== 0x0 && setPageState({ index: 0x0 });
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 1000);

    return () => {
      clearTimeout(handler);
    };
  }, [search, page.index, setPageState]);

  useEffect(() => {
    fetchMedia();
  }, [page.index, debouncedSearch, filterBy, showFavoritesOnly, fetchMedia]);

  useEffect(() => {
    if (updateModal) {
      setNameInput(updateModal.name);
      setShowModal("showUploadMediaModal", true);
    }
  }, [updateModal, setShowModal]);

  useEffect(() => {
    const handleScroll = () => {
      let statetags = useMediaStore.getState();
      let prevTags = statetags.mediagallery;

      if (pageRef.current && prevTags !== null) {
        const { scrollTop, scrollHeight, clientHeight } = pageRef.current;
        let result = scrollTop + clientHeight >= scrollHeight;

        if (
          statetags.mediagallery &&
          result &&
          hasMorefacts(
            statetags.page.index,
            statetags.page.size,
            statetags.page.total
          ) &&
          (statetags.mediaCount === 0x0 ||
            statetags.mediagallery.length !== statetags.mediaCount) &&
          !statetags.isScrolledToBottom
        ) {
          console.log("Increase page:", statetags.page.index + 1);
          updateState("isScrolledToBottom", true);
          setPageState({ index: statetags.page.index + 1 });
        }
      }
    };
    const scrollableElement = pageRef.current;

    scrollableElement?.addEventListener("scroll", handleScroll);
    return () => {
      scrollableElement?.removeEventListener("scroll", handleScroll);
    };
  }, [pageRef]);

  useEffect(() => {
    return () => {
      setPageState({
        index: 0,
        size: 20,
        lastSearch: "",
        total: 0,
      });
      setUpdateModal(null);
      updateState("isScrolledToBottom", false);
      setShowModal("showUploadMediaModal", null);
      setShowExternalUpload(false);
      setCFP(false);
    };
  }, [setPageState, setUpdateModal, updateState, setShowModal, setShowExternalUpload]);

  useEffect(() => {
    const scrollableElement = pageRef.current;
    let statetags = useMediaStore.getState();

    if (
      statetags.mediaCount !== 0x0 &&
      mediagallery &&
      mediagallery.length === statetags.mediaCount &&
      statetags.isScrolledToBottom
    ) {
      updateState("isScrolledToBottom", false);
    }

    if (
      !search.length &&
      scrollableElement &&
      scrollableElement?.scrollHeight === scrollableElement?.clientHeight &&
      mediagallery?.length &&
      statetags.page.total !== 0x0 &&
      statetags.page.total - 0x1 > statetags.page.index
    ) {
      console.log("Fill content page:", statetags.page.index + 1);
      setPageState({ index: statetags.page.index + 0x1 });
    }
  }, [pageRef, mediagallery]);

  useEffect(() => {
    setLoading(true);
    setUserGallery?.([]);
    fetchMedia(true);
  }, [globalUser?.primaryOrganization, setUserGallery, fetchMedia]);

  return (
    <ActionLoadingProvider>
      <div className={styles.mediaPage}>
        <input
          ref={inputHiddenRef}
          type="file"
          accept="image/png, image/jpg, image/jpeg, video/mp4, video/mov"
          onChange={handleUploadChange}
          multiple
          style={{ position: "absolute", opacity: "0", width: "0" }}
        />

   

        <div className={classNames(styles.pagecontent)} ref={pageRef}>
          <div className={styles.content}>
            <div className={styles.divider}>
              <div className={styles.left}>
                <div className="flex items-center gap-4">
                  
                  <div style={{ width: '106px', height: '36px' }}>
                    <ClickDropdowns
                      // disabled={!mediagallery || !mediagallery.length}
                      currentValue={
                        filters.find((l) => l.value === filterBy)?.label ??
                        "All Media"
                      }
                      buttonClassName={`${styles.buttonDropdownStyle} bg-white w-[106px]`}
                      buttonContainerClassName={styles.containerDropdown}
                      actionClassName={styles.actionStyle}
                      availableValues={filters.map((l) => l.label)}
                      handleSelect={() => {}}
                      handleSelectIndex={(index) => {
                        if (filters[index].value !== filterBy) {
                          setPageState({ index: 0x0 });
                          setLoading(true);
                          setFilterBy(filters[index].value);
                        }
                      }}
                    />
                  </div>
                  
                  <Button
                    className="!bg-white border border-gray-300 hover:!bg-gray-50 rounded-md flex items-center justify-center"
                    variant="default"
                    // disabled={loading}
                    onClick={() => inputHiddenRef?.current?.click()}
                    style={{ width: '106px', height: '32px', padding: '8px 12px' }}
                  >
                    <span style={{ 
                      color: '#374151', 
                      fontFamily: 'Inter', 
                      fontSize: '12px', 
                      fontWeight: 600, 
                      lineHeight: '160%' 
                    }}>Upload Media</span>
                  </Button>
                </div>
              </div>
              
              <div className={styles.right}>
                <div className="flex items-center space-x-2 px-0 py-[10px] z-56">
                  <Checkbox 
                    id="show-favorites" 
                    checked={showFavoritesOnly} 
                    isWeird
                    onCheckedChange={(checked) => {
                      setShowFavoritesOnly(checked === true);
                      setPageState({ index: 0x0 });
                      setLoading(true);
                    }}
                    disabled={loading}
                    className="text-neutral-600  "
                  />
                  <label 
                    htmlFor="show-favorites" 
                    className={`text-sm font-medium text-neutral-600 ${loading ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                  >
                    Show favorites only
                  </label>
                </div>
              </div>
            </div>

            <div
              className={classNames(
                "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4",
                !loading &&
                  (!mediagallery || !mediagallery.length) &&
                  "flex items-center justify-center min-h-[400px]"
              )}
            >
              {loading || (mediagallery && mediagallery.length) ? (
                !loading && mediagallery && mediagallery.length ? (
                  <PhotoProvider loop maskOpacity={1} maskClassName="photo-view-mask-black">
                    {mediagallery
                      ?.filter((image) => !showFavoritesOnly || image.isFavorite)
                      ?.map((image) => (
                        image.fileType?.includes("video") ? (
                          <ImageContent
                            imageObject={image}
                            key={image.id}
                            isSelectionMode={isSelectionMode}
                            isSelected={selectedItems.has(image.id)}
                            onSelectionChange={handleSelectionChange}
                            fetchMedia={fetchMedia}
                          />
                        ) : (
                          <PhotoView src={image.previewlink} key={`pv-${image.id}`}>
                            <div>
                              <ImageContent
                                imageObject={image}
                                isSelectionMode={isSelectionMode}
                                isSelected={selectedItems.has(image.id)}
                                onSelectionChange={handleSelectionChange}
                                fetchMedia={fetchMedia}
                              />
                            </div>
                          </PhotoView>
                        )
                      ))}
                  </PhotoProvider>
                ) : (
                  new Array(8)
                    .fill(null)
                    .map((_, i) => (
                      <div key={i} className="group relative">
                        <div className="overflow-hidden rounded-md bg-white shadow-sm">
                          <div className="aspect-square rounded-sm bg-gray-50 flex items-center justify-center overflow-hidden">
                            <Skeleton className="h-full w-full" />
                          </div>
                        </div>
                      </div>
                    ))
                )
              ) : search && search.length ? (
                <div className="col-span-full flex flex-col items-center justify-center py-12 px-4">
                  <div className="w-52 h-52 mb-6 flex items-center justify-center">
                    <Image
                      src={NoSearchResult}
                      alt="No result"
                      width={205}
                      height={205}
                      className="opacity-60"
                    />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No media found</h3>
                  <p className="text-sm text-gray-500 text-center">Try searching for something else</p>
                </div>
              ) : (
                <div className="col-span-full flex flex-col items-center justify-center py-12 px-4 bg-white rounded-md">
                  <div className="w-52 h-52 mb-6 flex items-center justify-center">
                    <Image
                      src={NoMediaImage}
                      alt="No media"
                      width={205}
                      height={205}
                      className="opacity-60"
                    />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload something awesome</h3>
                  <p className="text-sm text-gray-500 text-center max-w-sm">
                    It's empty now, but your best uploads are just a click away
                  </p>
                </div>
              )}
            </div>
            <LottieSvg
              lottieJson={LottieJson}
              style={{ background: "transparent" }}
              loop
              autoPlay
              className={classNames(
                styles.loadingAnimation,
                isScrolledToBottom &&
                  (page.total === 0x0 || page.total - 0x1 >= page.index) &&
                  styles.active
              )}
              color={"#F723F7"}
              trigger={true}
            />
          </div>
        </div>
        
        {/* Floating Delete Button */}
        <FloatingDeleteButton
          selectedCount={selectedItems.size}
          onDelete={handleBulkDelete}
          onClearSelection={handleClearSelection}
          setIsDeletingSelected={setIsDeleting}
        />
      </div>
    </ActionLoadingProvider>
  );
};

 

export default MediaGalleryComponent;
