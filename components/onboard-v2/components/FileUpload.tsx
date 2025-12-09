
import React, { useState, useRef, ChangeEvent } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { toastError } from '@/utils/toasters';

interface FileUploadProps {
  onChange: (file: File | null) => void;
  label?: string;
  className?: string;
  accept?: string;
  maxSize?: number;
  disabled?: boolean;
}

const FileUpload = ({
  onChange,
  label = "Upload Logo",
  className,
  accept = "image/png,image/jpeg",
  maxSize = 10 * 1024 * 1024, // 10MB
  disabled = false
}: FileUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [workspaceFile, setWorkspaceFile] = useState<File | string | null>(
    null
  );
  const handleDragOver = (e: React.DragEvent) => {
    if (disabled) return;
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = () => {
    if (disabled) return;
    setIsDragging(false);
  };
  
  const handleFileDrop = (e: React.DragEvent) => {
    if (disabled) return;
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };
 
  const handleFile = (file: File) => {
    if (disabled) return;
    setError(null);
    
    if (!file.type.match(/^image\/(jpeg|png)$/)) {
      setError('Please upload a PNG or JPEG image file');
      onChange(null);
      return;
    }
    
    if (file.size > maxSize) {
      setError(`File size must be less than ${maxSize / (1024 * 1024)}MB`);
      onChange(null);
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setPreview(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
    
    onChange(file);
  };
  
  const handleRemove = (e: React.MouseEvent) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    setPreview(null);
    onChange(null);
    
    // Reset the file input value so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const handleUploadClick = (e: React.MouseEvent) => {
    if (disabled) return;
    if (preview) {
      handleRemove(e);
    } else {
      fileInputRef.current?.click();
    }
  };
  
  return (
    <div className={className}>
      <div className="flex items-start gap-2">
        <div
          className={cn(
            "flex items-center justify-center transition-colors w-16 h-16 overflow-hidden rounded-md",
            preview ? "border-0" : "border border-dashed border-gray-200 hover:border-primary/50",
            isDragging ? "border-primary bg-primary/5" : "",
            disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleFileDrop}
          onMouseEnter={() => preview && !disabled && setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onClick={handleUploadClick}
        >
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
            ref={fileInputRef}
            disabled={disabled}
          />
          
          {preview ? (
            <div className="relative w-full h-full">
              <AspectRatio ratio={1 / 1} className="w-full h-full">
                <img 
                  src={preview} 
                  alt="Preview" 
                  className="w-full h-full object-cover"
                />
              </AspectRatio>
              
              {isHovering && !disabled && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Trash2 className="h-4 w-4 text-white" />
                </div>
              )}
            </div>
          ) : (
            <Upload className="h-4 w-4 text-gray-400" />
          )}
        </div>
        
        <div className="text-left">
          <button 
            type="button" 
            className={cn(
              "bg-white border border-gray-200 rounded-md px-3 py-1 text-xs font-medium hover:bg-gray-50 mb-1 text-left text-black",
              disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:bg-gray-50"
            )}
            onClick={handleUploadClick}
            disabled={disabled}
          >
            {preview ? "Remove Logo" : "Upload Logo"}
          </button>
          <p className="text-xs text-gray-500">
            1:1 PNG or JPG, max 10 MB
          </p>
        </div>
      </div>
      
      {error && <p className="text-destructive text-xs mt-1">{error}</p>}
    </div>
  );
};

export default FileUpload;
