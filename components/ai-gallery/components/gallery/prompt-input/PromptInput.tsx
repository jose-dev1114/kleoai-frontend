
import React, { useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { PromptInputProps } from "./types";
import { useTextareaAnimation } from "./useTextareaAnimation";
import { useOutsideClick } from "./useOutsideClick";
import { MAX_CHARS } from "./constants";

const PromptInput: React.FC<PromptInputProps> = ({ value, onChange, onExpandChange, disabled }) => {
  const isOverLimit = value.length > MAX_CHARS;
  const {
    expanded,
    animationState,
    textareaRef,
    containerRef,
    expandInput,
    collapseInput
  } = useTextareaAnimation(value);

  // Handle clicks outside the component
  useOutsideClick(containerRef, expanded, animationState, collapseInput);

  // Notify parent component of expanded state changes
  useEffect(() => {
    if (onExpandChange) {
      onExpandChange(expanded);
    }
  }, [expanded, onExpandChange]);

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    
    // Auto-expand when content is added
    if (newValue.length > 0 && !expanded) {
      expandInput();
    }
  };

  // Handle textarea click
  const handleClick = () => {
    if (!expanded) {
      expandInput();
    }
  };

  // Handle textarea focus
  const handleFocus = () => {
    expandInput();
  };

  // Handle textarea blur
  const handleBlur = () => {
    // No immediate action on blur
    // Collapse will be handled by click outside handler
  };

  return (
    <div 
      ref={containerRef} 
      className="relative transition-all duration-300 ease-out mx-[-6px]"
      style={{ zIndex: 60 }}
    >
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onClick={handleClick}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder="Describe the changes you'd like to make to your images (optional)"
        className={`w-full min-h-9 pr-4 border-none bg-transparent focus:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none outline-none placeholder:text-gray-400 resize-none overflow-hidden font-manrope text-[1rem] leading-[1.5rem] ${
          isOverLimit ? 'text-red-600' : 'text-gray-800'
        }`}
        style={{ 
          height: expanded ? 'auto' : '36px', 
          minHeight: '36px',
          willChange: 'height',
          position: 'relative',
          zIndex: 60,
          fontSize: '1rem',
          lineHeight: '1.5rem'
        }}
        disabled={!!disabled}
        tabIndex={disabled ? -1 : 0}
      />
    </div>
  );
};

export default PromptInput;
