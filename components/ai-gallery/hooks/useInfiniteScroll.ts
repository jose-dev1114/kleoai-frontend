
import { useState, useEffect, useRef } from "react";

interface UseInfiniteScrollProps {
  loadMore: () => void;
  hasMore: boolean;
  loadingMore: boolean;
  threshold?: number;
}

export const useInfiniteScroll = ({ 
  loadMore, 
  hasMore, 
  loadingMore,
  threshold = 200 
}: UseInfiniteScrollProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isNearBottom, setIsNearBottom] = useState(false);

  useEffect(() => {
    const checkScrollBottom = () => {
      if (!scrollRef.current) return;
      
      const { scrollHeight, scrollTop, clientHeight } = scrollRef.current;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      
      // Check if we're close to the bottom based on threshold
      setIsNearBottom(distanceFromBottom < threshold);
    };
    
    const currentRef = scrollRef.current;
    if (currentRef) {
      currentRef.addEventListener("scroll", checkScrollBottom);
      // Check once on mount
      checkScrollBottom();
    }
    
    return () => {
      if (currentRef) {
        currentRef.removeEventListener("scroll", checkScrollBottom);
      }
    };
  }, [threshold]);
  
  // Trigger loadMore when near bottom and more items are available
  useEffect(() => {
    if (isNearBottom && hasMore && !loadingMore) {
      loadMore();
    }
  }, [isNearBottom, hasMore, loadMore, loadingMore]);
  
  return { scrollRef };
};
