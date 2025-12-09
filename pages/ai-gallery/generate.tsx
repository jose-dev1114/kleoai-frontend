import React, { ReactNode, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Form } from "@/components/ui/form";
import { Header } from "@/components/ai-gallery/components/image-generator/Header";
import { IntroSection } from "@/components/ai-gallery/components/image-generator/IntroSection";
import { UrlInputField } from "@/components/ai-gallery/components/image-generator/UrlInputField";
import { ImageUploadField } from "@/components/ai-gallery/components/image-generator/ImageUploadField";
import { InstructionsField } from "@/components/ai-gallery/components/image-generator/InstructionsField";
import { GenerationControls } from "@/components/ai-gallery/components/image-generator/GenerationControls";
import { generateFormSchema, GenerateFormValues } from "@/components/ai-gallery/components/image-generator/GenerateFormSchema";
import { galleryItems } from "@/components/ai-gallery/data/galleryData";
import { ActionLoadingProvider } from "@/components/ai-gallery/hooks/useActionLoadingContext";
import Layout from "@/components/layout/layout";
import { generateStyleSchema, fetchStyles } from "@/utils/api.service";
import { useUserStore, useModalStore, useStylesStore } from "../../store";
import { getRandomStyleEmoji } from "@/components/ai-gallery/utils/galleryUtils";

