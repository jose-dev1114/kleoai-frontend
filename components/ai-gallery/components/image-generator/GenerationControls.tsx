import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { FaWandMagicSparkles } from "react-icons/fa6";
import { Control, UseFormGetValues } from "react-hook-form";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useModalStore, useUserStore } from "../../../../store";

const generateFormSchema = z.object({
  inspirationImage: z.any().optional(),
  contextUrl: z.string().optional(),
  instructions: z.string().optional(),
  numberOfImages: z.string().min(1, "Please select the number of images to generate"),
  quality: z.string().default("ultra")
}).refine(data => data.inspirationImage || data.contextUrl || data.instructions, {
  message: "Please provide at least one of the following: Context URL, Inspiration Image, or Instructions",
  path: ["root"]
});

type GenerateFormValues = z.infer<typeof generateFormSchema>;

interface GenerationControlsProps {
  control: Control<GenerateFormValues>;
  getValues: UseFormGetValues<GenerateFormValues>;
  isSubmitting: boolean;
  hasValidInput: boolean;
}

export const GenerationControls: React.FC<GenerationControlsProps> = ({ 
  control, 
  getValues, 
  isSubmitting,
  hasValidInput
}) => {
    const user = useUserStore(
      (prev) => prev.globalUser
    );
   const noSubscription = user?.subscription === null;
    const { showUpgradeModal, setShowModal } = useModalStore();
  // Calculate tokens based on number of images and quality
  const calculateTokens = () => {
    const { numberOfImages, quality } = getValues();
    const tokensPerImage = quality === "ultra" ? 10 : 8; // Ultra: 10 credits, High: 8 credits
    return parseInt(numberOfImages) * tokensPerImage;
  };
  
  return (
    <div className="flex items-center flex-wrap md:flex-nowrap gap-3">
      {/* Number of Images */}
      <div className="w-full md:w-32">
        <FormField
          control={control}
          name="numberOfImages"
          render={({ field }) => (
            <FormItem className="space-y-0">
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={isSubmitting}
              >
                <FormControl>
                  <SelectTrigger className={`bg-white border-gray-200 shadow-sm h-8 text-xs focus:ring-0 focus:ring-offset-0 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none focus-visible:outline-none ${
                    isSubmitting 
                      ? 'opacity-50 cursor-not-allowed' 
                      : 'hover:border-gray-300 cursor-pointer transition-all'
                  }`}>
                    <SelectValue placeholder="2 Images" className="text-xs" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="bg-white">
                  <SelectItem value="1" className="text-xs hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none">1 Image</SelectItem>
                  <SelectItem value="2" className="text-xs hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none">2 Images</SelectItem>
                  <SelectItem value="3" className="text-xs hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none">3 Images</SelectItem>
                  <SelectItem value="4" className="text-xs hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none">4 Images</SelectItem>
                 
                </SelectContent>
              </Select>
              <FormMessage className="text-xs" />
            </FormItem>
          )}
        />
      </div>
      
      {/* Quality Preset */}
      <div className="w-full md:w-32">
        <FormField
          control={control}
          name="quality"
          render={({ field }) => (
            <FormItem className="space-y-0">
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={isSubmitting}
              >
                <FormControl>
                  <SelectTrigger className={`bg-white border-gray-200 shadow-sm h-8 text-xs focus:ring-0 focus:ring-offset-0 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none focus-visible:outline-none ${
                    isSubmitting 
                      ? 'opacity-50 cursor-not-allowed' 
                      : 'hover:border-gray-300 cursor-pointer transition-all'
                  }`}>
                    <SelectValue placeholder="Quality" className="text-xs" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="bg-white">
                  <SelectItem value="high" className="text-xs hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none">High Quality</SelectItem>
                  <SelectItem value="ultra" className="text-xs hover:!bg-gray-100 focus:!bg-gray-100 focus:text-inherit focus:outline-none">Ultra Quality</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage className="text-xs" />
            </FormItem>
          )}
        />
      </div>
      
      {/* Generate Button - pushed to the right */}
      <div className="w-full md:w-auto md:ml-auto">
        <Button 
          type="submit" 
          className="w-[260px] rounded-md px-4 py-2 flex justify-center items-center gap-2 bg-gradient-to-r from-[#f723f7] to-[#9333ea] hover:shadow-lg hover:shadow-purple-300/30 transition-all duration-300 active:scale-[0.98] h-10 text-sm border-0 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting || !hasValidInput}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 text-white animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <FaWandMagicSparkles className="h-4 w-4 text-white" />
              <span>Create Image Style</span>
              <Badge variant="outline" className="ml-1 bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-md border-0">
                {calculateTokens()} credits
              </Badge>
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
