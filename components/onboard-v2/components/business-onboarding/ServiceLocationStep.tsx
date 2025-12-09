import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader, Info } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { useIsMobile } from '../../hooks/use-mobile';
import { cn } from '@/lib/utils';

interface ServiceLocationStepProps {
  onBack: () => void;
  onFinish: (locationType: 'local' | 'online', offerType: 'products' | 'services', businessSummary: string) => void;
  isLoading: boolean;
  initialLocationType?: 'local' | 'online' | null;
  initialOfferType?: 'products' | 'services' | null;
  initialSummary?: string;
}

const ServiceLocationStep: React.FC<ServiceLocationStepProps> = ({
  onBack,
  onFinish,
  isLoading,
  initialLocationType = null,
  initialOfferType = null,
  initialSummary = ''
}) => {
  const [locationType, setLocationType] = useState<'local' | 'online' | null>(initialLocationType);
  const [offerType, setOfferType] = useState<'products' | 'services' | null>(initialOfferType);
  const [businessSummary, setBusinessSummary] = useState(initialSummary || '');
  const [isBackLoading, setIsBackLoading] = useState(false);
  const [isFinishClicked, setIsFinishClicked] = useState(false);
  const isMobile = useIsMobile();
  
  const minCharacters = 140;
  const maxCharacters = 1000;
  const hasMinCharacters = businessSummary.length >= minCharacters;
  const remainingChars = minCharacters - businessSummary.length;
  
  const handleFinish = () => {
    if (locationType && offerType && hasMinCharacters) {
      setIsFinishClicked(true);
      onFinish(locationType, offerType, businessSummary);
    }
  };
  
  const handleBackClick = () => {
    setIsBackLoading(true);
    // Just show the loader briefly, then call the actual back function
    setTimeout(() => {
      setIsBackLoading(false);
      onBack();
    }, 300);
  };
  
  const handleLocationOptionClick = (value: 'local' | 'online') => {
    if (isLoading || isFinishClicked) return;
    setLocationType(value);
  };
  
  const handleOfferOptionClick = (value: 'products' | 'services') => {
    if (isLoading || isFinishClicked) return;
    setOfferType(value);
  };
  
  const handleSummaryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (isLoading || isFinishClicked) return;
    const value = e.target.value;
    if (value.length <= maxCharacters) {
      setBusinessSummary(value);
    }
  };
  
  return <div className={cn("space-y-4", isMobile && "pb-5")}>
      <div className="mb-2">
        <h3 className="text-base font-medium text-left mb-0 text-black">Where do you serve your customers?</h3>
        <p className="text-xs text-gray-500 mb-1 text-left">Does your Business primarily serve customers at a physical location or online?</p>
      </div>
      
      <RadioGroup value={locationType || ""} onValueChange={value => setLocationType(value as 'local' | 'online')} className="space-y-2" disabled={isLoading || isFinishClicked}>
        <div className={`flex items-start space-x-3 border border-gray-200 rounded-lg p-2 hover:bg-gray-50 cursor-pointer ${locationType === 'local' ? 'bg-gray-50' : ''} ${isLoading || isFinishClicked ? 'opacity-70 cursor-not-allowed' : ''}`} onClick={() => handleLocationOptionClick('local')}>
          <RadioGroupItem id="local" value="local" className={`mt-1 ${locationType !== 'local' ? 'text-gray-300 border-gray-300' : ''}`} disabled={isLoading || isFinishClicked} />
          <div className="space-y-0 flex-1">
            <label htmlFor="local" className="font-medium text-sm block cursor-pointer text-black">Local</label>
            <p className="text-xs text-gray-500">For businesses that sell physical products or goods. This includes retail stores, restaurants, and similar businesses.</p>
          </div>
        </div>

        <div className={`flex items-start space-x-3 border border-gray-200 rounded-lg p-2 hover:bg-gray-50 cursor-pointer ${locationType === 'online' ? 'bg-gray-50' : ''} ${isLoading || isFinishClicked ? 'opacity-70 cursor-not-allowed' : ''}`} onClick={() => handleLocationOptionClick('online')}>
          <RadioGroupItem id="online" value="online" className={`mt-1 ${locationType !== 'online' ? 'text-gray-300 border-gray-300' : ''}`} disabled={isLoading || isFinishClicked} />
          <div className="space-y-0 flex-1">
            <label htmlFor="online" className="font-medium text-sm block cursor-pointer text-black">Online</label>
            <p className="text-xs text-gray-500">For businesses operating primarily online. This includes e-commerce platforms, agencies, and other digital services.</p>
          </div>
        </div>
      </RadioGroup>

      <div className="mt-4 mb-2">
        <h3 className="text-base font-medium text-left mb-0 text-black">What do you offer to your customers?</h3>
        <p className="text-xs text-gray-500 mb-1 text-left">Does your Business primarily offers physical products or services?</p>
      </div>
      
      <RadioGroup value={offerType || ""} onValueChange={value => setOfferType(value as 'products' | 'services')} className="space-y-2" disabled={isLoading || isFinishClicked}>
        <div className={`flex items-start space-x-3 border border-gray-200 rounded-lg p-2 hover:bg-gray-50 cursor-pointer ${offerType === 'products' ? 'bg-gray-50' : ''} ${isLoading || isFinishClicked ? 'opacity-70 cursor-not-allowed' : ''}`} onClick={() => handleOfferOptionClick('products')}>
          <RadioGroupItem id="products" value="products" className={`mt-1 ${offerType !== 'products' ? 'text-gray-300 border-gray-300' : ''}`} disabled={isLoading || isFinishClicked} />
          <div className="space-y-0 flex-1">
            <label htmlFor="products" className="font-medium text-sm block cursor-pointer text-black">Products</label>
            <p className="text-xs text-gray-500">
              For businesses that sell physical products or goods. This includes retail stores, restaurants, and similar businesses.
            </p>
          </div>
        </div>

        <div className={`flex items-start space-x-3 border border-gray-200 rounded-lg p-2 hover:bg-gray-50 cursor-pointer ${offerType === 'services' ? 'bg-gray-50' : ''} ${isLoading || isFinishClicked ? 'opacity-70 cursor-not-allowed' : ''}`} onClick={() => handleOfferOptionClick('services')}>
          <RadioGroupItem id="services" value="services" className={`mt-1 ${offerType !== 'services' ? 'text-gray-300 border-gray-300' : ''}`} disabled={isLoading || isFinishClicked} />
          <div className="space-y-0 flex-1">
            <label htmlFor="services" className="font-medium text-sm block cursor-pointer text-black">Services</label>
            <p className="text-xs text-gray-500">
              For businesses that provide services to customers. This includes salons, repair shops, and similar businesses.
            </p>
          </div>
        </div>
      </RadioGroup>

      <div className="mt-4 mb-2">
        <h3 className="text-base font-medium text-left mb-0 text-black">Business summary</h3>
        <p className="text-xs text-gray-500 mb-1 text-left">Provide a summary of your Business. Highlight the primary products or services you offer your customers and your target audience. Kleo will utilize this information for context when creating content for you.</p>
        <Textarea value={businessSummary} onChange={handleSummaryChange} className={`mt-2 w-full text-sm text-black ${!hasMinCharacters && businessSummary.length > 0 ? 'border-orange-300' : ''} ${isLoading || isFinishClicked ? 'opacity-70' : ''}`} placeholder="Describe your Business..." rows={isMobile ? 7 : 4} disabled={isLoading || isFinishClicked} />
        <div className="flex justify-between items-center mt-1">
          <div className="flex items-center">
            {!hasMinCharacters && <>
                <Info className="w-3.5 h-3.5 text-gray-400 mr-1" />
                <p className="text-xs text-gray-500">
                  {remainingChars} more characters needed
                </p>
              </>}
          </div>
          <p className="text-xs text-black">
            {businessSummary.length}/{maxCharacters}
          </p>
        </div>
      </div>

      <div className={cn(
        "flex gap-3 mt-5",
        isMobile ? 
        "fixed bottom-0 left-0 right-0 p-3 bg-white/80 backdrop-blur-sm border-t border-gray-100 shadow-sm z-10" :
        ""
      )}>
        <Button onClick={handleBackClick} variant="outline" className="rounded-lg text-sm font-medium h-9 w-24 border-gray-200 hover:bg-gray-50 hover:text-black transition-all duration-200 text-black" disabled={isLoading || isFinishClicked}>
          {isBackLoading ? <Loader className="w-4 h-4 animate-spin mx-auto" /> : "Back"}
        </Button>
        <Button onClick={handleFinish} className={cn("rounded-lg text-sm font-medium h-9", isMobile ? "w-full" : "flex-1")} disabled={isLoading || isFinishClicked || !locationType || !offerType || !hasMinCharacters}>
          {isLoading ? <span className="flex items-center gap-2">
              <Loader className="w-4 h-4 animate-spin" />
              Processing...
            </span> : "Finish"}
        </Button>
      </div>
    </div>;
};

export default ServiceLocationStep;
