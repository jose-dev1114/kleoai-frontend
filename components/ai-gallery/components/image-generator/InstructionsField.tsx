import React, { useRef, useState, useEffect } from "react";
import { MessageSquareText } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Control } from "react-hook-form";
import { GenerateFormValues } from "./GenerateFormSchema";
import { MAX_CHARS, SHOW_COUNTER_THRESHOLD } from "../../components/gallery/prompt-input/constants";

interface InstructionsFieldProps {
  control: Control<GenerateFormValues>;
  disabled?: boolean;
}

export const InstructionsField: React.FC<InstructionsFieldProps> = ({
  control,
  disabled
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [charactersRemaining, setCharactersRemaining] = useState(MAX_CHARS);

  // Update container width on mount and resize
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const width = containerRef.current.getBoundingClientRect().width;
        setContainerWidth(width);
      }
    };
    updateWidth(); // Initial measurement
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Function to determine counter color based on remaining characters
  const getCounterColor = (remaining: number) => {
    if (remaining === 0) return "text-red-500";
    if (remaining <= MAX_CHARS * 0.1) return "text-red-500"; // Last 10% (red)
    if (remaining <= MAX_CHARS * 0.5) return "text-orange-500"; // 50% to 10% (orange)
    return "text-green-500"; // More than 50% left (green)
  };
  return <FormField control={control} name="instructions" render={({
    field
  }) => {
    const currentLength = field.value?.length || 0;
    const remaining = MAX_CHARS - currentLength;
    const showCounter = currentLength >= SHOW_COUNTER_THRESHOLD;
    return <FormItem ref={containerRef}>
            <FormLabel className="flex items-center gap-1.5 font-medium text-gray-700 text-sm">
              <MessageSquareText className="h-3.5 w-3.5 text-gallery-purple" />
              Instructions
            </FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Describe what you want your visual to look like..." 
                disabled={disabled}
                className={`bg-white border-gray-200 shadow-sm focus:border-gallery-purple focus:ring-gallery-purple/20 ring-offset-0 focus-visible:ring-2 focus-visible:ring-gallery-purple/20 focus-visible:ring-offset-0 transition-all resize-none text-sm animate-textarea text-black ${
                  disabled ? 'opacity-50 cursor-not-allowed bg-gray-100' : ''
                }`} 
                style={{
                  transition: "border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out, height 0.3s ease-in-out",
                  height: containerWidth ? `${containerWidth * 0.75}px` : '180px',
                  minHeight: containerWidth ? `${containerWidth * 0.75}px` : '180px'
                }} 
                maxLength={MAX_CHARS} 
                {...field} 
                onChange={e => {
                  field.onChange(e);
                  setCharactersRemaining(MAX_CHARS - e.target.value.length);
                }} 
              />
            </FormControl>
            <div className="flex justify-between items-center mt-1">
              <FormDescription className="text-gray-500 text-xs">Describe the visual you want—Kleo will bring it to life.</FormDescription>
              
              {showCounter && <span className={`text-xs whitespace-nowrap font-medium ${getCounterColor(remaining)}`}>
                  {remaining === 0 ? "0" : remaining.toString()}
                </span>}
            </div>
            <FormMessage className="text-xs" />
          </FormItem>;
  }} />;
};