import React from "react";
import SkeletonLoaders from "./SkeletonLoaders";

interface GallerySkeletonsProps {
  pendingBatches: Array<{
    id: string;
    count: number;
    progress: number;
    status: 'pending' | 'generating' | 'completed' | 'error';
    startTime?: number;
  }>;
  showSkeletonLoaders: boolean;
  showFavorites: boolean;
  numImages: number;
  imageCount: number;
}

const GallerySkeletons: React.FC<GallerySkeletonsProps> = ({
  pendingBatches,
  showSkeletonLoaders,
  showFavorites,
  numImages,
  imageCount
}) => {
  // Only show pending batches if we're not in favorites mode
  const visiblePendingBatches = showFavorites ? [] : pendingBatches;

  return (
    <>
      {/* Show skeleton loaders for each pending batch - but ONLY when not showing favorites */}
      {visiblePendingBatches.map((batch) => (
        <React.Fragment key={`batch-${batch.id}`}>
          <SkeletonLoaders 
            batchId={batch.id} 
            count={batch.count} 
            isGenerating={true}
            progress={batch.progress}
            status={batch.status}
          />
        </React.Fragment>
      ))}
    </>
  );
};

export default GallerySkeletons;
