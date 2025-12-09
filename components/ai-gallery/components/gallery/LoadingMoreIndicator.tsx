
import React from "react";
import { Loader } from "lucide-react";

const LoadingMoreIndicator = () => {
  return (
    <div className="col-span-full flex justify-center py-0">
      <div className="flex items-center gap-2">
        <Loader className="h-5 w-5 animate-spin text-gray-500" />
        <span className="text-sm text-gray-500">Loading more images...</span>
      </div>
    </div>
  );
};

export default LoadingMoreIndicator;
