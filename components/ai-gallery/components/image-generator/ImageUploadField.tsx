import React, { useRef, useState } from "react";
import { ImageIcon, Upload, X } from "lucide-react";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Control } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
const generateFormSchema = z.object({
  inspirationImage: z.any().optional(),
  contextUrl: z.string().optional(),
  instructions: z.string().optional(),
  numberOfImages: z.string().min(1, "Please select the number of images to generate"),
  quality: z.string().default("ultra")
}).refine(data => data.inspirationImage || data.contextUrl || data.instructions, {
  message: "Please provide at least one of: inspiration image, context URL, or instructions",
  path: ["root"]
});
type GenerateFormValues = z.infer<typeof generateFormSchema>;
interface ImageUploadFieldProps {
  control: Control<GenerateFormValues>;
  disabled?: boolean;
}
export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  control,
  disabled
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update container width on mount and resize
  React.useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const width = containerRef.current.getBoundingClientRect().width;
        setContainerWidth(width);
      }
    };
    updateWidth(); // Initial measurement
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);
  const validateFile = (file: File) => {
    // Check file type
    const acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!acceptedTypes.includes(file.type)) {
      toast.error("Invalid file type", {
        description: "Please upload only PNG or JPG/JPEG images."
      });
      return false;
    }

    // Check file size (10MB = 10 * 1024 * 1024 bytes)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      toast.error("File too large", {
        description: "Please upload an image less than 10MB."
      });
      return false;
    }
    return true;
  };
  const handleImageChange = (file: File) => {
    // Validate the file
    if (!validateFile(file)) {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return null;
    }

    // Create a preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    return file;
  };
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, onChange: (file: File | null) => void) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const validatedFile = handleImageChange(file);
      if (validatedFile) {
        onChange(validatedFile);
      }
    }
  };
  const handleClearImage = (onChange: (value: null) => void) => {
    setImagePreview(null);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  return <FormField control={control} name="inspirationImage" render={({
    field: {
      onChange,
      value,
      ...fieldProps
    }
  }) => <FormItem ref={containerRef}>
          <FormLabel className="flex items-center gap-1.5 font-medium text-gray-700 text-sm">
            <ImageIcon className="h-3.5 w-3.5 text-gallery-purple" />
            Inspiration Image
          </FormLabel>
          <FormControl>
            <div className="flex flex-col gap-1">
              <input 
                type="file" 
                accept=".jpg,.jpeg,.png,image/jpeg,image/jpg,image/png" 
                className="hidden" 
                ref={fileInputRef} 
                disabled={disabled}
                onChange={e => {
                  if (disabled) return;
                  if (e.target.files && e.target.files[0]) {
                    const file = e.target.files[0];
                    const validatedFile = handleImageChange(file);
                    if (validatedFile) {
                      onChange(validatedFile);
                    }
                  }
                }} 
              />
              <div 
                onClick={disabled ? undefined : (imagePreview ? () => handleClearImage(onChange) : handleUploadClick)} 
                onDragOver={disabled ? undefined : handleDragOver} 
                onDragLeave={disabled ? undefined : handleDragLeave} 
                onDrop={disabled ? undefined : (e => handleDrop(e, onChange))} 
                onMouseEnter={disabled ? undefined : (() => setIsHovering(true))} 
                onMouseLeave={disabled ? undefined : (() => setIsHovering(false))} 
                className={`flex flex-col items-center justify-center rounded-lg ${
                  disabled 
                    ? 'border-gray-200 bg-gray-100 cursor-not-allowed opacity-50' 
                    : `${isDragging ? 'border-gallery-purple bg-gallery-purple/5' : imagePreview ? 'border-transparent' : isHovering ? 'border-gallery-purple' : 'border-gray-300'} ${imagePreview ? '' : 'bg-white'} ${isHovering && !imagePreview ? 'border-dashed border-gallery-purple bg-gallery-purple/5' : !imagePreview ? 'border-dashed' : ''} cursor-pointer`
                } border-2 p-3 ${disabled ? '' : 'transition-all duration-300'} relative overflow-hidden shadow-sm`} 
                style={{
                  height: containerWidth ? `${containerWidth * 0.75}px` : 'auto',
                  minHeight: containerWidth ? `${containerWidth * 0.75}px` : '180px'
                }}>
                {imagePreview ? <div className="absolute inset-0 flex items-center justify-center">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    {isHovering && !disabled && <div className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center transition-all duration-300">
                        <Button onClick={e => {
                e.stopPropagation();
                handleClearImage(onChange);
              }} size="icon" variant="outline" className="rounded-full bg-red-500 border-transparent text-white h-10 w-10 hover:bg-red-500 hover:text-white transition-transform duration-300 transform hover:scale-110">
                          <X className="h-4 w-4" />
                        </Button>
                      </div>}
                  </div> : <>
                    <div className="w-12 h-12 rounded-full bg-gallery-purple/10 flex items-center justify-center mb-3">
                      <Upload className="h-5 w-5 text-gallery-purple" />
                    </div>
                    <p className="text-gray-500 text-center text-xs">Drag &amp; drop an image or click to upload</p>
                    <p className="text-gray-400 text-xs mt-1">PNG or JPG up to 10 MB</p>
                  </>}
              </div>
            </div>
          </FormControl>
          <FormDescription className="text-gray-500 text-xs mt-1">This image helps Kleo understand the style you&apos;re aiming for.</FormDescription>
          <FormMessage className="text-xs" />
        </FormItem>} />;
};