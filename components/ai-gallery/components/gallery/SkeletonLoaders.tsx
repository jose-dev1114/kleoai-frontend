import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import LoadingIndicator from "./LoadingIndicator";

interface SkeletonLoadersProps {
  batchId?: string;
  count: number;
  isInitialLoading?: boolean;
  isGenerating?: boolean;
  progress?: number; // Progress percentage from API (0-100)
  status?: 'pending' | 'generating' | 'completed' | 'error';
}

const SkeletonLoaders: React.FC<SkeletonLoadersProps> = ({ 
  batchId = "0", 
  count, 
  isInitialLoading = false,
  isGenerating = false,
  progress = 0,
  status = 'pending'
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div 
          key={`${isInitialLoading ? 'initial' : 'batch'}-skeleton-${batchId}-${index}`}
          className="aspect-square rounded-md overflow-hidden shadow-sm relative flex items-center justify-center"
        >
          {/* Only show loading indicator for generating images */}
          {isGenerating && (
            <LoadingIndicator 
              isFirst={index === 0} 
              batch={batchId} 
              isGenerating={isGenerating}
              progress={progress}
              status={status}
            />
          )}
          <Skeleton className="w-full h-full absolute inset-0" />
        </div>
      ))}
    </>
  );
};

export default SkeletonLoaders;
