import React, { useRef, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface CardTitleProps {
  title: string;
  emoji?: string;
  isLoading: boolean;
  isEditing: boolean;
  editedTitle: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  id?: string; // Keep the id prop for potential future use
}

// Array of emoji options to randomly select from
const emojis = [
  "🎨", "🖼️", "📸", "🌄", "✨", "🌟", "🎭", "🎬", 
  "📱", "💻", "🎁", "🌈", "🏆", "🔮", "💡", "🚀",
  "🌱", "🌺", "🌴", "🏝️", "🍕", "🍦", "🍹", "🧁",
  "🎮", "🎯", "🎵", "🎸", "👑", "💎", "🧩", "⭐"
];

// Function to get a random emoji from the array
const getRandomEmoji = (id?: string) => {
  if (id !== undefined) {
    // Use id to get a consistent emoji for the same card
    return emojis[parseInt(id, 36) % emojis.length];
  }
  // Fallback to random selection if no id is provided
  return emojis[Math.floor(Math.random() * emojis.length)];
};

const CardTitle: React.FC<CardTitleProps> = ({ 
  title, 
  emoji, 
  isLoading, 
  isEditing, 
  editedTitle, 
  onInputChange, 
  onKeyDown,
  id
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus on the input field when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      // Position cursor at the end of the text
      const length = inputRef.current.value.length;
      inputRef.current.setSelectionRange(length, length);
    }
  }, [isEditing]);

  if (isLoading) {
    return (
      <div className="mt-3 mb-1">
        <Skeleton className="h-6 w-3/4 rounded-md" />
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="px-1">
        <input
          ref={inputRef}
          type="text"
          value={editedTitle}
          onChange={onInputChange}
          onKeyDown={onKeyDown}
          className="w-full text-md border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary cursor-text text-black"
          onClick={e => e.stopPropagation()}
          onMouseDown={e => e.stopPropagation()}
          maxLength={64}
          autoFocus
        />
      </div>
    );
  }

  // Regular title display with random emoji
  return (
    <h3 
      className="text-md font-inter font-medium text-[#696d73] px-1 transition-all group-hover:text-[#464a50] flex items-center overflow-hidden" 
      title={title}
    >
      <span className="mr-2 text-xl flex-shrink-0">{emoji}</span>
      <span className="truncate text-black">{title}</span>
    </h3>
  );
};

export default CardTitle;
