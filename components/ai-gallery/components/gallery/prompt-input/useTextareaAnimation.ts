
import { useState, useEffect, useRef } from "react";
import { AnimationState } from "./types";

export const useTextareaAnimation = (value: string) => {
  const [expanded, setExpanded] = useState(false);
  const [animationState, setAnimationState] = useState<AnimationState>("idle");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Calculate content height without affecting layout
  const calculateContentHeight = (): number => {
    if (!textareaRef.current) return 36;
    
    // Temporarily remove transitions for accurate measurement
    const prevTransition = textareaRef.current.style.transition;
    const prevHeight = textareaRef.current.style.height;
    
    textareaRef.current.style.transition = 'none';
    textareaRef.current.style.height = 'auto';
    
    const contentHeight = Math.max(36, textareaRef.current.scrollHeight);
    
    // Restore previous styles without triggering reflow
    textareaRef.current.style.height = prevHeight;
    textareaRef.current.style.transition = prevTransition;
    
    return contentHeight;
  };

  // Expand input with animation
  const expandInput = () => {
    if (!textareaRef.current || expanded || animationState !== "idle") return;
    
    // Set states
    setAnimationState("expanding");
    
    // Get content height for animation target
    const contentHeight = calculateContentHeight();
    
    // Setup initial state for animation
    textareaRef.current.style.height = '36px';
    
    // Force reflow
    void textareaRef.current.offsetHeight;
    
    // Apply transition properties with the same smooth cubic-bezier as collapsing
    textareaRef.current.style.transition = `
      height 0.25s cubic-bezier(0.4, 0.0, 0.2, 1),
      opacity 0.2s ease-in
    `;
    
    // Trigger animation
    animationFrameRef.current = requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.style.height = `${contentHeight}px`;
        
        // Reset animation state after transition completes
        const transitionEndHandler = () => {
          setExpanded(true);
          setAnimationState("idle");
          textareaRef.current?.removeEventListener('transitionend', transitionEndHandler);
        };
        
        textareaRef.current.addEventListener('transitionend', transitionEndHandler, { once: true });
      }
    });
  };

  // Collapse input with animation
  const collapseInput = () => {
    if (!textareaRef.current || !expanded || animationState !== "idle") return;
    
    // Set animation state
    setAnimationState("collapsing");
    
    // Apply transition properties
    textareaRef.current.style.transition = `
      height 0.25s cubic-bezier(0.4, 0.0, 0.2, 1),
      opacity 0.2s ease-in
    `;
    
    // Start collapse animation
    textareaRef.current.style.height = '36px';
    
    // Reset state after animation
    const transitionEndHandler = () => {
      setExpanded(false);
      setAnimationState("idle");
      
      if (textareaRef.current) {
        textareaRef.current.removeEventListener('transitionend', transitionEndHandler);
      }
    };
    
    textareaRef.current.addEventListener('transitionend', transitionEndHandler, { once: true });
  };

  // Handle animations with proper cleanup
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Initialize component with proper height if there's initial content
  useEffect(() => {
    if (value && textareaRef.current) {
      const contentHeight = calculateContentHeight();
      
      if (contentHeight > 36) {
        setExpanded(true);
        textareaRef.current.style.height = `${contentHeight}px`;
      }
    }
  }, []);

  // Update height when content changes
  useEffect(() => {
    if (textareaRef.current && expanded) {
      const contentHeight = calculateContentHeight();
      textareaRef.current.style.height = `${contentHeight}px`;
    }
  }, [value, expanded]);

  return {
    expanded,
    animationState,
    textareaRef,
    containerRef,
    expandInput,
    collapseInput,
    calculateContentHeight,
  };
};
