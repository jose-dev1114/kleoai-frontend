import { useState, useEffect } from "react";
 
import { toast } from "sonner";
import { generateStyleImages } from "@/utils/api.service";
import { useModalStore } from "../../../store";

interface ImageText {
  headline?: string;
  tagline?: string;
  cta?: string;
  includeHeadline?: boolean;
  includeTagline?: boolean;
  includeCta?: boolean;
}

interface RegenerateOptions {
  prompt: string;
  numberOfImages: string;
  quality: string;
  designStyle?: string;
  imageText?: ImageText;
  onClearSelection?: () => void;
  onClearFormState?: () => void;
  onComplete?: () => void;
  styleSchemaId?: string;
}

export const useImageGeneration = (initialImages: {url: string, id: string, isFavorite?: boolean}[] = [], styleSchemaId?: string, refreshImages?: () => Promise<void>) => {
  const [images, setImages] = useState<{url: string, id: string, isFavorite?: boolean}[]>(initialImages);
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [numImages, setNumImages] = useState(4);
  const [imageText, setImageText] = useState<ImageText>({});
  const { setShowModal } = useModalStore((state) => state);
  // Track batches of images being generated
  const [pendingBatches, setPendingBatches] = useState<Array<{
    id: string;
    count: number;
    progress: number; // Progress percentage (0-100)
    status: 'pending' | 'generating' | 'completed' | 'error';
    startTime?: number;
  }>>([]);
  const [batchCount, setBatchCount] = useState(0);

  // Effect to simulate progress and cleanup completed batches
  useEffect(() => {
    const progressInterval = setInterval(() => {
      setPendingBatches(prev => prev.map(batch => {
        if (batch.status === 'pending') {
          // Start generating after a brief delay
          if (Date.now() - (batch.startTime || 0) > 500) {
            return { ...batch, status: 'generating', progress: 5 };
          }
        } else if (batch.status === 'generating' && batch.progress < 90) {
          // Simulate progress during generation (slower progress for more realistic feel)
          const progressIncrement = Math.random() * 8 + 2; // 2-10% increments
          const newProgress = Math.min(90, batch.progress + progressIncrement);
          return { ...batch, progress: newProgress };
        }
        return batch;
      }));
    }, 800); // Update every 800ms for smooth but not too frequent updates

    // Cleanup completed/error batches after 2 seconds
    const cleanupInterval = setInterval(() => {
      setPendingBatches(prev => prev.filter(batch => 
        batch.status !== 'completed' && batch.status !== 'error' ||
        Date.now() - (batch.startTime || 0) < 2000
      ));
    }, 1000);

    return () => {
      clearInterval(progressInterval);
      clearInterval(cleanupInterval);
    };
  }, []);

  const handleRegenerate = async (options: RegenerateOptions) => {
    const count = parseInt(options.numberOfImages);
    const newBatchId = (batchCount + 1).toString();
    
    // Increment batch count
    setBatchCount(batchCount + 1);
    
    // Add the new batch to pending batches - insert at beginning so new batches appear on top
    setPendingBatches(prev => [{ id: newBatchId, count, progress: 0, status: 'pending', startTime: Date.now() }, ...prev]);
    
    // Update image text if provided
    if (options.imageText) {
      setImageText(options.imageText);
    }
    
    // Clear selection if a clear function is provided
    if (options.onClearSelection) {
      options.onClearSelection();
    }

    // If we have a styleSchemaId, make the API call
    if (styleSchemaId || options.styleSchemaId) {
      try {
        const schemaId = options.styleSchemaId || styleSchemaId;
        
        // Update status to generating when API call starts
        setPendingBatches(prev => prev.map(batch => 
          batch.id === newBatchId ? { ...batch, status: 'generating', progress: 10 } : batch
        ));
        
        const imageTextData = options.imageText;
        const response = await generateStyleImages({
          userInput: options.prompt,
          numImages: parseInt(options.numberOfImages),
          quality: options.quality,
          designStyle: options.designStyle,
          styleSchemaId: schemaId!,
          useHeadline: imageTextData?.includeHeadline,
          useSubtext: imageTextData?.includeTagline,
          useCta: imageTextData?.includeCta,
          headlineText: imageTextData?.headline || '',
          subtextText: imageTextData?.tagline || '',
          ctaText: imageTextData?.cta || ''
        });
        if (response.showModal){
          setShowModal("showNoCreditsLeft", true); 
             setBatchCount(0);
              setPendingBatches([]);
                 if (options.onClearFormState) {
          options.onClearFormState();
        }
             if (options.onComplete) {
          options.onComplete();
        }
          return ;
        }
        // Handle successful response
        toast.success("Images generated successfully!");
        
        // Call refreshImages function if provided
        if (refreshImages) {
          await refreshImages();
        }
        
        // Clear form state if callback is provided
        if (options.onClearFormState) {
          options.onClearFormState();
        }
        
        // Update the batch status to completed
        setPendingBatches(prev => prev.map(batch => batch.id === newBatchId ? { ...batch, status: 'completed', progress: 100 } : batch));
        
        // Call completion callback to re-enable the button
        if (options.onComplete) {
          options.onComplete();
        }
        
        // TODO: Process the response and update images state
        // For now, we'll keep the existing mock behavior
        console.log("Generated images response:", response);
        
      } catch (error) {
        console.error("Error generating images:", error);
        toast.error("Failed to generate images. Please try again.");
        
        // Update the batch status to error
        setPendingBatches(prev => prev.map(batch => batch.id === newBatchId ? { ...batch, status: 'error' } : batch));
        
        // Call completion callback to re-enable the button even on error
        if (options.onComplete) {
          options.onComplete();
        }
      }
    } else {
      console.warn("No styleSchemaId provided for image generation");
    }
  };

  return {
    images,
    setImages,
    isLoadingImages,
    pendingBatches,
    setPendingBatches,
    numImages,
    setNumImages,
    imageText,
    handleRegenerate
  };
};
