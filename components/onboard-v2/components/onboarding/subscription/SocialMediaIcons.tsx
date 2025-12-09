
import React from 'react';
import FacebookIcon from "@/icons/billing-v2-icon/fb.svg"
import TwitterIcon from "@/icons/billing-v2-icon/x.svg"
import InstagramIcon from "@/icons/billing-v2-icon/insta.svg"
import LinkedInIcon from "@/icons/billing-v2-icon/linkedin.svg"
import TiktokIcon from "@/icons/billing-v2-icon/tiktok-disabled.svg"
import YoutubeIcon from "@/icons/billing-v2-icon/youtube-disabled.svg"
import SnapchatIcon from "@/icons/billing-v2-icon/snapchat-disabled.svg"
import BlueskyIcon from "@/icons/billing-v2-icon/bluesky-disabled.svg"
import TelegramIcon from "@/icons/billing-v2-icon/telegram-disabled.svg"
import GoogleIcon from "@/icons/billing-v2-icon/google.svg"
import PinterestIcon from "@/icons/billing-v2-icon/pinterset.svg"
import ThreadIcon from "@/icons/billing-v2-icon/thread-x-disabled.svg"
import RedditIcon from "@/icons/billing-v2-icon/redit-disabled.svg" 
const SocialMediaIcons: React.FC = () => {
  return (
    <div className="flex flex-wrap gap-2 justify-center items-center">
      <div className=" rounded-full flex items-center justify-center">
      <FacebookIcon  />
      </div>
      <div className="  rounded-full flex items-center justify-center">
         <InstagramIcon/>
      </div>
      <div className=" rounded-full flex items-center justify-center">
      <LinkedInIcon/>
      </div>
      <div className="  rounded-full flex items-center justify-center">
         <GoogleIcon/>
      </div>
      <div className="  rounded-full flex items-center justify-center">
         <TwitterIcon/>
      </div>
      <div className="  rounded-full flex items-center justify-center">
      <PinterestIcon/>
      </div>
      
      {/* Additional social media icons */}
      <div className="   rounded-full flex items-center justify-center">
        <TiktokIcon  />
      </div>
      <div className=" rounded-full flex items-center justify-center">
        <YoutubeIcon/>
      </div>
      <div className=" rounded-full flex items-center justify-center">
        <ThreadIcon/>
      </div>
      <div className=" rounded-full flex items-center justify-center">
        <RedditIcon/>
      </div>
      <div className=" rounded-full flex items-center justify-center">
        <TelegramIcon/>
      </div>
      <div className=" rounded-full flex items-center justify-center">
         <SnapchatIcon/>
      </div>
      <div className=" rounded-full flex items-center justify-center">
         <BlueskyIcon/>
      </div>
      <div 
        style={{
          display: 'inline-flex',
          height: '20px',
          padding: '8px 8px',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '10px',
          flexShrink: 0,
          borderRadius: '6px',
          border: '2px solid #E5E7EB',
          background: '#FFF',
          color: '#374151',
          fontFamily: 'Inter',
          fontSize: '10px',
          fontStyle: 'normal',
          fontWeight: 600,
          lineHeight: 'normal'
        }}
      >
        Soon
      </div>
    </div>
  );
};

export default SocialMediaIcons;
