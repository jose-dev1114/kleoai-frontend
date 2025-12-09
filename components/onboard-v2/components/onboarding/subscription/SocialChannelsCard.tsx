
import React from 'react';
import { Card } from '@/components/ui/card';
import SocialMediaIcons from './SocialMediaIcons';
import ChannelCounter from './ChannelCounter';
import { cn } from '@/lib/utils';

interface SocialChannelsCardProps {
  channelCount: number;
  setChannelCount: (count: number) => void;
  disabled?: boolean;
  isFree?: boolean;
}

const SocialChannelsCard: React.FC<SocialChannelsCardProps> = ({
  channelCount,
  setChannelCount,
  disabled = false,
  isFree = false
}) => {
  return (
    <Card className="p-3">
      <div className="space-y-2">
        <p className="text-xs text-center text-gray-600 mb-1">
          {isFree ? "All socials available in Free plan" : "Select your social channels"}
        </p>
        
        <div className="flex justify-center">
          <SocialMediaIcons />
        </div>
        
        <ChannelCounter 
          channelCount={channelCount} 
          setChannelCount={setChannelCount} 
          disabled={disabled}
        />
      </div>
    </Card>
  );
};

export default SocialChannelsCard;
