 // ... (rest of the code remains the same)

// Types
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export enum PowerPaintTask {
  textGuided = "text-guided",
  outpainting = "outpainting"
}

export interface Settings {
  ldmSteps: number;
  ldmSampler: string;
  zitsWireframe: boolean;
  cv2Flag: string;
  cv2Radius: number;
  prompt: string;
  negativePrompt: string;
  showCropper: boolean;
  showExtender: boolean;
  sdMaskBlur: number;
  sdStrength: number;
  sdSteps: number;
  sdGuidanceScale: number;
  sdSampler: string;
  seedFixed?: boolean;
  seed: number;
  sdMatchHistograms: boolean;
  enableLCMLora: boolean;
  p2pImageGuidanceScale: number;
  enableControlnet: boolean;
  controlnetConditioningScale: number;
  controlnetMethod?: string;
  enableBrushNet: boolean;
  brushnetMethod?: string;
  brushnetConditioningScale: number;
  enablePowerPaintV2: boolean;
  powerpaintTask: PowerPaintTask;
}

export const API_ENDPOINT = "https://api-iopaint.mykleo.ai/api/v1";

const throwErrors = async (res: Response): Promise<never> => {
  const errMsg = await res.json();
  throw new Error(
    `${errMsg.errors}\nPlease take a screenshot of the detailed error message in your terminal`
  );
};

// Helper function to fetch an image from URL and convert to base64
export const fetchAndConvertToBase64 = async (url: string): Promise<string> => {
  const response = await fetch(url, {
    headers: {
      "ngrok-skip-browser-warning": "true"
    }
  });
  const blob = await response.blob();
  return convertToBase64(blob);
};

// Helper function for base64 conversion if not imported from utils
export function convertToBase64(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}

// Helper function to compress image if it's too large
export function compressImageIfNeeded(dataUrl: string, maxSizeKB: number = 512): Promise<string> {
  return new Promise((resolve) => {
    const sizeKB = (dataUrl.length * 3) / 4 / 1024; // Rough base64 size calculation
    
    if (sizeKB <= maxSizeKB) {
      console.log(`Image size (${Math.round(sizeKB)}KB) is within limit (${maxSizeKB}KB)`);
      resolve(dataUrl);
      return;
    }
    
    console.log(`Image size (${Math.round(sizeKB)}KB) exceeds limit (${maxSizeKB}KB), compressing...`);
    
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      // Calculate new dimensions (maintain aspect ratio)
      const maxDimension = 1024;
      let { width, height } = img;
      
      if (width > height && width > maxDimension) {
        height = (height * maxDimension) / width;
        width = maxDimension;
      } else if (height > maxDimension) {
        width = (width * maxDimension) / height;
        height = maxDimension;
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      
      // Try different quality levels until size is acceptable
      let quality = 0.7;
      let compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
      
      while ((compressedDataUrl.length * 3) / 4 / 1024 > maxSizeKB && quality > 0.1) {
        quality -= 0.1;
        compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
      }
      
      const finalSizeKB = (compressedDataUrl.length * 3) / 4 / 1024;
      console.log(`Compressed to ${Math.round(finalSizeKB)}KB at ${Math.round(quality * 100)}% quality`);
      resolve(compressedDataUrl);
    };
    img.src = dataUrl;
  });
}

