
import React from "react";
import { Globe } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Control } from "react-hook-form";
import { GenerateFormValues } from "./GenerateFormSchema";

interface UrlInputFieldProps {
  control: Control<GenerateFormValues>;
  isInvalid?: boolean;
  onFocus?: () => void;
  disabled?: boolean;
}

export const UrlInputField: React.FC<UrlInputFieldProps> = ({
  control,
  isInvalid = false,
  onFocus,
  disabled = false
}) => {
  // Create a reference to the form item element
  const formItemRef = React.useRef<HTMLDivElement>(null);

  // Apply shake animation when isInvalid changes to true
  React.useEffect(() => {
    if (isInvalid && formItemRef.current) {
      // Remove animation class to reset it (in case it was already there)
      formItemRef.current.classList.remove('animate-shake');

      // Force a reflow (repaint) to ensure the animation runs again
      void formItemRef.current.offsetWidth;

      // Add animation class
      formItemRef.current.classList.add('animate-shake');
    }
  }, [isInvalid]);
  
  return <FormField control={control} name="contextUrl" render={({
    field
  }) => <FormItem className="w-full" ref={formItemRef}>
          <FormLabel className="flex items-center gap-1.5 font-medium text-gray-700 text-sm">
            <Globe className="h-3.5 w-3.5 text-gallery-purple" />
            Context URL
          </FormLabel>
          <FormControl>
            <Input 
              placeholder="Provide a website or social profile link..." 
              {...field} 
              disabled={disabled}
              onFocus={() => {
                if (onFocus) onFocus();
              }} 
              maxLength={100}
              // Prevent all spaces including those from auto-correct or keyboard shortcuts
              onKeyDown={(e) => {
                if (e.key === ' ') {
                  e.preventDefault();
                }
              }}
              // Additional check to prevent pasted content with spaces and
              // catch any double-space periods that might slip through
              // Also remove https:// and http:// prefixes since they're hardcoded
              onChange={(e) => {
                let value = e.target.value.replace(/\s/g, '');
                // Remove https:// or http:// prefixes
                value = value.replace(/^https?:\/\//, '');
                field.onChange(value);
              }}
              className={`w-full text-black bg-white border-gray-200 shadow-sm focus:border-gallery-purple focus:ring-gallery-purple/20 ring-offset-0 focus-visible:ring-2 focus-visible:ring-gallery-purple/20 focus-visible:ring-offset-0 transition-all duration-200 ease-in-out h-8 text-sm ${
                isInvalid ? 'border-red-500 focus:border-gallery-purple' : ''
              } ${
                disabled ? 'opacity-50 cursor-not-allowed bg-gray-100' : ''
              }`} 
            />
          </FormControl>
          <FormDescription className="text-gray-500 text-xs mt-1">Kleo analyzes your website or social media profile to capture your brand&apos;s tone, colors, and style—then uses it to generate on-brand visuals.</FormDescription>
        </FormItem>} />;
};
