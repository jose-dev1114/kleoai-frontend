import React, { CSSProperties } from "react";
import { useDroppable } from "@dnd-kit/core";
type Props = {
  className?: string;
  style: CSSProperties;
  id: string;
  children: any;
  skip: boolean;
};
export function Droppable({ style, className, id, children, skip }: Props) {
  // Use the hook always, but skip the logic if `skip` is true
  const { isOver, setNodeRef } = useDroppable({ id, disabled: skip });

  const hoverStyle = {
    backgroundColor: isOver ? "rgba(247, 35, 247, 0.05)" : undefined,
  };

  return (
    <div
      className={className}
      style={{ ...hoverStyle, ...style }}
      ref={setNodeRef}
    >
      {children}
    </div>
  );
}
