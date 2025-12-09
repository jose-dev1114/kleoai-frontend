import React, { ReactNode, useState, useEffect } from "react";
import { useGallery } from "@/components/ai-gallery/hooks/useGallery";
import GalleryHeader from "@/components/ai-gallery/components/gallery/GalleryHeader";
import GalleryGrid from "@/components/ai-gallery/components/gallery/GalleryGrid";
import FloatingDeleteButton from "@/components/ai-gallery/components/gallery/FloatingDeleteButton";
import Layout from "@/components/layout/layout";
import Image from "next/image";
import classNames from "classnames";
import MediaGalleryComponent from "@/components/ai-gallery/components/mediagallery";
import { fetchStyles } from "@/utils/api.service";
import { StyleSchemaExtended } from "@/utils/api.types"; 
import { GalleryItem } from "@/components/ai-gallery/types/gallery";
import { Skeleton } from "@/components/ui/skeleton";
import { useStylesStore } from "../../store";

const AiGalleryPage = () => {
  const { 
    styles: styleSchemas, 
    isLoading: isLoadingSchemas,
    setStyles, 
    setLoading 
  } = useStylesStore();

  // Load styles function
  const loadStyles = async () => {
    try {
      setLoading(true);
      const stylesData = await fetchStyles();
      setStyles(stylesData);
    } catch (error) {
      console.error('Failed to fetch styles:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch style schemas on component mount
  useEffect(() => {
    loadStyles();
  }, []);

  // Create refresh function to refetch style schemas
  const refreshStyleSchemas = async () => {
    await loadStyles();
  };

  // Transform style schema images into gallery items
  const galleryItems: StyleSchemaExtended[] = styleSchemas || [];


  const {
    activeTab,
    isDeleteConfirmActive,
    setIsDeleteConfirmActive,
    selectedItems,
    isSelectionMode,
    galleryItems: displayedGalleryItems,
    libraryItems,
    hasMore,
    loadingMore,
    loadMoreItems,
    handleTabChange,
    handleTitleUpdate,
    handleSelectionToggle,
    handleDeleteSelected,
    handleDelete,
    handleClearSelection
  } = useGallery(galleryItems, refreshStyleSchemas);
  
  const [isDeletingSelected, setIsDeletingSelected] = useState(false);
  const [currentTab, setCurrentTab] = useState(activeTab);

  // Update local state when activeTab changes from useGallery
  useEffect(() => {
    setCurrentTab(activeTab);
  }, [activeTab]);
  
  // Custom tab change handler that updates both local and hook state
  const onTabChange = (tab: string) => {
    setCurrentTab(tab); // Update local state immediately
    handleTabChange(tab); // Call the hook's handler
  };
  console.log(displayedGalleryItems, 'displayedGalleryItemsdisplayedGalleryItemsdisplayedGalleryItemsdisplayedGalleryItems')
  
  // Empty state flags - use actual loading state from API
  const isCreationsEmpty = !styleSchemas || styleSchemas.length === 0;
  const isLibraryEmpty = !isLoadingSchemas && libraryItems.length === 0;
 
  return (
    <div className="relative z-0 inset-0 bg-[#F1F2F5] overflow-y-auto h-[calc(100vh-0px)] font-[Manrope,sans-serif] text-base leading-[24px]" id="gallery-container">

      {/* Sticky header section */}
      <div className="sticky top-0 z-40 bg-[#F1F2F5]">
        <div className="mx-auto w-[930px] pt-8 pb-4">
          <GalleryHeader 
            activeTab={currentTab} 
            handleTabChange={onTabChange} 
          />
        </div>
      </div>

      {/* Content section */}
      <div className="mx-auto w-[930px] mt-4">
        {isLoadingSchemas ? (
          <div className="grid grid-cols-4 gap-4 py-8 px-4">

            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="w-full aspect-square rounded-lg overflow-hidden">
                <Skeleton className="w-full h-full" />
              </div>
        ))}
      </div>
      )  : (
    
         currentTab === "creations" ? (
          isCreationsEmpty ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="mb-6">
                <Image
                  src="/imgs/nomedia.png"
                  alt="No images"
                  width={205}
                  height={205}
                />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Create something awesome</h3>
              <p className="text-gray-600 text-center max-w-md">
                Start generating beautiful, on-brand post visuals for your socials
              </p>
            </div>
          ) : (
            <GalleryGrid 
              items={displayedGalleryItems}
              isLoading={isLoadingSchemas}
              isSavingInProgress={false}
              isDeleteConfirmActive={isDeleteConfirmActive}
              setIsDeleteConfirmActive={setIsDeleteConfirmActive}
              selectedItems={selectedItems}
              onSelectionToggle={handleSelectionToggle}
              isSelectionMode={isSelectionMode}
              onTitleUpdate={handleTitleUpdate}
              onDelete={handleDelete}
              isDeletingSelected={isDeletingSelected}
              hasMore={hasMore}
              loadingMore={loadingMore}
              loadMoreItems={loadMoreItems}
              activeTab={activeTab}
            />
          )
        ) : currentTab === "library" ? ( 
              <MediaGalleryComponent /> 
          ) : null
        )}
        
        {/* Floating delete button for multi-selection */}
        <FloatingDeleteButton 
          selectedCount={selectedItems.length}
          onDelete={handleDeleteSelected}
          onClearSelection={handleClearSelection}
          setIsDeletingSelected={setIsDeletingSelected}
        />
      </div>
    </div>
  );
};

AiGalleryPage.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default AiGalleryPage;
