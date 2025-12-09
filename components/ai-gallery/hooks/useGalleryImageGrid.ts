import { useState, useEffect } from "react";
import { useActionLoading } from "@/components/ai-gallery/hooks/useActionLoadingContext";

export const useGalleryImageGrid = (
  isLoadingImages: boolean,
  hasMore: boolean,
  loadMoreItems: () => void,
  loadingMore: boolean,
  containerRef?: React.RefObject<HTMLDivElement>
) => {
  // State to track which image is being hovered
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { isActionLoading, loadingAction } = useActionLoading();
  
  // State to control the minimum display time of skeleton loaders
  const [showSkeletonLoaders, setShowSkeletonLoaders] = useState(true);
  
  // New state to track newly generated images for animation
  const [newlyGenerated, setNewlyGenerated] = useState<string[]>([]);

  // Effect to handle the minimum display time for skeleton loaders
  useEffect(() => {
    if (isLoadingImages) {
      setShowSkeletonLoaders(true);
    } else {
      // If loading is done, set a timeout to hide the loaders after minimum display time
      // but don't immediately hide them to prevent flickering
      const timer = setTimeout(() => {
        setShowSkeletonLoaders(false);
      }, 300); // Reduced to 300ms for faster transition without flickering
      
      return () => clearTimeout(timer);
    }
  }, [isLoadingImages]);

  // Effect to clear hover state when action completes
  useEffect(() => {
    if (!isActionLoading && loadingAction === null) {
      // Reset hover state when action completes
      setHoveredIndex(null);
    }
  }, [isActionLoading, loadingAction]);
  
  // Setup infinite scrolling on the actual scroll container if provided
  useEffect(() => {
    const target = containerRef?.current ?? window;

    const handleScroll = () => {
      if (!hasMore || loadingMore || showSkeletonLoaders) return;

      if (containerRef?.current) {
        const el = containerRef.current;
        const { scrollTop, scrollHeight, clientHeight } = el;
        if (scrollHeight - scrollTop - clientHeight < 200) {
          loadMoreItems();
        }
      } else {
        // Fallback to window/document scroll if no container ref provided
        const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
        if (scrollHeight - scrollTop - clientHeight < 200) {
          loadMoreItems();
        }
      }
    };

    if (containerRef?.current) {
      containerRef.current.addEventListener('scroll', handleScroll);
      // initial check
      handleScroll();
      return () => {
        containerRef.current?.removeEventListener('scroll', handleScroll);
      };
    } else {
      window.addEventListener('scroll', handleScroll);
      handleScroll();
      return () => {
        window.removeEventListener('scroll', handleScroll);
      };
    }
  }, [hasMore, loadingMore, loadMoreItems, showSkeletonLoaders, containerRef]);

  // Handle mouse enter - only allow changing hover state when no action is loading
  const handleMouseEnter = (index: number) => {
    if (!isActionLoading) {
      setHoveredIndex(index);
    }
  };

  // Handle mouse leave - only allow changing hover state when no action is loading
  const handleMouseLeave = () => {
    if (!isActionLoading) {
      setHoveredIndex(null);
    }
  };
  
  // New function to mark newly generated images
  const markNewlyGenerated = (indices: string[]) => {
    setNewlyGenerated(indices);
    
    // Clear the newly generated state after animation completes
    setTimeout(() => {
      setNewlyGenerated([]);
    }, 1000); // A bit longer than animation duration to ensure it completes
  };

  return {
    hoveredIndex,
    showSkeletonLoaders,
    handleMouseEnter,
    handleMouseLeave,
    isActionLoading,
    newlyGenerated,
    markNewlyGenerated
  };
};