export async function inpaint(
  imageFile: File | Blob | string,
  mask: File | Blob | string,
  settings: Partial<Settings> = {},
  croperRect: Partial<Rect> = {},
  extenderState: Partial<Rect> = {},
  paintByExampleImage: File | null = null
) {
  // Convert image to base64 if it's a File/Blob
  let imageBase64: string;
  if (typeof imageFile === 'string') {
    // If it's already a data URL
    imageBase64 = imageFile.startsWith('data:') ? imageFile : await fetchAndConvertToBase64(imageFile);
  } else {
    // If it's a File or Blob
    imageBase64 = await convertToBase64(imageFile);
  }
  
  // Compress image if it's too large
  imageBase64 = await compressImageIfNeeded(imageBase64);

  // Convert mask to base64 if it's a File/Blob
  let maskBase64: string;
  if (typeof mask === 'string') {
    // If it's already a data URL
    maskBase64 = mask.startsWith('data:') ? mask : await fetchAndConvertToBase64(mask);
    console.log('Mask received as string:', {
      isDataUrl: mask.startsWith('data:'),
      length: mask.length,
      prefix: mask.substring(0, 30) + '...'
    });
  } else {
    // If it's a File or Blob
    maskBase64 = await convertToBase64(mask);
    console.log('Mask converted from Blob/File to base64');
  }
  
  // Compress mask if it's too large
  maskBase64 = await compressImageIfNeeded(maskBase64);
  
  console.log('Final mask data format check:', {
    hasData: maskBase64 && maskBase64.length > 22,
    length: maskBase64?.length || 0,
    prefix: maskBase64?.substring(0, 30) + '...'
  });

  let exampleImageBase64 = paintByExampleImage
    ? await convertToBase64(paintByExampleImage)
    : null;

  // Compress example image if it's too large
  if (exampleImageBase64) {
    exampleImageBase64 = await compressImageIfNeeded(exampleImageBase64);
  }

  // Default settings
  const defaultSettings: Partial<Settings> = {
    ldmSteps: 30,
    ldmSampler: "ddim",
    zitsWireframe: true,
    cv2Flag: "INPAINT_NS",
    cv2Radius: 5,
    prompt: "",
    negativePrompt: "",
    showCropper: false,
    showExtender: false,
    sdMaskBlur: 10,
    sdStrength: 1,
    sdSteps: 50,
    sdGuidanceScale: 7.5,
    sdSampler: "DPM++ 2M",
    seed: -1,
    sdMatchHistograms: false,
    enableLCMLora: false,
    p2pImageGuidanceScale: 1.5,
    enableControlnet: false,
    controlnetConditioningScale: 0.4,
    enableBrushNet: false,
    brushnetConditioningScale: 1.0,
    enablePowerPaintV2: false,
    powerpaintTask: PowerPaintTask.textGuided
  };

  const mergedSettings = { ...defaultSettings, ...settings };
  
  const res = await fetch(`${API_ENDPOINT}/inpaint`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true"
    },
    body: JSON.stringify({
      image: imageBase64,
      mask: maskBase64,
      ldm_steps: mergedSettings.ldmSteps,
      ldm_sampler: mergedSettings.ldmSampler,
      zits_wireframe: mergedSettings.zitsWireframe,
      cv2_flag: mergedSettings.cv2Flag,
      cv2_radius: mergedSettings.cv2Radius,
      hd_strategy: "Crop",
      hd_strategy_crop_triger_size: 640,
      hd_strategy_crop_margin: 128,
      hd_trategy_resize_imit: 2048,
      prompt: mergedSettings.prompt,
      negative_prompt: mergedSettings.negativePrompt,
      use_croper: mergedSettings.showCropper,
      croper_x: Math.floor(croperRect.x || 0),
      croper_y: Math.floor(croperRect.y || 0),
      croper_height: Math.floor(croperRect.height || 512),
      croper_width: Math.floor(croperRect.width || 512),
      use_extender: mergedSettings.showExtender,
      extender_x: Math.floor(extenderState.x || 0),
      extender_y: Math.floor(extenderState.y || 0),
      extender_height: Math.floor(extenderState.height || 0),
      extender_width: Math.floor(extenderState.width || 0),
      sd_mask_blur: Math.floor(mergedSettings.sdMaskBlur || 0),
      sd_strength: mergedSettings.sdStrength,
      sd_steps: Math.floor(mergedSettings.sdSteps || 0),
      sd_guidance_scale: mergedSettings.sdGuidanceScale,
      sd_sampler: mergedSettings.sdSampler,
      sd_seed: mergedSettings.seedFixed && mergedSettings.seed !== undefined ? mergedSettings.seed : -1,
      sd_match_histograms: mergedSettings.sdMatchHistograms,
      sd_lcm_lora: mergedSettings.enableLCMLora,
      paint_by_example_example_image: exampleImageBase64,
      p2p_image_guidance_scale: mergedSettings.p2pImageGuidanceScale,
      enable_controlnet: mergedSettings.enableControlnet,
      controlnet_conditioning_scale: mergedSettings.controlnetConditioningScale,
      controlnet_method: mergedSettings.controlnetMethod || "",
      enable_brushnet: mergedSettings.enableBrushNet,
      brushnet_method: mergedSettings.brushnetMethod || "random_mask",
      brushnet_conditioning_scale: mergedSettings.brushnetConditioningScale,
      enable_powerpaint_v2: mergedSettings.enablePowerPaintV2,
      powerpaint_task: mergedSettings.showExtender
        ? PowerPaintTask.outpainting
        : mergedSettings.powerpaintTask,
    }),
  });

  if (res.ok) {
    const blob = await res.blob();
    return {
      blob: URL.createObjectURL(blob),
      seed: res.headers.get("X-Seed"),
    };
  }
  throw await throwErrors(res);
}
