
import React from 'react';
import Logo from './Logo';
import Navbar from './Navbar';
import { cn } from '@/lib/utils';
import { useIsMobile } from '../hooks/use-mobile';

interface OnboardingLayoutProps {
  children: React.ReactNode;
  className?: string;
  orgName?: string;
  showOrgDropdown?: boolean;
  hideLogo?: boolean;
  disableDropdown?: boolean;
  disableLogout?: boolean;
  isCreatingNewOrg?: boolean;
  isWideLayout?: boolean;
}

const OnboardingLayout = ({ 
  children, 
  className,
  orgName,
  showOrgDropdown = false,
  hideLogo = false,
  disableDropdown = false,
  disableLogout = false,
  isCreatingNewOrg = false,
  isWideLayout = false
}: OnboardingLayoutProps) => {
  const isMobile = useIsMobile();
  
  return (
    <div className={cn(
      "min-h-screen flex",
      isMobile ? "flex-col w-full" : "items-center justify-center p-2",
      "bg-gradient-to-br from-gray-50 to-gray-100"
    )}>
      <div className={cn(
        "w-full mx-auto bg-white animate-scale-in",
        isMobile 
          ? "min-h-screen max-w-none" 
          : isWideLayout 
            ? "rounded-xl shadow-lg border border-gray-100"
            : "max-w-sm rounded-xl shadow-lg border border-gray-100",
        className
      )}
      style={!isMobile && isWideLayout ? { width: '1265px',height:'973px'   } : undefined}
      >
        {/* Navbar doesn't animate */}
        <Navbar 
          orgName={orgName}
          showOrgDropdown={showOrgDropdown}
          disabled={disableDropdown}
          disableLogout={disableLogout}
          className={isMobile ? "" : "rounded-t-xl"} 
        />
        <div className="p-2">
          {!hideLogo && (
            <div className="mb-6 text-center">
              <Logo />
            </div>
          )}
          {/* Content will fade in and out */}
          <div className="min-h-[320px]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingLayout;
