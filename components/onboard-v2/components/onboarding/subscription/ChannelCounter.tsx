
import React from "react";
import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";

interface ChannelCounterProps {
  channelCount: number;
  setChannelCount: (count: number) => void;
  disabled?: boolean;
}

const ChannelCounter: React.FC<ChannelCounterProps> = ({
  channelCount,
  setChannelCount,
  disabled = false
}) => {
  const handleDecreaseChannels = () => {
    if (channelCount > 1) {
      setChannelCount(channelCount - 1);
    }
  };

  const handleIncreaseChannels = () => {
    if (channelCount < 6) {
      setChannelCount(channelCount + 1);
    }
  };

  // Hide controls completely when dealing with free plan (which is indicated by fixed count of 6)
  const isFreeOrDisabled = disabled || channelCount === 6;

  return (
    <div className="flex items-center justify-center space-x-3 mt-2">
      { 
        <Button 
          variant="outline"
          size="icon"
          className={`rounded-sm h-10 w-10 p-0 flex items-center justify-center  `}
          onClick={handleDecreaseChannels}
          disabled={channelCount <= 1 || disabled}
          style={{ display: channelCount === 6 && disabled ? "none !important" : "flex" }}
        >
          <Minus className="h-4 w-4" />
        </Button>
       }
      
      <div className="bg-gray-50 px-4 py-1 text-lg font-bold rounded-lg w-12 text-center">
        {channelCount}
      </div>
      
      { 
        <Button 
          variant="outline"
          size="icon"
          className={`rounded-sm h-10 w-10 p-0 flex items-center justify-center  `}
          onClick={handleIncreaseChannels}
          disabled={channelCount >= 6 || disabled}
          style={{ display: channelCount === 6 && disabled ? "none !important" : "flex" }}
        >
          <Plus className="h-4 w-4" />
        </Button>
      }
    </div>
  );
};

export default ChannelCounter;
