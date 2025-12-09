
import { useEffect, useRef } from "react";
import { AnimationState } from "./types";

export const useOutsideClick = (
  containerRef: React.RefObject<HTMLDivElement>,
  expanded: boolean,
  animationState: AnimationState,
  collapseInput: () => void
) => {
  // Track if we're currently interacting with a dropdown
  const dropdownInteractionRef = useRef(false);
  // Track if user is selecting text
  const isSelectingTextRef = useRef(false);
  
  useEffect(() => {
    // Helper function to check if an element is part of a dropdown
    const isSelectRelatedElement = (target: Element | null): boolean => {
      if (!target) return false;
      
      return (
        // Check for various dropdown-related selectors
        target.closest('[role="combobox"]') !== null ||
        target.closest('[role="listbox"]') !== null ||
        target.closest('.radix-select') !== null ||
        target.closest('[data-radix-select-viewport]') !== null ||
        target.closest('[data-radix-popper]') !== null ||
        target.closest('[data-state="open"]') !== null ||
        target.closest('.select-dropdown') !== null ||
        // Add class names specific to your dropdowns if needed
        target.closest('[class*="SelectContent"]') !== null
      );
    };
    
    // Check if the click is on the Generate Images button
    const isGenerateButtonClick = (target: Element | null): boolean => {
      if (!target) return false;
      
      const button = target.closest('button');
      if (!button) return false;
      const buttonContent = button.textContent?.includes('Generate Images') ||
      button.querySelector('*')?.textContent?.includes('Generate Images') ||
      button.closest('.flex')?.querySelector('*')?.textContent?.includes('Generate Images')
      // Check for Generate Images text content or its parent element
      return !!buttonContent;
    };

    // Capture phase handler for mousedown events
    const handleCaptureMouseDown = (event: MouseEvent) => {
      const target = event.target as Element;
      
      // Set flag if we're interacting with a dropdown
      if (isSelectRelatedElement(target)) {
        dropdownInteractionRef.current = true;
        
        // Reset the flag after a short delay
        setTimeout(() => {
          dropdownInteractionRef.current = false;
        }, 300);
      }
      
      // Check if mousedown is on the textarea - start of potential text selection
      if (containerRef.current && containerRef.current.contains(target as Node)) {
        isSelectingTextRef.current = true;
      }
    };
    
    // Handle mouseup to detect end of text selection
    const handleMouseUp = () => {
      // Small delay to allow selection to complete
      setTimeout(() => {
        isSelectingTextRef.current = false;
      }, 100);
    };
    
    // Bubble phase handler for mouse events
    const handleClickOutside = (event: MouseEvent) => {
      // Skip if we're already in a transition state
      if (animationState !== "idle") return;
      
      const target = event.target as Element;
      
      // If we're interacting with a dropdown or selecting text, don't collapse
      if (dropdownInteractionRef.current || isSelectRelatedElement(target) || isSelectingTextRef.current) {
        return;
      }
      
      // Check if the click is inside the parent component container
      const isClickInsideComponent = target?.closest('.p-4.bg-white\\/95');
      
      // Check if the click is on the Edit Image Text button
      const isEditImageTextClick = target?.closest('button')?.textContent?.includes('Edit Image Text');
      
      // Check if the click is within the Edit Image Text section
      const isImageTextSectionClick = target?.closest('[data-image-text-section]');
      
      // Check if clicking on Generate Images button
      const isGenerateClick = isGenerateButtonClick(target);
      
      // Don't prevent Generate button's default action by returning early
      // Just collapse if clicking outside or on Generate button
      if ((!isClickInsideComponent && !isImageTextSectionClick && expanded) || isGenerateClick) {
        collapseInput();
        
        // Don't stop event propagation, let it continue to the Generate button's click handler
      }
    };
    
    // Add capture phase listener for dropdown interaction tracking
    document.addEventListener("mousedown", handleCaptureMouseDown, true);
    // Add regular phase listener for outside click detection
    document.addEventListener("mousedown", handleClickOutside);
    // Add mouseup listener to detect end of text selection
    document.addEventListener("mouseup", handleMouseUp);
    
    return () => {
      document.removeEventListener("mousedown", handleCaptureMouseDown, true);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [expanded, animationState, containerRef, collapseInput]);
};
