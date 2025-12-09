// EmojiSelector.tsx

import React, { useState, FC, MouseEvent as ReactMouseEvent, useRef, useEffect } from "react";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";
import styles from "./emoji-selector.module.scss";

interface EmojiSelectorProps {
  initialEmoji?: string;

  onSelect?: (emoji: string) => void;

  buttonClassName?: string;

  pickerContainerClassName?: string;

  customIcon?: React.ReactNode;
}

const EmojiSelector: FC<EmojiSelectorProps> = ({
  initialEmoji = "😊",
  onSelect,
  buttonClassName,
  pickerContainerClassName,
  customIcon,
}) => {
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false);
  const [currentEmoji, setCurrentEmoji] = useState<string | null>(initialEmoji);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleEmojiClick = (emojiData: EmojiClickData, event: MouseEvent) => {
    setCurrentEmoji(emojiData.emoji);
    setOpenEmojiPicker(false);
    if (onSelect) {
      onSelect(emojiData.emoji);
    }
  };

  const toggleEmojiPicker = () => {
    setOpenEmojiPicker((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node) && openEmojiPicker) {
        setOpenEmojiPicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openEmojiPicker]);

  return (
    <div className={styles.container} ref={containerRef}>
      <div
        className={`${styles.emojiButton} ${buttonClassName || ""}`}
        onClick={toggleEmojiPicker}
        aria-label="Select an emoji"
        role="button"
        tabIndex={0}
        onKeyPress={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            toggleEmojiPicker();
          }
        }}
      >
        <span className={styles.emojiIcon}>
          {currentEmoji ? currentEmoji : customIcon || initialEmoji}
        </span>
      </div>

      {openEmojiPicker && (
        <div
          className={`${styles.emojiPickerContainer} ${
            pickerContainerClassName || ""
          }`}
        >
          <EmojiPicker onEmojiClick={handleEmojiClick} lazyLoadEmojis={true} />
        </div>
      )}
    </div>
  );
};

export default EmojiSelector;
