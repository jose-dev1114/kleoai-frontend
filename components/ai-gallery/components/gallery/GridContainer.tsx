import React, { forwardRef } from "react";

interface GridContainerProps {
  children: React.ReactNode;
  className?: string;
}

const GridContainer = forwardRef<HTMLDivElement, GridContainerProps>(
  ({ children, className = "w-full" }, ref) => {
    return (
      <div ref={ref} className={`${className} relative z-10`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 pt-4 pb-8 px-1">
          {children}
        </div>
      </div>
    );
  }
);

GridContainer.displayName = "GridContainer";

export default GridContainer;
