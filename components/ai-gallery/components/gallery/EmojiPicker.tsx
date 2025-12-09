
import React from "react";
import EmojiPickerReact, { EmojiClickData } from "emoji-picker-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface EmojiPickerProps {
  onEmojiSelect: (emoji: string) => void;
  selectedEmoji?: string;
  className?: string;
}

const EmojiPicker: React.FC<EmojiPickerProps> = ({ 
  onEmojiSelect, 
  selectedEmoji = "😍",
  className
}) => {
  const [open, setOpen] = React.useState(false);
  
  const handleEmojiSelect = (emojiData: EmojiClickData) => {
    console.log('Emoji selected:', emojiData); // Debug log
    onEmojiSelect(emojiData.emoji);
    setOpen(false); // Close the popover after selection
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div 
          className={cn(
            "h-8 w-8 rounded-md border border-gray-300 mr-2 flex items-center justify-center bg-white cursor-pointer",
            "hover:bg-gray-50 select-none transition-colors",
            className
          )}
          style={{
            WebkitTapHighlightColor: 'transparent',
            WebkitTouchCallout: 'none',
            WebkitUserSelect: 'none',
            transform: 'translateZ(0)',
            touchAction: 'manipulation',
            userSelect: 'none',
            boxSizing: 'border-box',
            lineHeight: 1,
            outline: 'none'
          }}
          aria-label="Select emoji"
        >
          <span className="text-sm">{selectedEmoji}</span>
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 z-[1000]" align="start" side="bottom">
        <EmojiPickerReact
          onEmojiClick={handleEmojiSelect}
          searchDisabled={true}
          skinTonesDisabled={true}
          previewConfig={{
            showPreview: false
          }}
          lazyLoadEmojis={true}
          width={300}
          height={350}
        />
      </PopoverContent>
    </Popover>
  );
};

export default EmojiPicker;