const GenerateImages = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUrlInvalid, setIsUrlInvalid] = useState(false);
  const router = useRouter();
  const { globalUser: user } = useUserStore();
  const { setShowModal } = useModalStore();
  const { 
      styles: globalStyles, 
      selectedStyle, 
      selectedQuality,
      selectedDesignStyle,
      setSelectedStyle, 
      setSelectedQuality,
      setSelectedDesignStyle,
      setStyles, 
      setLoading 
    } = useStylesStore();
  
  // Load styles function
  const loadStyles = async () => {
    try {
      setLoading(true);
      const stylesData = await fetchStyles();
      setStyles(stylesData);
    } catch (error) {
      console.error('Failed to fetch styles:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Get user's plan
  const primaryOrg = user?.primaryOrganization;
   const noSubscription = user?.subscription === null;
  const websiteUrl = user?.organizations?.find((org) => org.id === primaryOrg)?.websiteUrl;
  
  const form = useForm<GenerateFormValues>({
    resolver: zodResolver(generateFormSchema),
    defaultValues: {
      inspirationImage: undefined,
      contextUrl: websiteUrl || "",
      instructions: "",
      numberOfImages: "2",
      quality: "ultra"
    },
    mode: "onChange", // Validate on change
  });

  // Watch form values to enable real-time validation
  const watchedValues = form.watch();
  
  const hasAtLeastOneInput = () => {
    const { inspirationImage, contextUrl, instructions } = watchedValues;
    return Boolean(
      inspirationImage || 
      (contextUrl && contextUrl.trim().length > 0) || 
      (instructions && instructions.trim().length > 0)
    );
  };

  // Improved URL validation function
  const isValidUrl = (value: string): boolean => {
    if (!value) return true; // Empty is valid (optional field)
    
    try {
      // Add protocol if missing
      const urlToCheck = value.includes('://') ? value : `https://${value}`;
      new URL(urlToCheck);
      
      // Additional validation: check if it has a valid domain with at least one dot
      // This helps filter out nonsense values like "asdads"
      return urlToCheck.includes('.') && 
        /^(https?:\/\/)?([\w-]+(\.[\w-]+)+)([\w.,@?^=%&:/~+#-]*[\w@?^=%&/~+#-])?$/.test(urlToCheck);
    } catch (e) {
      return false;
    }
  };

  const onSubmit = async (values: GenerateFormValues) => {
    // Check if user has FREE plan and show upgrade modal
    if (noSubscription) {
      setShowModal("showUpgradeModal", true);
      return;
    }
    
    // First check if at least one input is provided
    if (!hasAtLeastOneInput()) {
      toast.error("Please provide at least one of the following: Context URL, Inspiration Image, or Instructions.");
      return;
    }
    
    // Explicitly validate URL if provided
    if (values.contextUrl) {
      const isValid = isValidUrl(values.contextUrl);
      
      if (!isValid) {
        // Update invalid URL state to trigger red highlighting
        setIsUrlInvalid(true);
        // Use updated, more concise error message
        toast.error("Invalid URL — please enter a valid link");
        return; // Stop submission if URL is invalid
      }
    }

    // Check if user has organization
    if (!user?.primaryOrganization) {
      toast.error("Organization not found. Please ensure you're logged in.");
      return;
    }
    
    try {
      setIsSubmitting(true);
      console.log("Form values:", values);
      
      // Generate a random emoji for this style schema
      const randomEmoji = getRandomStyleEmoji();
      
      // Call the generateStyleSchema API
      const response = await generateStyleSchema({
        name: "",
        prompt: values.instructions || "",
        inspirationImage: values.inspirationImage,
        contextUrl: values.contextUrl,
        quality: values.quality,
        numImages: parseInt(values.numberOfImages),
        organizationId: user.primaryOrganization,
        emoji: randomEmoji,
      });
      if (response.showModal){
        setShowModal("showNoCreditsLeft", true); 
        setIsSubmitting(false);
        return ;
      }
      console.log("API Response:", response);
      toast.success("Style schema generated successfully!");
      
      // Create a new gallery item
      const newItemId = galleryItems.length > 0 
        ? String(Math.max(...galleryItems.map(item => parseInt(item.id))) + 1)
        : "1";
      
      // Add the new item to galleryItems
      galleryItems.push({
        id: newItemId,
        name: "",
        emoji: randomEmoji
      });
      
      // Reload styles to sync with backend
      await loadStyles();
      
      // Save form data and API response to sessionStorage for access on the gallery detail page
      sessionStorage.setItem('newGalleryItem', JSON.stringify({
        contextUrl: values.contextUrl || "",
        instructions: values.instructions || "",
        numberOfImages: values.numberOfImages,
        quality: values.quality,
        apiResponse: response
      }));
      const idStyle = response.data.images[0].styleSchemaId
      // Re-enable the button immediately after successful API call
      setIsSubmitting(false);
       
      // Navigate to the new gallery detail page
      router.push(`/ai-gallery/${idStyle}`);
    } catch (error) {
      console.error("Error generating style schema:", error);
      toast.error("Failed to generate style schema. Please try again.");
      setIsSubmitting(false);
    }
  };

  // Handler to clear the invalid state when field is focused
  const handleUrlFieldFocus = () => {
    if (isUrlInvalid) {
      setIsUrlInvalid(false);
    }
  };

  return (
    <ActionLoadingProvider> 
    <div className="relative z-0 inset-0 bg-gradient-to-br from-[#f1f2f5] to-[#e8eaf0] overflow-y-auto h-[calc(100vh-0px)] font-[Manrope,sans-serif] text-base leading-[24px]" id="generate-container">
      <Header />

      {/* Content section with exactly 930px width */}
      <div className="mx-auto w-[930px]">
        <div className="rounded-xl bg-white/80 backdrop-blur-sm shadow-md p-4 mt-3 mb-6 border border-gray-100">
          <IntroSection />
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 pb-2">
              {/* Context URL - full width above the two columns */}
              <div className="bg-gray-50/70 rounded-lg p-3 border border-gray-100 shadow-sm">
                <UrlInputField 
                  control={form.control} 
                  isInvalid={isUrlInvalid}
                  onFocus={handleUrlFieldFocus}
                  disabled={isSubmitting}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Left column */}
                <div className="bg-gray-50/70 rounded-lg p-3 border border-gray-100 shadow-sm">
                  {/* Inspiration Image */}
                  <ImageUploadField control={form.control} disabled={isSubmitting} />
                </div>

                {/* Right column */}
                <div className="bg-gray-50/70 rounded-lg p-3 border border-gray-100 shadow-sm">
                  {/* Text Instructions */}
                  <InstructionsField control={form.control} disabled={isSubmitting} />
                </div>
              </div>

              {/* Bottom controls - all on one line */}
              <div className="bg-gray-50/70 rounded-lg p-3 border border-gray-100 shadow-sm">
                <GenerationControls 
                  control={form.control} 
                  getValues={form.getValues}
                  isSubmitting={isSubmitting}
                  hasValidInput={hasAtLeastOneInput()}
                />
              </div>
              
              {form.formState.errors.root && (
                <p className="text-sm font-medium text-destructive">{form.formState.errors.root.message}</p>
              )}
            </form>
          </Form>
        </div>
      </div>
    </div>
    </ActionLoadingProvider>
  );
};

GenerateImages.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default GenerateImages;
