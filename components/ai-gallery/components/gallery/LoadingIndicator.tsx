import React, { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";

interface LoadingIndicatorProps {
  isFirst: boolean;
  batch?: string;
  isGenerating?: boolean;
  progress?: number; // Real progress from API (0-100)
  status?: 'pending' | 'generating' | 'completed' | 'error';
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ 
  isFirst, 
  batch = "0", 
  isGenerating = true,
  progress: apiProgress = 0,
  status: apiStatus = 'pending'
}) => {
  
  const [status, setStatus] = useState<"starting" | "queue" | "prompt" | "generating" | "progress" | "done">("starting");
  const [progress, setProgress] = useState(0);
  
  useEffect(() => {
    // Only show the loading sequence on the first skeleton loader of each batch
    if (!isFirst) return;
    
    // Use real API status and progress when available
    if (apiStatus === 'generating' && apiProgress > 0) {
      setStatus("progress");
      setProgress(apiProgress);
    } else if (apiStatus === 'completed') {
      setStatus("done");
      setProgress(100);
    } else if (apiStatus === 'error') {
      setStatus("done"); // Hide the indicator on error
    } else if (apiStatus === 'pending') {
      // Show initial loading states for pending
      setStatus("starting");
      
      const queueTimer = setTimeout(() => {
        if (apiStatus === 'pending') setStatus("queue");
      }, 1000);
      
      const promptTimer = setTimeout(() => {
        if (apiStatus === 'pending') setStatus("prompt");
      }, 2000);
      
      return () => {
        clearTimeout(queueTimer);
        clearTimeout(promptTimer);
      };
    }
  }, [isFirst, apiStatus, apiProgress]);
  
  // Don't render anything if not the first item or if done
  if (!isFirst || status === "done") return null;
  
  const getStatusText = () => {
    switch (status) {
      case "starting":
        return "Starting...";
      case "queue":
        return "Waiting in queue...";
      case "prompt":
        return "Generating prompt...";
      case "generating":
        return "Generating image...";
      case "progress":
        return `${Math.round(progress)}%`;
      default:
        return "";
    }
  };
  
  // Don't show any loading indicator if not generating new images
  if (!isGenerating) return null;
  
  return (
    <div className="absolute top-2 left-2 z-10">
      <Badge 
        variant="outline"
        className="bg-black/70 text-white px-2 py-1"
      >
        {getStatusText()}
      </Badge>
    </div>
  );
};

export default LoadingIndicator;
