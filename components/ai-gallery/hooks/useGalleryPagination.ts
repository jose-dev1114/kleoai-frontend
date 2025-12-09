import { useState, useCallback, useEffect } from "react";
import { GalleryItem } from "../types/gallery";
import { StyleSchemaExtended } from "@/utils/api.types";

interface UseGalleryPaginationProps {
  initialItems: StyleSchemaExtended[];
  itemsPerPage: number;
}

export const useGalleryPagination = ({
  initialItems,
  itemsPerPage
}: UseGalleryPaginationProps) => {
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [displayedItems, setDisplayedItems] = useState<StyleSchemaExtended[]>([]);

  // Update items function to handle external data changes
  const updateItems = useCallback((newItems: StyleSchemaExtended[]) => {
    const itemsToShow = newItems.slice(0, itemsPerPage);
    setDisplayedItems(itemsToShow);
    setPage(1);
    setHasMore(newItems.length > itemsPerPage);
  }, [itemsPerPage]);

  // Initialize displayed items when initialItems change
  useEffect(() => {
    updateItems(initialItems);
  }, [initialItems, updateItems]);
  
  // Load more items function for infinite scroll
  const loadMoreItems = useCallback(() => {
    if (loadingMore || !hasMore) return;
    
    setLoadingMore(true);
    
    // Small delay to show loading state, but much shorter than before
    setTimeout(() => {
      const nextPage = page + 1;
      const startIndex = (nextPage - 1) * itemsPerPage;
      const endIndex = nextPage * itemsPerPage;
      const newItems = initialItems.slice(startIndex, endIndex);
      
      if (newItems.length === 0) {
        setHasMore(false);
      } else {
        setDisplayedItems(prev => [...prev, ...newItems]);
        setPage(nextPage);
      }
      
      setLoadingMore(false);
    }, 300); // Reduced from 800ms to 300ms
  }, [hasMore, initialItems, loadingMore, page, itemsPerPage]);

  return {
    displayedItems,
    setDisplayedItems,
    hasMore,
    loadingMore,
    loadMoreItems,
    updateItems
  };
};
