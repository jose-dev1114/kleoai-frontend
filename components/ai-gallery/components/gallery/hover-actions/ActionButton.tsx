
import React from "react";
import { Loader2 } from "lucide-react";

interface ActionButtonProps {
  onClick: (e: React.MouseEvent) => void;
  isLoading?: boolean;
  isDisabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
  text?: string;
  testId?: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  onClick,
  isLoading = false,
  isDisabled = false,
  className = "",
  icon,
  text,
  testId
}) => {
  // Common button styling with reduced opacity for better blending
  const buttonBaseStyle = "bg-black/40 backdrop-blur-sm border border-white/20";
  const buttonStyle = `${buttonBaseStyle} ${isDisabled ? 'opacity-40 cursor-default' : 'hover:bg-black/60 cursor-pointer'} ${className}`;
  
  const handleClick = (e: React.MouseEvent) => {
    if (!isDisabled && !isLoading) {
      onClick(e);
    }
  };
  
  return (
    <div 
      className={`rounded flex items-center justify-center ${buttonStyle}`}
      onClick={handleClick}
      data-testid={testId}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 text-white animate-spin" />
      ) : text ? (
        <span className="text-xs font-medium text-white">{text}</span>
      ) : (
        icon
      )}
    </div>
  );
};

export default ActionButton;
