
import React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FreePlanCardProps {
  isSelected: boolean;
  onClick: () => void;
}

const FreePlanCard: React.FC<FreePlanCardProps> = ({
  isSelected,
  onClick
}) => {
  return (
    <div className="cursor-pointer" onClick={onClick}>
      <Card className={cn(
        isSelected 
          ? "border-2 border-primary" 
          : "border border-gray-200 opacity-70"
      )}>
        <div className="p-3">
          <div className="flex items-center text-sm">
            <span className="font-bold mr-2 text-xl">Free</span>
            <span className="text-gray-500 mt-1">
              Schedule & post without AI features
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default FreePlanCard;
