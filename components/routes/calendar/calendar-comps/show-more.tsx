import React, { useEffect, useRef, useState, Children } from "react";
import { useDndMonitor } from "@dnd-kit/core";
import styles from "../publish.module.sass";
import cx from "classnames";

type Props = {
  children: any;
  handleClose: () => void;
  isOpen: boolean;
  isWeekly?: boolean;
  isLastRow?: boolean;
  itemCount?: number;
};

const ShowMoreModal = ({
  children,
  handleClose,
  isOpen,
  isWeekly,
  isLastRow = false,
  itemCount = 0,
}: Props) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);



  const handleClickOutside = (e: MouseEvent) => {
    if (
      modalRef.current &&
      e.target instanceof Node &&
      !modalRef.current.contains(e.target) &&
      !(
        e.target instanceof Element && e.target.closest("#postPopover") !== null
      ) &&
      !(e.target instanceof HTMLHtmlElement)
    ) {
      handleClose();
      //remove pointer events from body
      document.body.style.pointerEvents = "";
    }
  };

  useEffect(() => {
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    else document.removeEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Determine if we need scrolling (last row and more than 5 items)
  const needsScrolling = itemCount > 3;

  // Track which element is being dragged
  const [draggedId, setDraggedId] = useState<string | null>(null);
  
  // Enhanced dnd monitor to track which specific element is being dragged
  useDndMonitor({
    onDragStart: (event) => {
      setIsDragging(true);
      setDraggedId(event.active.id.toString());
      
      // When dragging starts, temporarily disable the scrollable class
      // This prevents the cursor offset issue
      if (modalRef.current) {
        // Save the current scroll position
        const scrollTop = modalRef.current.scrollTop;
        
        // Apply the style changes
        modalRef.current.style.overflow = "visible";
        modalRef.current.style.maxHeight = "none";
        
        // Scroll to the same position to maintain visual consistency
        setTimeout(() => {
          if (modalRef.current) {
            modalRef.current.scrollTop = scrollTop;
          }
        }, 0);
      }
    },
    onDragEnd: () => {
      setIsDragging(false);
      setDraggedId(null);
      
      // Reset the styles when dragging ends
      if (modalRef.current && needsScrolling) {
        modalRef.current.style.overflow = "";
        modalRef.current.style.maxHeight = "";
      }
    },
    onDragCancel: () => {
      setIsDragging(false);
      setDraggedId(null);
      
      // Reset the styles when dragging is canceled
      if (modalRef.current && needsScrolling) {
        modalRef.current.style.overflow = "";
        modalRef.current.style.maxHeight = "";
      }
    },
  });

  if (!children?.length || !isOpen) return <></>;
  return (
    <div
      className={cx(
        styles.showMoreBox,
        isWeekly && styles.isWeeklyShowMore,
        isLastRow && styles.isLastRowShowMore,
        needsScrolling && !isDragging && styles.scrollableShowMore
      )}
      ref={modalRef}
      // We're now handling the styles directly in the drag event handlers
      // This prevents any style flickering and ensures proper cursor positioning
    >
      {children}
    </div>
  );
};

export default ShowMoreModal;
