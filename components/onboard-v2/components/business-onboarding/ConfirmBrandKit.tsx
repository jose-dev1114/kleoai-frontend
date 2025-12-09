import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Controller, useForm } from "react-hook-form";
import InputField from "@/components/input-field/input-field";
import TextArea from "@/components/textarea/textarea";
import MultiChipInput from "@/components/MultiChipInput/MultiChipInput";
import { Upload, X } from "lucide-react";
import ChevronRightIcon from "@/icons/chevron-right.svg";
import { SearchableSelect } from "@/components/ui/searchable-select";

// Popular Google Fonts list
const GOOGLE_FONTS = [
  "Inter",
  "Roboto",
  "Open Sans",
  "Lato",
  "Montserrat",
  "Poppins",
  "Raleway",
  "Nunito",
  "Playfair Display",
  "Merriweather",
  "PT Sans",
  "Ubuntu",
  "Oswald",
  "Source Sans Pro",
  "Noto Sans",
  "Rubik",
  "Work Sans",
  "Quicksand",
  "Mulish",
  "Karla",
  "DM Sans",
  "Manrope",
  "Space Grotesk",
  "Plus Jakarta Sans",
  "SuisseIntl",
  "ui-monospace",
];

interface BrandVoice {
  purpose?: string;
  audience?: string;
  tone?: string | string[];
  emotion?: string | string[];
  character?: string | string[];
  syntax?: string | string[];
  language?: string | string[];
}

interface BrandKitData {
  brand_name: string;
  tagline: string;
  brand_summary: string;
  key_services: string[];
  tone_indicators: string[];
  color_palette: {
    primary: string;
    secondary?: string;
    accent?: string;
    background?: string;
    text?: string;
  };
  typography: {
    headingFont?: string;
    bodyFont?: string;
  };
  favicon?: string;
  top_images: string[];
  brand_voice: string | BrandVoice;
  service_location: string;
  offering_type: string;
}

interface ConfirmBrandKitProps {
  analysisData: BrandKitData;
  onConfirm: (editedData: BrandKitData) => void;
  onBack: () => void;
}

