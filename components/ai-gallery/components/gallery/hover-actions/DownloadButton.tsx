
import React, { useState } from "react";
import { Download } from "lucide-react";
import ActionButton from "./ActionButton";
import { useActionLoading } from "../../../hooks/useActionLoadingContext";

interface DownloadButtonProps {
  index: number;
  imageUrl: string;
  isVisible: boolean;
  buttonTransition: string;
  isDisabled?: boolean;
  isActive?: boolean;
}

const DownloadButton: React.FC<DownloadButtonProps> = ({
  index,
  imageUrl,
  isVisible,
  buttonTransition,
  isDisabled = false,
  isActive = false
}) => {
  const [isDownloadLoading, setIsDownloadLoading] = useState(false);
  const { setLoadingAction, isImageActionLoading } = useActionLoading();
  
  const handleDownloadClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Don't do anything if another action is already in progress
    if (!isImageActionLoading(index)) {
      try {
        if (imageUrl) {
          // Quietly start the download without changing button state
          // Generate a random 6-character alphanumeric string
          const randomString = Math.random().toString(36).substring(2, 8);
          const fileName = `My-Kleo-Creation-${randomString}`;
          
          // Use fetch API to get the image data and force download
          const response = await fetch(imageUrl, {
            headers: {
              "ngrok-skip-browser-warning": "true"
            }
          });
          const blob = await response.blob();
          
          // Create object URL from the blob
          const blobUrl = window.URL.createObjectURL(blob);
          
          // Create a temporary anchor element with download attribute
          const link = document.createElement("a");
          link.href = blobUrl;
          link.download = `${fileName}.png`;
          document.body.appendChild(link);
          link.click();
          
          // Clean up
          setTimeout(() => {
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
          }, 100);
          
          console.log("Image downloaded:", index);
        }
      } catch (error) {
        console.error("Error downloading image:", error);
      }
    }
  };

  // Show button only when it should be visible based on parent component's logic
  const shouldShowButton = isVisible || isActive;

  return (
    <ActionButton
      onClick={handleDownloadClick}
      isLoading={false} // Never show loading state
      isDisabled={isDisabled}
      icon={<Download size={16} color="white" />}
      className={`absolute bottom-2 right-2 z-20 h-8 w-8 border-none ${buttonTransition} ${
        shouldShowButton ? 'opacity-100' : 'opacity-0'
      }`}
      testId="download-button"
    />
  );
};

export default DownloadButton;
