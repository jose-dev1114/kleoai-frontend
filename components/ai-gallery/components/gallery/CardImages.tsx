import React, { useEffect, useState, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageStyle } from "@/utils/api.types";

interface CardImagesProps {
  isLoading: boolean;
  id?: string;
  images?: ImageStyle[]; // Add images prop to receive StyleSchema.images
}

const CardImages: React.FC<CardImagesProps> = ({ isLoading, id, images = [] }) => {
  const [imagesLoaded, setImagesLoaded] = useState<boolean[]>([false, false, false, false]);
  
  // Stock photo URLs to use as fallback when no real images are available
  const stockPhotos = [
   'https://placehold.co/100x100/gray/white?text=No image'
  ];
  
  // Determine which images to display: real images or fallback stock photos
  const cardPhotos = useMemo(() => {
    // If we have real images, use them
    if (images && images.length > 0) {
      // Get unique image URLs to prevent duplicates from source data
      const imageUrls = Array.from(new Set(images.map(img => img.url)));
      
      // Return only the unique images, don't fill empty slots
      return imageUrls;
    }
    
    // Fallback to stock photos if no real images
    // If we have an id, use it to generate a consistent set of images
    if (id !== undefined) {
      const seed = parseInt(id, 36) % stockPhotos.length; // Use id as a seed for consistency
      const result = [];
      
      // Generate 4 consistent images based on the id
      for (let i = 0; i < 4; i++) {
        const index = (seed + i) % stockPhotos.length;
        result.push(stockPhotos[index]);
      }
      
      return result;
    }
    
    // Final fallback to random if no id provided
    return [...stockPhotos].sort(() => 0.5 - Math.random()).slice(0, 4);
  }, [images, id]);

  // Track when individual images are loaded
  const handleImageLoad = (index: number) => {
    setImagesLoaded(prev => {
      const newState = [...prev];
      newState[index] = true;
      return newState;
    });
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      {[0, 1, 2, 3].map((index) => (
        <div
          key={index}
          className="aspect-square rounded-sm bg-gray-50 flex items-center justify-center overflow-hidden"
        >
          {isLoading ? (
            <Skeleton className="h-full w-full" />
          ) : cardPhotos[index] ? (
            <>
              {!imagesLoaded[index] && <Skeleton className="absolute h-full w-full" />}
              <img 
                src={cardPhotos[index]} 
                alt="" // Remove alt text to prevent flickering text
                className="h-full w-full object-cover"
                onLoad={() => handleImageLoad(index)}
                onError={(e) => {
                  // Fallback if image fails to load
                  e.currentTarget.src = 'https://placehold.co/100x100/gray/white?text=Image';
                  handleImageLoad(index);
                }}
                loading="eager" // Prioritize loading
                style={{ visibility: imagesLoaded[index] ? "visible" : "hidden" }}
              />
            </>
          ) : (
            // Empty slot - just show the gray background
            <div className="h-full w-full bg-gray-50"></div>
          )}
        </div>
      ))}
    </div>
  );
};

export default CardImages;
