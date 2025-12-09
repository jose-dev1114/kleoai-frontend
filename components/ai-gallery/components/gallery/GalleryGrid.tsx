import React, { useEffect, useRef, useState, useCallback } from "react";
import GalleryCard from "../GalleryCard";
import { StyleSchemaExtended } from "@/utils/api.types";
import { Skeleton } from "@/components/ui/skeleton";
import { ActionLoadingProvider } from "../../hooks/useActionLoadingContext";

interface GalleryGridProps {
  items: StyleSchemaExtended[];
  isLoading: boolean;
  isSavingInProgress: boolean;
  isDeleteConfirmActive: boolean;
  setIsDeleteConfirmActive: (isActive: boolean) => void;
  selectedItems: string[];
  onSelectionToggle: (id: string) => void;
  isSelectionMode: boolean;
  onTitleUpdate?: (id: string, newTitle: string) => void;
  onDelete?: (id: string) => void;
  isDeletingSelected?: boolean;
  hasMore?: boolean;
  loadingMore?: boolean;
  loadMoreItems?: () => void;
  activeTab?: string; // New prop to determine which tab is active
}

const GalleryGrid: React.FC<GalleryGridProps> = ({
  items,
  isLoading,
  isSavingInProgress,
  isDeleteConfirmActive,
  setIsDeleteConfirmActive,
  selectedItems,
  onSelectionToggle,
  isSelectionMode,
  onTitleUpdate,
  onDelete,
  isDeletingSelected = false,
  hasMore = false,
  loadingMore = false,
  loadMoreItems = () => {},
  activeTab = "creations" // Default to creations tab
}) => {
  // Create a ref for the grid container
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  // Track items that are definitely out of view, not the other way around
  const [hiddenItems, setHiddenItems] = useState<string[]>([]);
  // Track scroll direction
  const [isScrollingDown, setIsScrollingDown] = useState(true);
  const lastScrollY = useRef(0);
  console.log(items, 'itemsaaaaaaa')
  // Track scroll direction
  const handleScroll = useCallback(() => {
    const currentScrollY = window.scrollY;
    const scrollingDown = currentScrollY > lastScrollY.current;
    
    // If we're scrolling up, make all cards visible
    if (!scrollingDown && lastScrollY.current > 0) {
      setHiddenItems([]); // Clear all hidden items when scrolling up
    }
    
    setIsScrollingDown(scrollingDown);
    lastScrollY.current = currentScrollY;
  }, []);
  
  // Use intersection observer for infinite scrolling and visibility control
  useEffect(() => {
    // Add scroll event listener
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll]);
  
  useEffect(() => {
    // Observer for loading more items
    const loadMoreObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMoreItems();
        }
      },
      {
        rootMargin: '100px',
      }
    );

    // Observer for card visibility with a negative top margin to make cards disappear earlier
    const cardObserver = new IntersectionObserver(
      (entries) => {
        // Process all entries in a single batch update
        const itemsToShow: string[] = [];
        const itemsToHide: string[] = [];
        
        // Only process entries if scrolling down
        // When scrolling up, we already reset hiddenItems to [] in handleScroll
        if (isScrollingDown) {
          entries.forEach((entry) => {
            const itemId = entry.target.getAttribute('data-item-id');
            if (itemId) {
              if (entry.isIntersecting) {
                itemsToShow.push(itemId);
              } else {
                itemsToHide.push(itemId);
              }
            }
          });
          
          if (itemsToShow.length) {
            setHiddenItems(prev => prev.filter(id => !itemsToShow.includes(id)));
          }
          
          if (itemsToHide.length) {
            setHiddenItems(prev => [...prev, ...itemsToHide.filter(id => !prev.includes(id))]);
          }
        }
      },
      { 
        // This makes cards disappear a few pixels before they leave the viewport
        // Use a smaller threshold for better performance during fast scrolls
        rootMargin: '-20px 0px',
        threshold: 0.05 // Trigger with just 5% visibility
      }
    );

    // Observe the load more sentinel
    if (loadMoreRef.current) {
      loadMoreObserver.observe(loadMoreRef.current);
    }

    // Observe all card elements
    const cardElements = document.querySelectorAll('[data-item-id]');
    cardElements.forEach((element) => {
      cardObserver.observe(element);
    });

    return () => {
      loadMoreObserver.disconnect();
      cardObserver.disconnect();
    };
  }, [hasMore, loadingMore, loadMoreItems, items, isScrollingDown]);


  // Function to render skeleton cards
  const renderSkeletonCards = (count: number) => {
    return Array.from({ length: count }).map((_, index) => (
      <div key={`skeleton-${index}`}>
        <div className="group relative">
          <div className="overflow-hidden rounded-md bg-white shadow-sm">
            <div className="p-3">
              <div className="grid grid-cols-2 gap-2">
                {[0, 1, 2, 3].map((imgIndex) => (
                  <div
                    key={imgIndex}
                    className="aspect-square rounded-sm bg-gray-50 flex items-center justify-center overflow-hidden"
                  >
                    <Skeleton className="h-full w-full" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-2">
            <div className="mt-3 mb-1">
              <Skeleton className="h-6 w-3/4 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    ));
  };
  return (
    <ActionLoadingProvider>
      <div ref={gridContainerRef} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 ">
        {(
          items.map((item) => (
            <div 
              key={item.id} 
              data-item-id={item.id}
              className={`transition-opacity duration-300 ${!hiddenItems.includes(item.id) ? 'opacity-100' : 'opacity-0'}`}
            >
              <GalleryCard
                id={item.id}
                title={item.name}
                emoji={item.emoji}
                images={item.images}
                onTitleUpdate={onTitleUpdate}
                onDelete={onDelete}
                isSavingInProgress={isSavingInProgress}
                isDeleteConfirmActive={isDeleteConfirmActive}
                setIsDeleteConfirmActive={setIsDeleteConfirmActive}
                isSelected={selectedItems.includes(item.id)}
                onSelectionToggle={onSelectionToggle}
                isSelectionMode={isSelectionMode}
                isDeletingSelected={isDeletingSelected}
              />
            </div>
          ))
        )}
        {loadingMore && (
          // Loading more skeletons
          Array.from({ length: 4 }).map((_, index) => (
            <div key={`loading-more-${index}`} className="w-full aspect-square rounded-lg overflow-hidden">
              <Skeleton className="w-full h-full" />
            </div>
          ))
        )}
        {/* Invisible element to trigger loading more items */}
        <div ref={loadMoreRef} className="h-4 w-full"></div>
      </div>
    </ActionLoadingProvider>
  );
};

export default GalleryGrid;
