import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";
import EmojiPicker from "./EmojiPicker";
import { Input } from "@/components/ui/input";

interface GalleryDetailHeaderProps {
  creationTitle: string;
  emoji?: string;
  onTitleUpdate?: (newTitle: string) => void;
  onEmojiUpdate?: (newEmoji: string) => void;
  contextUrl?: string;
  inspirationImage?: string;
}

const GalleryDetailHeader: React.FC<GalleryDetailHeaderProps> = ({
  creationTitle,
  emoji,
  onTitleUpdate,
  onEmojiUpdate,
  contextUrl,
  inspirationImage
}) => {
  const [selectedEmoji, setSelectedEmoji] = useState<string>(emoji || "😍");
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(creationTitle);
  const inputRef = useRef<HTMLInputElement>(null); 
  // Focus the input when entering edit mode and select all text
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      // Select all text for easier editing
      inputRef.current.select();
    }
  }, [isEditing]);

  // Update local state when props change
  useEffect(() => {
    setEditedTitle(creationTitle);
  }, [creationTitle]);

  // Update emoji when prop changes
  useEffect(() => {
    setSelectedEmoji(emoji || "😍");
  }, [emoji]);

  const handleStartEditing = () => {
    setEditedTitle(creationTitle);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editedTitle.trim() === '') {
      setEditedTitle(creationTitle); // Reset to original if empty
      setIsEditing(false);
      return;
    }
    
    // Call the update function from props
    if (onTitleUpdate) {
      onTitleUpdate(editedTitle);
    }
    
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedTitle(creationTitle);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleEmojiSelect = (newEmoji: string) => {
    console.log('GalleryDetailHeader: Emoji selected:', newEmoji); // Debug log
    setSelectedEmoji(newEmoji);
    if (onEmojiUpdate) {
      console.log('GalleryDetailHeader: Calling onEmojiUpdate with:', newEmoji); // Debug log
      onEmojiUpdate(newEmoji);
    } else {
      console.log('GalleryDetailHeader: No onEmojiUpdate callback provided'); // Debug log
    }
  };
 
  return <div className="bg-[#F1F2F5] pt-8 pb-4">
      <div className="mx-auto w-[930px]">
        <div className="flex flex-col space-y-6 md:flex-row md:items-start md:justify-between md:space-y-0">
          <div className="flex-1 min-w-0 pr-4">
            <h1 className="text-[20px] font-semibold font-inter text-[#030712] leading-[29px] flex items-center w-full">
              <div className="flex items-center shrink-0">
                <Link href="/ai-gallery" className="flex items-center gap-2 hover:text-gray-700 shrink-0">
                  <ArrowLeft className="h-5 w-5" />
                  <span>AI Gallery</span>
                </Link>
                <span className="mx-4 text-gray-500 shrink-0">/</span>
              </div>
              <div className="flex items-center shrink-0" style={{ padding: '5px' }}>
                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                  <EmojiPicker 
                    onEmojiSelect={handleEmojiSelect} 
                    selectedEmoji={selectedEmoji} 
                  />
                </div>
              </div>
              <div className="flex-1 relative">
                <div 
                  className={`flex items-center group cursor-pointer overflow-hidden flex-1 border border-transparent absolute inset-0 transition-opacity duration-200 ${isEditing ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
                  onClick={handleStartEditing}
                >
                  <span 
                    className="text-[16px] font-normal text-black truncate whitespace-nowrap overflow-hidden pr-2"
                    title={creationTitle}
                  >
                    {creationTitle}
                  </span>
                  <Pencil className="h-4 w-4 ml-2 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </div>
                <div className={`flex items-center overflow-visible h-8 flex-1 transition-opacity duration-200 ${isEditing ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                  <Input
                    ref={inputRef}
                    type="text"
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="h-8 text-[16px] border-0 bg-transparent font-normal text-black leading-[24px] py-0 px-0 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 rounded-sm"
                    style={{ 
                      WebkitUserSelect: 'auto', 
                      userSelect: 'auto', 
                      backgroundColor: 'transparent', 
                      WebkitAppearance: 'none',
                      fontWeight: 'normal',
                      lineHeight: '24px',
                      minHeight: '24px',
                      boxShadow: 'none',
                      fontSize: '16px',
                      width: 'auto',
                      minWidth: '300px',
                      maxWidth: 'none'
                    }}
                    maxLength={64}
                    onBlur={handleSave}
                  />
                </div>
              </div>
            </h1>
          </div>
          <div className="flex space-x-4 items-center shrink-0" style={{ marginTop: "0px" }}>
            {contextUrl && (
              <a 
                href={ `https://${contextUrl}`} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-xs font-medium text-gray-600 hover:text-gallery-purple transition-colors duration-200 flex items-center gap-1 py-1 px-2 rounded-full bg-white/70 shadow-sm hover:shadow-md whitespace-nowrap"
              >
                Context URL
              </a>
            )}
           { inspirationImage && <a 
              href={inspirationImage} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-xs font-medium text-gray-600 hover:text-gallery-purple transition-colors duration-200 flex items-center gap-1 py-1 px-2 rounded-full bg-white/70 shadow-sm hover:shadow-md whitespace-nowrap"
            >
              Inspiration Image
            </a>}
          </div>
        </div>
      </div>
    </div>;
};

export default GalleryDetailHeader;
