
import React from "react";
import { Button } from "@/components/ui/button";
import { FaWandMagicSparkles } from "react-icons/fa6";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useUserStore, useModalStore } from "../../../../store";

interface GenerateButtonProps {
  activeGenerations: number;
  onClick: () => void;
  numberOfImages: string;
  quality: string;
  disabled?: boolean;
  loading?: boolean;
  onGenerateClick?: () => void;
  isOverCharacterLimit?: boolean;
}

const GenerateButton: React.FC<GenerateButtonProps> = ({ 
  activeGenerations, 
  onClick, 
  numberOfImages, 
  quality,
  disabled = false,
  loading = false,
  onGenerateClick,
  isOverCharacterLimit = false
}) => {
  const { globalUser: user } = useUserStore();
  const { setShowModal } = useModalStore();
  
  // Get user's plan
  const primaryOrg = user?.primaryOrganization; 
  const noSubscription = user?.subscription === null;
  // Calculate credits based on number of images and quality
  // High quality: 8 credits, Ultra quality: 10 credits per image
  const tokensPerImage = quality === "ultra" ? 9 : 6;
  const totalTokens = parseInt(numberOfImages) * tokensPerImage;
  
  // Debug logging
  console.log('GenerateButton debug:', {
    disabled,
    loading,
    isOverCharacterLimit,
    finalDisabled: disabled || loading || isOverCharacterLimit
  });
  
  const handleClick = () => {
    // Don't proceed if over character limit
    if (isOverCharacterLimit) {
      return;
    }
    
    // Check if user has FREE plan and show upgrade modal
    if (noSubscription) {
      setShowModal("showUpgradeModal", true);
      return;
    }
    
    onClick();
    // If an additional handler was provided, call it too
    if (onGenerateClick) {
      onGenerateClick();
    }
  };
  
  return (
    <Button 
      className={`rounded-md px-4 py-2 w-[260px] flex justify-center items-center gap-2 transition-all duration-300 active:scale-[0.98] border-0 disabled:opacity-60 disabled:cursor-not-allowed ${
        isOverCharacterLimit 
          ? 'bg-gray-400 hover:bg-gray-400 cursor-not-allowed' 
          : 'bg-gradient-to-r from-[#f723f7] to-[#9333ea] hover:shadow-lg hover:shadow-purple-300/30'
      }`}
      onClick={handleClick}
      disabled={disabled || loading || isOverCharacterLimit}
      title={isOverCharacterLimit ? 'Character limit exceeded (2048 max)' : undefined}
      tabIndex={7}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <FaWandMagicSparkles className="h-4 w-4" />
      )}
      {loading ? "Generating..." : isOverCharacterLimit ? "Character Limit Exceeded" : "Generate images"}
      {!loading && !isOverCharacterLimit && (
        <Badge variant="outline" className="ml-1 bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-md border-0">{totalTokens} credits</Badge>
      )}
    </Button>
  );
};

export default GenerateButton;
