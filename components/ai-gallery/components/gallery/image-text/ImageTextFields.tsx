import React, { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

interface ImageTextFieldsProps {
  headline: string;
  tagline: string;
  cta: string;
  setHeadline: (value: string) => void;
  setTagline: (value: string) => void;
  setCta: (value: string) => void;
  hideHeadline: boolean;
  hideTagline: boolean;
  hideCta: boolean;
  setHideHeadline: (value: boolean) => void;
  setHideTagline: (value: boolean) => void;
  setHideCta: (value: boolean) => void;
  isExpanded: boolean;
  onClose?: () => void;
  disabled?: boolean;
}

const ImageTextFields: React.FC<ImageTextFieldsProps> = ({
  headline,
  tagline,
  cta,
  setHeadline,
  setTagline,
  setCta,
  hideHeadline,
  hideTagline,
  hideCta,
  setHideHeadline,
  setHideTagline,
  setHideCta,
  isExpanded,
  onClose,
  disabled = false
}) => {
  const [requestedAccess, setRequestedAccess] = useState<boolean>(false);
  
  // Create refs for all focusable elements
  const headlineInputRef = useRef<HTMLInputElement>(null);
  const headlineCheckboxRef = useRef<HTMLButtonElement>(null);
  const taglineInputRef = useRef<HTMLInputElement>(null);
  const taglineCheckboxRef = useRef<HTMLButtonElement>(null);
  const ctaInputRef = useRef<HTMLInputElement>(null);
  const ctaCheckboxRef = useRef<HTMLButtonElement>(null);
  const requestButtonRef = useRef<HTMLButtonElement>(null);

  // Create array of refs in tab order
  const tabOrder = [
    { ref: headlineInputRef, disabled: disabled || hideHeadline },
    { ref: headlineCheckboxRef, disabled: disabled },
    { ref: taglineInputRef, disabled: disabled || hideTagline },
    { ref: taglineCheckboxRef, disabled: disabled },
    { ref: ctaInputRef, disabled: disabled || hideCta },
    { ref: ctaCheckboxRef, disabled: disabled },
    { ref: requestButtonRef, disabled: disabled }
  ];

  const handleKeyDown = (e: React.KeyboardEvent, currentIndex: number) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      
      const direction = e.shiftKey ? -1 : 1;
      let nextIndex = currentIndex + direction;
      
      // Find the next focusable element
      while (nextIndex >= 0 && nextIndex < tabOrder.length) {
        const nextElement = tabOrder[nextIndex];
        if (!nextElement.disabled && nextElement.ref.current) {
          nextElement.ref.current.focus();
          return;
        }
        nextIndex += direction;
      }
      
      // If we reach the end, wrap around
      if (direction === 1 && nextIndex >= tabOrder.length) {
        // Find first focusable element
        const firstFocusable = tabOrder.find(item => !item.disabled && item.ref.current);
        if (firstFocusable) {
          firstFocusable.ref.current?.focus();
        }
      } else if (direction === -1 && nextIndex < 0) {
        // Find last focusable element
        const lastFocusable = [...tabOrder].reverse().find(item => !item.disabled && item.ref.current);
        if (lastFocusable) {
          lastFocusable.ref.current?.focus();
        }
      }
    }
  };

  if (!isExpanded) return null;

  return (
    <div className="flex flex-col gap-3 mt-2 animate-fade-in" data-image-text-section>
      <div className="flex flex-col gap-1">
        <label htmlFor="headline" className="text-xs font-medium text-[#8E9196]">
          Headline
        </label>
        <div className="flex items-center gap-3">
          <Input
            ref={headlineInputRef}
            id="headline"
            data-tab-headline
            value={hideHeadline ? '' : headline}
            onChange={e => setHeadline(e.target.value)}
            onKeyDown={e => handleKeyDown(e, 0)}
            className="h-8 text-xs selection:bg-gray-200 text-black"
            placeholder={hideHeadline && headline ? headline : "Write your image's headline"}
            disabled={disabled || hideHeadline}
            tabIndex={disabled || hideHeadline ? -1 : 0}
          />
          <div className="flex items-center gap-2 whitespace-nowrap">
            <Checkbox
              ref={headlineCheckboxRef}
              id="hideHeadline"
              isWeird
              checked={hideHeadline}
              onCheckedChange={(checked: boolean) => {
                setHideHeadline(checked);
              }}
              onKeyDown={e => handleKeyDown(e, 1)}
              disabled={disabled}
              tabIndex={disabled ? -1 : 0}
            />
            <label htmlFor="hideHeadline" className="text-xs text-gray-500 cursor-pointer">
              Hide from image
            </label>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="tagline" className="text-xs font-medium text-[#8E9196]">
          Tagline
        </label>
        <div className="flex items-center gap-3">
          <Input
            ref={taglineInputRef}
            id="tagline"
            data-tab-tagline
            value={hideTagline ? '' : tagline}
            onChange={e => setTagline(e.target.value)}
            onKeyDown={e => handleKeyDown(e, 2)}
            className="h-8 text-xs selection:bg-gray-200 text-black"
            placeholder={hideTagline && tagline ? tagline : "Write your image's tagline"}
            disabled={disabled || hideTagline}
            tabIndex={disabled || hideTagline ? -1 : 0}
          />
          <div className="flex items-center gap-2 whitespace-nowrap">
            <Checkbox
              ref={taglineCheckboxRef}
              id="hideTagline"
              checked={hideTagline}
              isWeird
              onCheckedChange={(checked: boolean) => {
                setHideTagline(checked);
              }}
              onKeyDown={e => handleKeyDown(e, 3)}
              disabled={disabled}
              tabIndex={disabled ? -1 : 0}
            />
            <label htmlFor="hideTagline" className="text-xs text-gray-500 cursor-pointer">
              Hide from image
            </label>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="cta" className="text-xs font-medium text-[#8E9196]">
          CTA
        </label>
        <div className="flex items-center gap-3">
          <Input
            ref={ctaInputRef}
            id="cta"
            data-tab-cta
            value={hideCta ? '' : cta}
            onChange={e => setCta(e.target.value)}
            onKeyDown={e => handleKeyDown(e, 4)}
            className="h-8 text-xs selection:bg-gray-200 text-black"
            placeholder={hideCta && cta ? cta : "Write your image's call-to-action"}
            disabled={disabled || hideCta}
            tabIndex={disabled || hideCta ? -1 : 0}
          />
          <div className="flex items-center gap-2 whitespace-nowrap">
            <Checkbox
              ref={ctaCheckboxRef}
              id="hideCta"
              checked={hideCta}
              isWeird
              onCheckedChange={(checked: boolean) => {
                setHideCta(checked);
              }}
              onKeyDown={e => handleKeyDown(e, 5)}
              disabled={disabled}
              tabIndex={disabled ? -1 : 0}
            />
            <label htmlFor="hideCta" className="text-xs text-gray-500 cursor-pointer">
              Hide from image
            </label>
          </div>
        </div>
      </div>

      {/* Separator and Batch Creation Section */}
      <Separator className="my-3" />
      
      <div className="flex flex-col gap-2 px-0 py-[4px]">
        <h3 className="text-sm font-medium text-black">Batch Create Images (Beta)</h3>
        <p className="text-xs text-[#8E9196]">
          Upload your CSV of headlines, taglines, and CTAs to instantly generate up to 100 custom images—each tailored to your content and visual style.
        </p>
        <div className="mt-1">
          <Button
            ref={requestButtonRef}
            variant="outline"
            size="sm"
            className={`h-8 text-black ${requestedAccess ? 'bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/30 hover:bg-[#4CAF50]/10 hover:text-[#4CAF50] hover:border-[#4CAF50]/30 cursor-default' : 'bg-white border-gray-200'} transition-all text-xs`}
            onClick={() => setRequestedAccess(true)}
            onKeyDown={e => handleKeyDown(e, 6)}
            disabled={disabled}
            tabIndex={disabled ? -1 : 0}
          >
            {requestedAccess ? (
              <>
                <Check className="h-3 w-3 mr-1.5" />
                Awaiting Access
              </>
            ) : (
              'Request Access'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ImageTextFields;