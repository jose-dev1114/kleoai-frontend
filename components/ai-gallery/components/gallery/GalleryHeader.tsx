
import React from "react";
import { Button } from "@/components/ui/button";
import GalleryTabs from "./GalleryTabs";
import { FaWandMagicSparkles } from "react-icons/fa6";
import Link from "next/link";

interface GalleryHeaderProps {
  activeTab: string;
  handleTabChange: (tab: string) => void;
}

const GalleryHeader: React.FC<GalleryHeaderProps> = ({ activeTab, handleTabChange }) => {
  return (
    <div className="flex flex-col space-y-6 md:flex-row md:items-start md:justify-between md:space-y-0">
      <div>
        <h1 className="text-[20px] font-semibold font-inter text-[#030712] leading-[29px] mb-5 flex items-center">
          AI Gallery
        </h1>
        <GalleryTabs activeTab={activeTab} handleTabChange={handleTabChange} />
      </div>
      
      <Button 
        className="rounded-md px-4 py-2 flex justify-center items-center gap-2 bg-gradient-to-r from-[#f723f7] to-[#9333ea] hover:shadow-lg hover:shadow-purple-300/30 transition-all duration-300 border-0 self-start mt-0"
        tabIndex={-1}
        asChild
      >
        <Link href="/ai-gallery/generate">
          <FaWandMagicSparkles className="h-4 w-4" />
          Create Image Style
        </Link>
      </Button>
    </div>
  );
};

export default GalleryHeader;
