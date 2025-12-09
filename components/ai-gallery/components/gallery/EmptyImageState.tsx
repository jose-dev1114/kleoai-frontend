
import React from "react";
import { Image } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface EmptyImageStateProps {
  onGenerateClick: () => void;
  disableGenerate?: boolean;
  title?: string;
  onGenerate?: () => void;
  isLoadingImages?: boolean;
}

const EmptyImageState: React.FC<EmptyImageStateProps> = ({ 
  onGenerateClick, 
  disableGenerate = false,
  title,
  onGenerate,
  isLoadingImages = false
}) => {
    console.log(isLoadingImages, 'isLoadingImagesisLoadingImages')
  // Use either onGenerateClick or onGenerate (for backward compatibility)
  const handleClick = onGenerate || onGenerateClick;
  if (isLoadingImages) {
    return <div className="flex flex-col items-center justify-center py-16 px-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="w-full aspect-square rounded-lg overflow-hidden">
          <Skeleton className="w-full h-full" />
        </div>
      ))}
    </div>;
  }
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <Card className="max-w-md w-full bg-white/80 backdrop-blur-sm border border-gray-100 shadow-lg rounded-xl p-8">
        <div className="flex flex-col items-center text-center">
          {/* Modern icon with gradient background */}
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-gradient-to-br from-[#9b87f5] to-[#f723f7] rounded-full opacity-10 scale-150 blur-xl" />
            <div className="relative z-10 rounded-full bg-gradient-to-br from-[#f1f1f1] to-white p-6 shadow-md">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-[#9b87f5]/30 to-[#f723f7]/30 rounded-full blur-md" />
                <Image
                  strokeWidth={1.5}
                  size={48} 
                  className="text-[#F723F7] relative z-10" 
                />
              </div>
            </div>
          </div>
          
          {/* Content with modern typography */}
          <h3 className="text-2xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-[#9b87f5] to-[#f723f7] mb-3">
            You have no generated images
          </h3>
          
          <p className="text-gray-500 max-w-sm mb-8 leading-relaxed">
            Ready to bring your posts to life? Generate stunning visuals instantly with Kleo&apos;s AI magic.
          </p>
        </div>
      </Card>
    </div>
  );
};

export default EmptyImageState;
