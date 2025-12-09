
import React from "react";

interface GalleryTabsProps {
  activeTab: string;
  handleTabChange: (tab: string) => void;
}

const GalleryTabs: React.FC<GalleryTabsProps> = ({ activeTab, handleTabChange }) => {
  return (
    <div className="flex border-b border-gray-200">
      <button 
        onClick={() => handleTabChange("creations")}
        className={`relative mr-8 pb-3 font-inter text-[16px] transition-colors ${
          activeTab === "creations" 
            ? "text-[#E027E0] before:absolute before:bottom-0 before:left-0 before:h-[2px] before:w-full before:bg-[#E027E0]" 
            : "text-[#030712]/50 hover:text-[#030712]/70"
        }`}
        tabIndex={-1}
      >
        Styles
      </button>
      <button 
        onClick={() => handleTabChange("library")}
        className={`relative pb-3 font-inter text-[16px] transition-colors ${
          activeTab === "library" 
            ? "font-medium text-[#E027E0] before:absolute before:bottom-0 before:left-0 before:h-[2px] before:w-full before:bg-[#E027E0]" 
            : "font-normal text-[#030712]/50 hover:text-[#030712]/70"
        }`}
        tabIndex={-1}
      >
        My uploads
      </button>
    </div>
  );
};

export default GalleryTabs;
