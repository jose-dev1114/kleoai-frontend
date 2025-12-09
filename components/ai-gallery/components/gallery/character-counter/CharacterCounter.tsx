
import React from "react";

interface CharacterCounterProps {
  charactersRemaining: number;
  showCharacterCount: boolean;
  maxChars: number;
}

const CharacterCounter: React.FC<CharacterCounterProps> = ({
  charactersRemaining,
  showCharacterCount,
  maxChars
}) => {
  if (!showCharacterCount) return null;

  // Determine the color based on remaining characters
  const getCounterColor = () => {
    if (charactersRemaining === 0) return "text-red-500";
    if (charactersRemaining <= maxChars * 0.1) return "text-red-500"; // Last 10% (red)
    if (charactersRemaining <= maxChars * 0.5) return "text-orange-500"; // 50% to 10% (orange)
    return "text-green-500"; // More than 50% left (green)
  };

  // Determine the counter text
  const getCounterText = () => {
    // if (charactersRemaining === 0) return "Max char reached";
    return charactersRemaining.toString();
  };

  return (
    <span className={`text-xs whitespace-nowrap font-medium ${getCounterColor()}`}>
      {getCounterText()}
    </span>
  );
};

export default CharacterCounter;
