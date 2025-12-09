
import React from "react";

interface StickyFilterContainerProps {
  children?: React.ReactNode;
  showFavorites?: boolean;
  onToggleShowFavorites?: () => void;
  isActionLoading?: boolean;
  showSkeletonLoaders?: boolean;
  hasImages?: boolean;
  isImageTextExpanded?: boolean;
}

const StickyFilterContainer: React.FC<StickyFilterContainerProps> = ({
  children,
  isImageTextExpanded = false
}) => {
 
  // Calculate top position: header (85px) + ImageInputSection height + padding
  // ImageInputSection: ~180px collapsed (prompt + controls + margins), ~420px expanded (with text fields)
  // Adding header height: 85px
  const topPosition = isImageTextExpanded ? 'top-[505px]' : 'top-[265px]';
  
  return (
    <div className={`sticky ${topPosition} z-30 bg-[#F1F2F5] pt-2 pb-3`}>
      <div className="flex justify-end">
        {children}
      </div>
    </div>
  );
};

export default StickyFilterContainer;