export const ConfirmBrandKit: React.FC<ConfirmBrandKitProps> = ({
  analysisData,
  onConfirm,
  onBack,
}) => {
  const [favicon, setFavicon] = useState<string | undefined>(analysisData.favicon);
  const [brandImages, setBrandImages] = useState<string[]>(analysisData.top_images || []);
  const [brandVoice, setBrandVoice] = useState<string | BrandVoice>(analysisData.brand_voice);
  const [colorPalette, setColorPalette] = useState(analysisData.color_palette);

  // Debug: Log typography data
  useEffect(() => {
    console.log("ConfirmBrandKit - analysisData.typography:", analysisData.typography);
  }, [analysisData]);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BrandKitData>({
    mode: "onChange",
    defaultValues: {
      ...analysisData,
      typography: {
        headingFont: analysisData.typography?.headingFont || "",
        bodyFont: analysisData.typography?.bodyFont || "",
      },
    },
  });

  // Watch typography values for preview
  const headingFont = watch("typography.headingFont");
  const bodyFont = watch("typography.bodyFont");

  // Load Google Fonts dynamically for preview
  useEffect(() => {
    const fontsToLoad = [headingFont, bodyFont].filter(Boolean);
    if (fontsToLoad.length === 0) return;

    // Check if font link already exists
    const existingLink = document.getElementById('google-fonts-preview');
    const fontFamilies = fontsToLoad.map(font => font?.replace(/ /g, '+')).join('&family=');
    const fontUrl = `https://fonts.googleapis.com/css2?family=${fontFamilies}:wght@400;500;600;700&display=swap`;

    if (existingLink) {
      (existingLink as HTMLLinkElement).href = fontUrl;
    } else {
      const link = document.createElement('link');
      link.id = 'google-fonts-preview';
      link.rel = 'stylesheet';
      link.href = fontUrl;
      document.head.appendChild(link);
    }
  }, [headingFont, bodyFont]);

  const onSubmit = (data: BrandKitData) => {
    // Include the edited favicon, images, brand voice, and color palette
    onConfirm({
      ...data,
      favicon,
      top_images: brandImages,
      brand_voice: brandVoice,
      color_palette: colorPalette,
    });
  };

  const handleFaviconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFavicon(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setBrandImages([...brandImages, event.target?.result as string]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageReplace = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newImages = [...brandImages];
        newImages[index] = event.target?.result as string;
        setBrandImages(newImages);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index: number) => {
    setBrandImages(brandImages.filter((_, i) => i !== index));
  };

  const handleColorChange = (colorName: string, newColor: string) => {
    setColorPalette({
      ...colorPalette,
      [colorName]: newColor,
    });
    // Also update the form value
    setValue('color_palette', {
      ...colorPalette,
      [colorName]: newColor,
    });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-start p-6">
      <div className="w-full max-w-[800px] mx-auto">
        {/* Logo */}
        <div className="flex justify-center mb-8 mt-8">
          <img
            src="/imgs/black-logo.png"
            alt="Kleo Logo"
            className="h-[40px] w-auto"
          />
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-[32px] font-bold text-gray-900 mb-3">
            Confirm Your <span className="bg-gradient-to-r from-[#F723F7] to-[#BD41DF] bg-clip-text text-transparent">Brand Kit</span>
          </h1>
          <p className="text-[17px] text-gray-600">
            Review and edit the information we extracted from your website
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Brand Images Section */}
          <div className="bg-gray-50 rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Brand Assets
            </h3>

            {/* Favicon */}
            <div className="mb-6">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Favicon
              </label>
              <div className="flex items-center gap-4">
                <div className="relative group">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border-2 border-gray-200 flex items-center justify-center">
                    {favicon ? (
                      <>
                        <img
                          src={favicon}
                          alt="Favicon"
                          className="w-full h-full object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => setFavicon(undefined)}
                          className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                        >
                          <X className="w-6 h-6 text-white" />
                        </button>
                      </>
                    ) : (
                      <label className="cursor-pointer w-full h-full flex items-center justify-center hover:bg-gray-50 transition-colors">
                        <Upload className="w-6 h-6 text-gray-400" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFaviconUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>
                <p className="text-[13px] text-gray-500">
                  Upload your brand's favicon (recommended: 32x32 or 64x64)
                </p>
              </div>
            </div>

            {/* Brand Images */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Brand Images (up to 5)
              </label>
              <div className="grid grid-cols-5 gap-3">
                {brandImages.slice(0, 5).map((image, index) => (
                  <div
                    key={index}
                    className="relative aspect-square rounded-xl overflow-hidden bg-gray-200 border border-gray-300 group"
                  >
                    <label className="cursor-pointer w-full h-full block">
                      <img
                        src={image}
                        alt={`Brand image ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "/imgs/image-placeholder.png";
                        }}
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="text-center">
                          <Upload className="w-6 h-6 text-white mx-auto mb-1" />
                          <span className="text-[11px] text-white font-medium">Replace</span>
                        </div>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageReplace(e, index)}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {/* Upload new image button */}
                {brandImages.length < 5 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-[#F723F7] bg-white hover:bg-gray-50 transition-colors cursor-pointer flex items-center justify-center group">
                    <div className="text-center">
                      <Upload className="w-6 h-6 text-gray-400 group-hover:text-[#F723F7] mx-auto mb-1" />
                      <span className="text-[11px] text-gray-500 group-hover:text-[#F723F7]">Upload</span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Brand Name */}
          <div className="space-y-2">
            <label className="text-base font-medium text-gray-900">
              Brand Name
            </label>
            <Controller
              name="brand_name"
              control={control}
              rules={{ required: "Brand name is required" }}
              render={({ field }) => (
                <InputField
                  {...field}
                  type="text"
                  placeholder="Enter brand name"
                  className={cn(
                    "w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all",
                    errors.brand_name && "border-red-500"
                  )}
                />
              )}
            />
            {errors.brand_name && (
              <span className="text-sm text-red-500">
                {errors.brand_name.message}
              </span>
            )}
          </div>

          {/* Tagline */}
          <div className="space-y-2">
            <label className="text-base font-medium text-gray-900">
              Tagline
            </label>
            <Controller
              name="tagline"
              control={control}
              render={({ field }) => (
                <InputField
                  {...field}
                  type="text"
                  placeholder="Enter tagline"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all"
                />
              )}
            />
          </div>

          {/* Brand Summary */}
          <div className="space-y-2">
            <label className="text-base font-medium text-gray-900">
              Brand Summary
            </label>
            <Controller
              name="brand_summary"
              control={control}
              rules={{ required: "Brand summary is required" }}
              render={({ field }) => (
                <TextArea
                  {...field}
                  placeholder="Describe your brand"
                  maxLength={400}
                  className={cn(
                    "w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all min-h-[100px]",
                    errors.brand_summary && "border-red-500"
                  )}
                />
              )}
            />
            {errors.brand_summary && (
              <span className="text-sm text-red-500">
                {errors.brand_summary.message}
              </span>
            )}
          </div>

          {/* Key Services */}
          <div className="space-y-2">
            <label className="text-base font-medium text-gray-900">
              Key Services
            </label>
            <Controller
              name="key_services"
              control={control}
              rules={{ required: "At least one service is required" }}
              render={({ field: { onChange, value, onBlur } }) => (
                <MultiChipInput
                  name="key_services"
                  placeholder={
                    value?.length >= 5 ? "" : "Add a service (max 5)"
                  }
                  styles={{
                    container: {
                      border:
                        value?.length === 0
                          ? "1px solid #ef4444"
                          : "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "8px 12px",
                    },
                    input: {
                      cursor: value?.length >= 5 ? "not-allowed" : "text",
                    },
                  }}
                  suggestions={[]}
                  value={value as string[]}
                  onChange={onChange}
                  onBlur={onBlur}
                  maxChips={5}
                  chipLabelExtractor={(chip) => chip}
                />
              )}
            />
            {errors.key_services && (
              <span className="text-sm text-red-500">
                {errors.key_services.message}
              </span>
            )}
          </div>

          {/* Tone Indicators */}
          <div className="space-y-2">
            <label className="text-base font-medium text-gray-900">
              Tone Indicators
            </label>
            <Controller
              name="tone_indicators"
              control={control}
              rules={{ required: "At least one tone indicator is required" }}
              render={({ field: { onChange, value, onBlur } }) => (
                <MultiChipInput
                  name="tone_indicators"
                  placeholder={
                    value?.length >= 5
                      ? ""
                      : "Add a tone (e.g., Professional, Friendly)"
                  }
                  styles={{
                    container: {
                      border:
                        value?.length === 0
                          ? "1px solid #ef4444"
                          : "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "8px 12px",
                    },
                    input: {
                      cursor: value?.length >= 5 ? "not-allowed" : "text",
                    },
                  }}
                  suggestions={[]}
                  value={value as string[]}
                  onChange={onChange}
                  onBlur={onBlur}
                  maxChips={5}
                  chipLabelExtractor={(chip) => chip}
                />
              )}
            />
            {errors.tone_indicators && (
              <span className="text-sm text-red-500">
                {errors.tone_indicators.message}
              </span>
            )}
          </div>

          {/* Typography */}
          <div className="space-y-3">
            <label className="text-base font-medium text-gray-900">
              Typography
            </label>
            <div className="grid grid-cols-2 gap-4">
              {/* Heading Font Card */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:border-[#F723F7]/30 transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">
                      Heading Font
                    </label>
                    <span className="text-xs text-gray-400 uppercase tracking-wide">Aa</span>
                  </div>

                  {/* Font Preview */}
                  <div
                    className="bg-white rounded-lg p-4 min-h-[80px] flex items-center justify-center border border-gray-100"
                    style={{ fontFamily: headingFont || 'Inter' }}
                  >
                    <span className="text-2xl font-bold text-gray-900">
                      {headingFont || "Select a font"}
                    </span>
                  </div>

                  {/* Font Selector */}
                  <Controller
                    name="typography.headingFont"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        value={field.value || ""}
                        onValueChange={field.onChange}
                        options={GOOGLE_FONTS}
                        placeholder="Select heading font"
                        renderOption={(font) => (
                          <span style={{ fontFamily: font }}>{font}</span>
                        )}
                      />
                    )}
                  />
                </div>
              </div>

              {/* Body Font Card */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:border-[#F723F7]/30 transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">
                      Body Font
                    </label>
                    <span className="text-xs text-gray-400 uppercase tracking-wide">Aa</span>
                  </div>

                  {/* Font Preview */}
                  <div
                    className="bg-white rounded-lg p-4 min-h-[80px] flex items-center justify-center border border-gray-100"
                    style={{ fontFamily: bodyFont || 'Inter' }}
                  >
                    <span className="text-base text-gray-700">
                      {bodyFont ? `The quick brown fox jumps over the lazy dog` : "Select a font"}
                    </span>
                  </div>

                  {/* Font Selector */}
                  <Controller
                    name="typography.bodyFont"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        value={field.value || ""}
                        onValueChange={field.onChange}
                        options={GOOGLE_FONTS}
                        placeholder="Select body font"
                        renderOption={(font) => (
                          <span style={{ fontFamily: font }}>{font}</span>
                        )}
                      />
                    )}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Color Palette */}
          <div className="space-y-3">
            <label className="text-base font-medium text-gray-900">
              Color Palette
            </label>
            <div className="flex gap-4 flex-wrap">
              {colorPalette && Object.entries(colorPalette)
                .filter(([_, color]) => color) // Filter out undefined/null colors
                .map(([name, color]) => (
                  <div
                    key={name}
                    className="flex flex-col items-center gap-2"
                  >
                    <div className="relative group">
                      <div
                        className="w-20 h-20 rounded-xl border-2 border-gray-200 shadow-sm cursor-pointer transition-all hover:border-[#F723F7] hover:shadow-md"
                        style={{ backgroundColor: color }}
                      >
                        <input
                          type="color"
                          value={color}
                          onChange={(e) => handleColorChange(name, e.target.value)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          title={`Edit ${name} color`}
                        />
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <span className="text-white text-[10px] font-semibold bg-black/50 px-2 py-1 rounded">
                          Edit
                        </span>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => handleColorChange(name, e.target.value)}
                      className="w-24 text-[12px] text-gray-900 font-mono text-center px-2 py-1 rounded border border-gray-200 focus:border-[#F723F7] focus:ring-1 focus:ring-[#F723F7]/20 outline-none transition-all"
                      placeholder="#000000"
                    />
                    <span className="text-[11px] text-gray-500 capitalize font-medium">
                      {name}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          {/* Action Buttons - Consistent styling */}
          <div className="flex items-center justify-between pt-8 mt-2 border-t border-gray-200">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-3 text-gray-700 hover:text-gray-900 hover:bg-gray-100 font-medium rounded-xl transition-all duration-200"
            >
              Back
            </button>

            <button
              type="submit"
              className="px-6 py-3 bg-[#F723F7] hover:bg-[#fd4afd] text-white font-semibold rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm & Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

