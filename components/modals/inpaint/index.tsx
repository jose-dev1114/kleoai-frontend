import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { inpaint, Rect, Settings, PowerPaintTask } from "../../../lib/api";
import { replaceImage, replaceMediaGallery } from "../../../utils/api.service";
import axios from "axios";
import Image from "next/image";
import styles from "./inpaint.module.css";

interface InpaintParams {
  brushnet_conditioning_scale: number;
  brushnet_method: string;
  controlnet_conditioning_scale: number;
  controlnet_method: string;
  croper_height: number;
  croper_width: number;
  croper_x: number;
  croper_y: number;
  cv2_flag: string;
  cv2_radius: number;
  enable_brushnet: boolean;
  enable_controlnet: boolean;
  enable_powerpaint_v2: boolean;
  extender_height: number;
  extender_width: number;
  extender_x: number;
  extender_y: number;
  hd_strategy: string;
  hd_strategy_crop_margin: number;
  hd_strategy_crop_triger_size: number;
  hd_trategy_resize_imit: number;
  ldm_sampler: string;
  ldm_steps: number;
  negative_prompt: string;
  p2p_image_guidance_scale: number;
  powerpaint_task: string;
  prompt: string;
  sd_freeu: boolean;
  sd_freeu_config: { s1: number; s2: number; b1: number; b2: number };
  sd_guidance_scale: number;
  sd_lcm_lora: boolean;
  sd_mask_blur: number;
  sd_match_histograms: boolean;
  sd_sampler: string;
  sd_seed: number;
  sd_steps: number;
  sd_strength: number;
  use_croper: boolean;
  use_extender: boolean;
  zits_wireframe: boolean;
}

interface InpaintModalProps {
  imgSrc: string;
  isModalOpen: boolean;
  onClose?: () => void;
  onSaveImage?: (newImageUrl: string) => void;
  onRefreshImages?: () => void;
  imgId?: string;
  imgPostToReplace?: string;
  isMediaGallery?: boolean;
}

export default function InpaintModal({
  imgSrc,
  isModalOpen,
  onClose,
  onSaveImage,
  onRefreshImages,
  imgId,
  imgPostToReplace,
  isMediaGallery
}: InpaintModalProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [brushLoading, setBrushLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [maskData, setMaskData] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [canvasCtx, setCanvasCtx] = useState<CanvasRenderingContext2D | null>(null);
  const [brushSize, setBrushSize] = useState<number>(50);
  const [isErasing, setIsErasing] = useState<boolean>(true);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(0.5);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [lastPanPoint, setLastPanPoint] = useState<{ x: number; y: number } | null>(null);
  const [isOverImage, setIsOverImage] = useState<boolean>(true);
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [imageHistory, setImageHistory] = useState<string[]>([]);
  const [imageHistoryIndex, setImageHistoryIndex] = useState<number>(0);
  const [pendingInpaintedImage, setPendingInpaintedImage] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [brushTimeout, setBrushTimeout] = useState<NodeJS.Timeout | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string>('');
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);
  
  // Memory management refs
  const timeoutRefs = useRef<Set<NodeJS.Timeout>>(new Set());
  const abortControllers = useRef<Set<AbortController>>(new Set());
  const blobUrls = useRef<Set<string>>(new Set());
  const imageRefs = useRef<Set<HTMLImageElement>>(new Set());
  const fileReaders = useRef<Set<FileReader>>(new Set());
  
  // Constants for memory management
  const MAX_HISTORY_SIZE = 50;
  const MAX_IMAGE_HISTORY_SIZE = 20;
  const [inpaintParams, setInpaintParams] = useState<any>({
    "brushnet_conditioning_scale": 1,
    "brushnet_method": "random_mask",
    "controlnet_conditioning_scale": 0.4,
    "controlnet_method": "",
    "croper_height": 512,
    "croper_width": 512,
    "croper_x": -6,
    "croper_y": -89,
    "cv2_flag": "INPAINT_NS",
    "cv2_radius": 5,
    "enable_brushnet": false,
    "enable_controlnet": false,
    "enable_powerpaint_v2": false,
    "extender_height": 333,
    "extender_width": 500,
    "extender_x": 0,
    "extender_y": 0,
    "hd_strategy": "Crop",
    "hd_strategy_crop_margin": 128,
    "hd_strategy_crop_triger_size": 640,
    "hd_trategy_resize_imit": 2048,
    "ldm_sampler": "ddim",
    "ldm_steps": 30,
    "negative_prompt": "out of frame, lowres, error, cropped, worst quality, low quality, jpeg artifacts, ugly, duplicate, morbid, mutilated, out of frame, mutation, deformed, blurry, dehydrated, bad anatomy, bad proportions, extra limbs, disfigured, gross proportions, malformed limbs, watermark, signature",
    "p2p_image_guidance_scale": 1.5,
    "paint_by_example_example_image": null,
    "powerpaint_task": "text-guided",
    "prompt": "",
    "sd_guidance_scale": 7.5,
    "sd_lcm_lora": false,
    "sd_mask_blur": 12,
    "sd_match_histograms": false,
    "sd_sampler": "DPM++ 2M",
    "sd_seed": -1,
    "sd_steps": 50,
    "sd_strength": 1,
    "use_croper": false,
    "use_extender": false,
    "zits_wireframe": true
  });
  const urlImg = isMediaGallery ?`/i/${imgId}` : `/image/${imgId}`;
  const mediaUrl = process.env.NEXT_PUBLIC_BASE + urlImg;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  
  // Cleanup utilities
  const addTimeout = useCallback((timeout: NodeJS.Timeout) => {
    timeoutRefs.current.add(timeout);
    return timeout;
  }, []);
  
  const clearAllTimeouts = useCallback(() => {
    timeoutRefs.current.forEach(timeout => clearTimeout(timeout));
    timeoutRefs.current.clear();
  }, []);
  
  const addAbortController = useCallback((controller: AbortController) => {
    abortControllers.current.add(controller);
    return controller;
  }, []);
  
  const abortAllRequests = useCallback(() => {
    abortControllers.current.forEach(controller => {
      try {
        controller.abort();
      } catch (e) {
        // Ignore if already aborted
      }
    });
    abortControllers.current.clear();
  }, []);
  
  const addBlobUrl = useCallback((url: string) => {
    blobUrls.current.add(url);
    return url;
  }, []);
  
  const revokeAllBlobUrls = useCallback(() => {
    blobUrls.current.forEach(url => {
      try {
        URL.revokeObjectURL(url);
      } catch (e) {
        // Ignore if already revoked
      }
    });
    blobUrls.current.clear();
  }, []);
  
  const cleanupImageRefs = useCallback(() => {
    imageRefs.current.forEach(img => {
      img.onload = null;
      img.onerror = null;
      img.src = '';
    });
    imageRefs.current.clear();
  }, []);
  
  const cleanupFileReaders = useCallback(() => {
    fileReaders.current.forEach(reader => {
      try {
        reader.abort();
      } catch (e) {
        // Ignore if already finished
      }
      reader.onload = null;
      reader.onerror = null;
      reader.onloadend = null;
    });
    fileReaders.current.clear();
  }, []);
  
  const cleanupAll = useCallback(() => {
    clearAllTimeouts();
    abortAllRequests();
    revokeAllBlobUrls();
    cleanupImageRefs();
    cleanupFileReaders();
    
    // Clear canvas contexts
    setCanvasCtx(null);
    
    // Limit history sizes
    setHistory(prev => prev.slice(-MAX_HISTORY_SIZE));
    setImageHistory(prev => prev.slice(-MAX_IMAGE_HISTORY_SIZE));
  }, [clearAllTimeouts, abortAllRequests, revokeAllBlobUrls, cleanupImageRefs, cleanupFileReaders]);

  // Debug: Log if onRefreshImages callback is provided
  console.log('InpaintModal - onRefreshImages callback provided:', !!onRefreshImages);

  // Sync currentImageUrl with pendingInpaintedImage or mediaUrl
  useEffect(() => {
    if (pendingInpaintedImage) {
      setCurrentImageUrl(pendingInpaintedImage);
    } else if (mediaUrl) {
      setCurrentImageUrl(mediaUrl);
    }
  }, [pendingInpaintedImage, mediaUrl]);

  useEffect(() => {
    if (isModalOpen && mediaUrl) {
      setLoading(false);
      setMaskData(null);
      setResult(null);
      setImageLoaded(false); // Reset image loaded state when modal opens
      // Reset pending state when opening with new image
      setPendingInpaintedImage(null);
      setHasUnsavedChanges(false);
      
      // Reset zoom and pan to ensure image fits properly from the start
      setPanOffset({ x: 0, y: 0 });
      
      // Apply fit zoom immediately when modal opens
      const initialTimeout = addTimeout(setTimeout(() => {
        // Calculate fit zoom inline to avoid dependency issues
        const canvas = document.getElementById("inpaint-canvas") as HTMLCanvasElement;
        if (canvas) {
          const containerWidth = 800; // Modal content width
          const containerHeight = 600; // Modal content height
          
          const scaleX = containerWidth / canvas.width;
          const scaleY = containerHeight / canvas.height;
          
          const fitZoom = Math.min(scaleX, scaleY, 0.5); // Don't zoom in beyond 100%
          
          if (fitZoom > 0) {
            setZoom(fitZoom);
            console.log(`Initial fit zoom applied: ${fitZoom}`);
          } else {
            setZoom(0.5); // Fallback to 1x zoom
          }
        } else {
          setZoom(0.5); // Fallback if canvas not ready
        }
      }, 100)); // Small delay to ensure canvas is ready
      
      // Initialize image history with the original image
      setImageHistory([mediaUrl]);
      setImageHistoryIndex(0);
      console.log('Image history initialized with original image');
    }
  }, [isModalOpen, mediaUrl, addTimeout]);

  useEffect(() => {
    if (!isModalOpen || !currentImageUrl) return;

    const canvas = canvasRef.current || document.getElementById("inpaint-canvas") as HTMLCanvasElement;
    const maskCanvas = maskCanvasRef.current || document.getElementById("inpaint-mask-canvas") as HTMLCanvasElement;
    if (!canvas || !maskCanvas) return;

    const ctx = canvas.getContext("2d");
    const maskCtx = maskCanvas.getContext("2d");
    if (!ctx || !maskCtx) return;

    setCanvasCtx(ctx);

    const img = document.createElement('img');
    img.crossOrigin = "anonymous";
    imageRefs.current.add(img);
    
    img.onload = () => {
      // Give the image a moment to fully load before proceeding
      const timeout = addTimeout(setTimeout(() => {
        // Set canvas dimensions to match image
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        maskCanvas.width = img.naturalWidth;
        maskCanvas.height = img.naturalHeight;
        
        // Draw the image on the canvas
        ctx.drawImage(img, 0, 0);
        
        // Clear mask canvas
        maskCtx.fillStyle = "rgba(0, 0, 0, 0)";
        maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
        
        // Calculate dynamic parameters based on image dimensions
        const imgWidth = img.naturalWidth;
        const imgHeight = img.naturalHeight;
        const maxDimension = Math.max(imgWidth, imgHeight);
        
        // Calculate appropriate mask blur based on image size
        const dynamicMaskBlur = Math.max(5, Math.min(45, Math.floor(maxDimension / 50)));
        
        // Calculate crop margin based on image size
        const dynamicCropMargin = Math.max(64, Math.min(256, Math.floor(maxDimension / 10)));
        
        // Calculate appropriate resize limit based on image dimensions
        const dynamicResizeLimit = Math.max(1024, Math.min(4096, maxDimension * 1.5));
        
        // Calculate crop trigger size based on image dimensions
        const dynamicCropTriggerSize = Math.max(512, Math.min(1024, maxDimension / 2));
        
        // Update all inpaint parameters based on image dimensions
        setInpaintParams((prevParams: any) => ({
          ...prevParams,
          extender_width: imgWidth,
          extender_height: imgHeight,
          croper_width: Math.floor(Math.min(512, imgWidth)),
          croper_height: Math.floor(Math.min(512, imgHeight)),
          croper_x: Math.max(0, Math.floor(imgWidth/2 - 256)),
          croper_y: Math.max(0, Math.floor(imgHeight/2 - 256)),
          hd_strategy_crop_margin: dynamicCropMargin,
          hd_strategy_crop_triger_size: dynamicCropTriggerSize,
          hd_trategy_resize_imit: dynamicResizeLimit,
          sd_mask_blur: dynamicMaskBlur,
          use_croper: false
        }));
        
        console.log(`Image loaded: ${imgWidth}x${imgHeight}, setting dynamic parameters`);
        setImageLoaded(true);
        
        // Initialize mask history with empty state
        const maskTimeout = addTimeout(setTimeout(() => {
          const initialImageData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
          setHistory([initialImageData]);
          setHistoryIndex(0);
          console.log('Mask history initialized with empty state');
        }, 50));
        
        // Calculate zoom to fit image in viewport and center it
        const zoomTimeout = addTimeout(setTimeout(() => {
          const fitZoom = Math.min(800 / canvas.width, 600 / canvas.height, 0.5);
          setZoom(fitZoom);
          setPanOffset({ x: 0, y: 0 });
          console.log(`Auto-fit zoom set to: ${fitZoom}`);
        }, 100));
      }, 100));
    };
    
    img.onerror = () => {
      console.error('Failed to load image:', currentImageUrl);
      setImageLoaded(false);
    };
    
    img.src = currentImageUrl;
  }, [isModalOpen, currentImageUrl, addTimeout]);

  // Save current mask state to history
  const saveToHistory = useCallback(() => {
    const maskCanvas = document.getElementById("inpaint-mask-canvas") as HTMLCanvasElement;
    if (!maskCanvas) return;
    
    const ctx = maskCanvas.getContext("2d");
    if (!ctx) return;
    
    const imageData = ctx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
    
    // Remove any future history if we're not at the end
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(imageData);
    
    console.log(`Saving to history: current index=${historyIndex}, new length=${newHistory.length}`);
    
    // Limit history to MAX_HISTORY_SIZE steps
    if (newHistory.length > MAX_HISTORY_SIZE) {
      newHistory.shift();
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      console.log(`History trimmed: new length=${newHistory.length}, index=${newHistory.length - 1}`);
    } else {
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      console.log(`History updated: length=${newHistory.length}, index=${newHistory.length - 1}`);
    }
  }, [history, historyIndex]);

  // Image history management functions
  const saveImageToHistory = useCallback((imageUrl: string) => {
    const newImageHistory = imageHistory.slice(0, imageHistoryIndex + 1);
    newImageHistory.push(imageUrl);
    
    // Limit image history to MAX_IMAGE_HISTORY_SIZE images to prevent memory issues
    if (newImageHistory.length > MAX_IMAGE_HISTORY_SIZE) {
      // Clean up old blob URLs before removing from history
      const urlsToRemove = newImageHistory.slice(0, newImageHistory.length - MAX_IMAGE_HISTORY_SIZE);
      urlsToRemove.forEach(url => {
        if (url.startsWith('blob:')) {
          try {
            URL.revokeObjectURL(url);
          } catch (e) {
            // Ignore if already revoked
          }
        }
      });
      
      newImageHistory.shift();
      setImageHistory(newImageHistory);
      setImageHistoryIndex(newImageHistory.length - 1);
    } else {
      setImageHistory(newImageHistory);
      setImageHistoryIndex(newImageHistory.length - 1);
    }
    
    console.log(`Image saved to history: index=${newImageHistory.length - 1}, total=${newImageHistory.length}`);
  }, [imageHistory, imageHistoryIndex]);

  useEffect(() => {
    if (imageLoaded) {
      const maskCanvas = document.getElementById("inpaint-mask-canvas") as HTMLCanvasElement;
      const maskCtx = maskCanvas.getContext("2d");
      if (maskCtx) {
        const initialImageData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
        setHistory([initialImageData]);
        setHistoryIndex(0);
      }
    }
  }, [imageLoaded]);

  // Cleanup timeout on unmount or modal close
  useEffect(() => {
    return () => {
      if (brushTimeout) {
        clearTimeout(brushTimeout);
        setBrushTimeout(null);
      }
    };
  }, [brushTimeout]);
  
  // Component unmount and modal close cleanup
  useEffect(() => {
    return () => {
      cleanupAll();
    };
  }, [cleanupAll]);
  
  // Cleanup when modal closes
  useEffect(() => {
    if (!isModalOpen) {
      // Clean up resources when modal closes
      const cleanup = () => {
        cleanupAll();
        // Reset state
        setHistory([]);
        setHistoryIndex(-1);
        setImageHistory([]);
        setImageHistoryIndex(0);
        setPendingInpaintedImage(null);
        setHasUnsavedChanges(false);
      };
      
      // Small delay to allow for any pending operations
      const cleanupTimeout = setTimeout(cleanup, 100);
      
      return () => {
        clearTimeout(cleanupTimeout);
      };
    }
  }, [isModalOpen, cleanupAll]);

  // Debug effect to track state changes
  useEffect(() => {
    console.log('State Update:', {
      imageHistoryIndex,
      imageHistoryLength: imageHistory.length,
      historyIndex,
      historyLength: history.length,
      hasUnsavedChanges,
      pendingInpaintedImage: !!pendingInpaintedImage,
      currentImageUrl: currentImageUrl?.substring(currentImageUrl.length - 20) || 'none'
    });
  }, [imageHistoryIndex, imageHistory.length, historyIndex, history.length, hasUnsavedChanges, pendingInpaintedImage, currentImageUrl]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    const newZoom = Math.max(0.1, Math.min(5, zoom + delta));
    setZoom(newZoom);
  };

  const resetZoomAndPan = () => {
    const canvas = document.getElementById("inpaint-canvas") as HTMLCanvasElement;
    if (canvas) {
      const containerWidth = 800; // Modal content width
      const containerHeight = 600; // Modal content height
      const fitZoom = Math.min(containerWidth / canvas.width, containerHeight / canvas.height, 1); // Don't zoom in beyond 100%
      setZoom(fitZoom);
      setPanOffset({ x: 0, y: 0 });
    } else {
      setZoom(1); // Fallback if canvas not ready
    }
  };

  // Undo last action - handles both mask and image history
  const handleUndo = useCallback(() => {
    console.log('=== UNDO CLICKED ===');
    console.log(`Current state: imageHistoryIndex=${imageHistoryIndex}, historyIndex=${historyIndex}`);
    
    // Priority 1: Undo to previous image if available
    if (imageHistoryIndex > 0) {
      console.log('Performing image undo...');
      const newIndex = imageHistoryIndex - 1;
      const previousImageUrl = imageHistory[newIndex];
      
      if (previousImageUrl) {
        setCurrentImageUrl(previousImageUrl);
        setImageHistoryIndex(newIndex);
        
        // Update save button state
        if (newIndex === 0) {
          setPendingInpaintedImage(null);
          setHasUnsavedChanges(false);
        } else {
          setPendingInpaintedImage(previousImageUrl);
          setHasUnsavedChanges(true);
        }
        
        // Clear mask
        const maskCanvas = document.getElementById("inpaint-mask-canvas") as HTMLCanvasElement;
        if (maskCanvas) {
          const ctx = maskCanvas.getContext("2d");
          if (ctx) {
            ctx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
          }
        }
        
        console.log(`Image undo completed: new index=${newIndex}`);
      }
      return;
    }
    
    // Priority 2: Undo mask changes if available
    if (historyIndex > 0) {
      console.log('Performing mask undo...');
      const maskCanvas = document.getElementById("inpaint-mask-canvas") as HTMLCanvasElement;
      if (!maskCanvas) return;
      
      const ctx = maskCanvas.getContext("2d");
      if (!ctx) return;
      
      const newIndex = historyIndex - 1;
      const imageData = history[newIndex];
      
      if (imageData) {
        ctx.putImageData(imageData, 0, 0);
        setHistoryIndex(newIndex);
        console.log(`Mask undo completed: new index=${newIndex}`);
      }
      return;
    }
    
    console.log('Nothing to undo');
  }, [imageHistoryIndex, imageHistory, historyIndex, history]);

  // Redo next action - handles both mask and image history
  const handleRedo = useCallback(() => {
    console.log('=== REDO CLICKED ===');
    console.log(`Current state: imageHistoryIndex=${imageHistoryIndex}, historyIndex=${historyIndex}`);
    
    // Priority 1: Redo to next image if available
    if (imageHistoryIndex < imageHistory.length - 1) {
      console.log('Performing image redo...');
      const newIndex = imageHistoryIndex + 1;
      const nextImageUrl = imageHistory[newIndex];
      
      if (nextImageUrl) {
        setCurrentImageUrl(nextImageUrl);
        setImageHistoryIndex(newIndex);
        setPendingInpaintedImage(nextImageUrl);
        setHasUnsavedChanges(true);
        
        console.log(`Image redo completed: new index=${newIndex}`);
      }
      return;
    }
    
    // Priority 2: Redo mask changes if available
    if (historyIndex < history.length - 1) {
      console.log('Performing mask redo...');
      const maskCanvas = document.getElementById("inpaint-mask-canvas") as HTMLCanvasElement;
      if (!maskCanvas) return;
      
      const ctx = maskCanvas.getContext("2d");
      if (!ctx) return;
      
      const newIndex = historyIndex + 1;
      const imageData = history[newIndex];
      
      if (imageData) {
        ctx.putImageData(imageData, 0, 0);
        setHistoryIndex(newIndex);
        console.log(`Mask redo completed: new index=${newIndex}`);
      }
      return;
    }
    
    console.log('Nothing to redo');
  }, [imageHistoryIndex, imageHistory, historyIndex, history]);

  // Handle keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyboardShortcuts = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'z') {
        handleUndo();
      } else if (e.ctrlKey && e.key === 'y') {
        handleRedo();
      }
    };
    
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    return () => {
      document.removeEventListener('keydown', handleKeyboardShortcuts);
    };
  }, [handleUndo, handleRedo]);

  // Handle mouse events for drawing the mask
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // Only allow drawing when over the image and not right-clicking
    if (!isOverImage || e.button === 2) return;
    
    const canvas = document.getElementById("inpaint-mask-canvas") as HTMLCanvasElement;
    if (!canvas) {
      console.error('Mask canvas not found in handleMouseDown');
      return;
    }
    
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      console.error('Failed to get canvas context in handleMouseDown');
      return;
    }
    
    // Set drawing state
    setIsDrawing(true);
    
    // Clear any existing timeout and loading state
    if (brushTimeout) {
      clearTimeout(brushTimeout);
      setBrushTimeout(null);
    }
    setBrushLoading(false); // Clear loading state when user starts drawing

    // Get canvas bounding rect directly since it's now properly positioned
    const canvasRect = canvas.getBoundingClientRect();
    
    // Calculate mouse position relative to canvas
    const canvasX = e.clientX - canvasRect.left;
    const canvasY = e.clientY - canvasRect.top;
    
    // Scale to canvas coordinates (account for CSS scaling)
    const scaleX = canvas.width / canvasRect.width;
    const scaleY = canvas.height / canvasRect.height;
    
    const x = canvasX * scaleX;
    const y = canvasY * scaleY;
    
    // Ensure coordinates are within canvas bounds
    if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) {
      return;
    }
    
    ctx.beginPath();
    ctx.arc(x, y, brushSize / 2, 0, 2 * Math.PI);
    ctx.fillStyle = brushLoading 
      ? (isErasing ? "rgba(233, 201, 49, 0.3)" : "rgba(0, 0, 0, 0.3)")
      : (isErasing ? "rgba(233, 201, 49, 0.8)" : "rgba(0, 0, 0, 0.8)");
    ctx.fill();

    canvas.onmousemove = (moveEvent) => {
      // Calculate mouse position relative to canvas
      const canvasX = moveEvent.clientX - canvasRect.left;
      const canvasY = moveEvent.clientY - canvasRect.top;
      
      // Scale to canvas coordinates
      const x = canvasX * scaleX;
      const y = canvasY * scaleY;
      
      // Ensure coordinates are within canvas bounds
      if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) {
        return;
      }
      
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, 2 * Math.PI);
      ctx.fillStyle = brushLoading 
        ? (isErasing ? "rgba(233, 201, 49, 0.3)" : "rgba(0, 0, 0, 0.3)")
        : (isErasing ? "rgba(233, 201, 49, 0.8)" : "rgba(0, 0, 0, 0.8)");
      ctx.fill();
    };

    document.onmouseup = () => {
      canvas.onmousemove = null;
      document.onmouseup = null;
      setIsDrawing(false);
      saveToHistory();
      
      // Set timeout to auto-trigger inpaint after 1 second of no brushing
      const timeout = setTimeout(() => {
        handleInpaint();
      }, 300);
      setBrushTimeout(timeout);
      
      // Set brush loading state immediately to show visual feedback
      setTimeout(() => {
        if (brushTimeout) { // Only set loading if timeout is still active
          setBrushLoading(true);
        }
      }, 800); // Start loading animation 200ms before inpaint triggers
    };
  };

  // Calculate masked region dimensions (non-transparent pixels in mask)
  const calculateMaskedRegion = (maskCanvas: HTMLCanvasElement) => {
    const ctx = maskCanvas.getContext('2d');
    if (!ctx) return { minX: 0, minY: 0, maxX: maskCanvas.width, maxY: maskCanvas.height };
    
    const imageData = ctx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
    const data = imageData.data;
    
    let minX = maskCanvas.width, minY = maskCanvas.height;
    let maxX = 0, maxY = 0;
    let hasMaskedPixels = false;
    
    // Find bounds of non-transparent pixels
    for (let y = 0; y < maskCanvas.height; y++) {
      for (let x = 0; x < maskCanvas.width; x++) {
        const alpha = data[(y * maskCanvas.width + x) * 4 + 3];
        if (alpha > 0) { // Non-transparent pixel
          hasMaskedPixels = true;
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }
    
    // If no masked pixels, return full canvas dimensions
    if (!hasMaskedPixels) {
      return { minX: 0, minY: 0, maxX: maskCanvas.width, maxY: maskCanvas.height };
    }
    
    return { minX, minY, maxX, maxY };
  };
  
  const handleInpaint = async () => {
    try {
      // Clear any pending timeout since we're manually triggering inpaint
      if (brushTimeout) {
        clearTimeout(brushTimeout);
        setBrushTimeout(null);
      }

      setLoading(true);
      setBrushLoading(true);

      // Get the mask canvas and convert to data URL
      const maskCanvas = document.getElementById("inpaint-mask-canvas") as HTMLCanvasElement;
      if (!maskCanvas) {
        console.error('Mask canvas not found');
        alert('Error: Mask canvas not found');
        return;
      }

      const maskDataUrl = maskCanvas.toDataURL("image/png");
      
      // Check if mask has any data by examining the canvas pixel data
      const maskCtx = maskCanvas.getContext("2d");
      if (!maskCtx) {
        console.error('Failed to get mask canvas context');
        alert('Error: Failed to access mask canvas');
        return;
      }
      
      const maskImageData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
      const maskPixels = maskImageData.data;
      let hasMaskData = false;
      
      if (maskPixels) {
        for (let i = 3; i < maskPixels.length; i += 4) {
          if (maskPixels[i] > 0) {
            hasMaskData = true;
            break;
          }
        }
      }
      
      if (!hasMaskData) {
        alert('Please draw on the image first to create a mask.');
        return;
      }
      
      console.log('Starting inpaint process...');
      
      // Get image as base64 data URL
      let imageDataUrl: string;
      
      // If imgSrc is already a data URL, use it directly
      if (currentImageUrl && currentImageUrl.startsWith('data:')) {
        imageDataUrl = currentImageUrl;
        console.log(imageDataUrl);
      } else {
        // Otherwise, fetch the image and convert to data URL
        try {
          const imageResponse = await fetch(currentImageUrl || '', {
            headers: {
              "ngrok-skip-browser-warning": "true"
            }
          });
          console.log(imageResponse);
          const imageBlob = await imageResponse.blob();
          
          // Convert blob to base64 data URL
          imageDataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(imageBlob);
          });
        } catch (fetchError) {
          console.error('Error fetching image:', fetchError);
          alert('Error loading image. Please try again.');
          return;
        }
      }
      console.log(imageDataUrl)
      // Calculate dimensions of the mask region
      const { minX, minY, maxX, maxY } = calculateMaskedRegion(maskCanvas);
      const maskWidth = maxX - minX;
      const maskHeight = maxY - minY;
      
      // Get image dimensions
      const imageWidth = maskCanvas.width;
      const imageHeight = maskCanvas.height;
      
      console.log(`Image dimensions: ${imageWidth}x${imageHeight}`);
      console.log(`Masked region: (${minX},${minY}) to (${maxX},${maxY}), size: ${maskWidth}x${maskHeight}`);
      
      // Calculate parameters based on mask and image dimensions
      const maskRatio = (maskWidth * maskHeight) / (imageWidth * imageHeight);
      const shouldUseCropper = maskRatio < 0.5 && maskWidth > 20 && maskHeight > 20;
      
      // Dynamic parameters
      const dynamicMaskBlur = Math.max(5, Math.min(45, Math.floor((maskWidth + maskHeight) / 30)));
      const dynamicSteps = maskRatio > 0.7 ? 50 : maskRatio > 0.4 ? 40 : maskRatio > 0.2 ? 35 : 30;
      const dynamicGuidance = maskRatio < 0.1 ? 9.5 : maskRatio < 0.3 ? 8.5 : maskRatio < 0.5 ? 7.5 : 6.5;
      
      // Prepare cropper and extender rectangles
      const croperRect: Rect = {
        x: Math.max(0, minX - Math.floor(maskWidth * 0.1)),
        y: Math.max(0, minY - Math.floor(maskHeight * 0.1)),
        width: Math.floor(Math.min(512, maskWidth * 1.2)),
        height: Math.floor(Math.min(512, maskHeight * 1.2))
      };
      
      const extenderRect: Rect = {
        x: 0,
        y: 0,
        width: imageWidth,
        height: imageHeight
      };
      
      // Build settings object for API
      const settings: Partial<Settings> = {
        ldmSteps: 30,
        ldmSampler: "ddim",
        zitsWireframe: true,
        cv2Flag: "INPAINT_NS",
        cv2Radius: 5,
        prompt: "",
        negativePrompt: "out of frame, lowres, error, cropped, worst quality, low quality, jpeg artifacts, ugly, duplicate, morbid, mutilated, out of frame, mutation, deformed, blurry, dehydrated, bad anatomy, bad proportions, extra limbs, disfigured, gross proportions, malformed limbs, watermark, signature",
        showCropper: shouldUseCropper,
        showExtender: false,
        sdMaskBlur: dynamicMaskBlur,
        sdStrength: 1,
        sdSteps: dynamicSteps,
        sdGuidanceScale: dynamicGuidance,
        sdSampler: "DPM++ 2M",
        seed: -1,
        sdMatchHistograms: false,
        enableLCMLora: false,
        p2pImageGuidanceScale: 1.5,
        enableControlnet: false,
        controlnetConditioningScale: 0.4,
        controlnetMethod: "",
        enableBrushNet: false,
        brushnetMethod: "",
        brushnetConditioningScale: 1.0,
        enablePowerPaintV2: false,
        powerpaintTask: PowerPaintTask.textGuided
      };
      
      console.log('Calling inpaint API...');
      
      // Call the inpaint API
      const result = await inpaint(
        imageDataUrl,
        maskDataUrl,
        settings,
        croperRect,
        extenderRect
      );
      
      console.log(result.blob,'Inpainting successful!');
      
      // Store the inpainted result in memory instead of immediately saving
      if (result.blob) {
        console.log('Storing inpainted result in memory...');
        setPendingInpaintedImage(result.blob);
        setHasUnsavedChanges(true);
        
        // Save the inpainted result to image history
        saveImageToHistory(result.blob);
        
        console.log('Inpainted result stored in memory and saved to history - user can now save or continue editing');
      }
      
      // Clear the mask after successful inpainting
      handleClearMask();
      
      // Don't close the modal - keep it open like image generation
      // User can manually close it if needed
      
    } catch (error) {
      console.error("Error during inpainting process:", error);
      alert("Failed to process image. Please try again.");
    } finally {
      setLoading(false);
      setBrushLoading(false);
    }
  };

  const handleSave = async () => {
    if (!pendingInpaintedImage || !imgId) {
      console.log('No pending changes to save');
      return;
    }

    try {
      setLoading(true);
      setSaving(true);
      console.log('Saving pending inpainted image...');
      
      // Convert blob to File object for the API
      const blob = await fetch(pendingInpaintedImage, {
        headers: {
          "ngrok-skip-browser-warning": "true"
        }
      }).then(res => res.blob());
      const file = new File([blob], `inpainted-${imgId}.png`, { type: 'image/png' });
       if (isMediaGallery) {
        await replaceMediaGallery(imgId, file, imgPostToReplace)
       } else  {
        await replaceImage(imgId, file, imgPostToReplace)
       }
      
      console.log('Image saved successfully via API');
      
      // Refresh the images list if callback provided
      if (onRefreshImages) {
        console.log('Refreshing images list...');
        await onRefreshImages();
        console.log('Images list refreshed successfully');
      }
      
      // Clear pending state
      setPendingInpaintedImage(null);
      setHasUnsavedChanges(false);
      
      console.log('Save completed successfully');
      
      // Close the modal after successful save
      handleClose();
      
    } catch (error) {
      console.error('Error saving image:', error);
      alert('Failed to save image. Please try again.');
    } finally {
      setLoading(false);
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (brushTimeout) {
      clearTimeout(brushTimeout);
      setBrushTimeout(null);
    }
    
    // Comprehensive cleanup to prevent memory leaks
    cleanupAll();
    
    // Reset state
    setLoading(false);
    setBrushLoading(false);
    setSaving(false);
    setMaskData(null);
    setResult(null);
    setCanvasCtx(null);
    setIsDrawing(false);
    setIsPanning(false);
    setLastPanPoint(null);
    setImageLoaded(false);
    setHistory([]);
    setHistoryIndex(-1);
    setImageHistory([]);
    setImageHistoryIndex(0);
    setPendingInpaintedImage(null);
    setHasUnsavedChanges(false);
    setIsProcessing(false);
    
    if (onClose) {
      onClose();
    }
  };

  const handleToggleEraser = () => {
    setIsErasing(!isErasing);
  };

  const handleClearMask = () => {
    const maskCanvas = document.getElementById("inpaint-mask-canvas") as HTMLCanvasElement;
    if (!maskCanvas) return;
    
    const ctx = maskCanvas.getContext("2d");
    if (!ctx) return;
    
    // Clear the mask
    ctx.fillStyle = "rgba(0, 0, 0, 0)";
    ctx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
    ctx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
    
    // Save to history after clearing
    setTimeout(() => {
      saveToHistory();
      console.log('Mask cleared and saved to history');
    }, 10);
  };

  if (!isModalOpen) {
    return null;
  }

  // Ensure we're on the client side before using document.body
  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div 
      className={styles.modalOverlayPaint}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div 
        className={styles.modalContent}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div 
          className={styles.modalHeader}
          onClick={(e) => e.stopPropagation()}
        >
          {/* <h2>Magic Erase</h2> */}
          <button 
            className={styles.closeButton} 
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
          >
            ✕
          </button>
        </div>
        
        <div 
          className={styles.modalBody}
          onClick={(e) => e.stopPropagation()}
        >
          <div 
            className={styles.canvasContainer}
            onClick={(e) => e.stopPropagation()}
            onWheel={handleWheel}
            onMouseDown={(e) => {
              if (e.button === 0) {
                setIsPanning(true);
                setLastPanPoint({ x: e.clientX, y: e.clientY });
                e.preventDefault();
              }
            }}
            onMouseMove={(e) => {
              // Track mouse position for cursor indicator
              const rect = e.currentTarget.getBoundingClientRect();
              setMousePosition({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
              });
              
              if (isPanning && lastPanPoint) {
                const deltaX = e.clientX - lastPanPoint.x;
                const deltaY = e.clientY - lastPanPoint.y;
                setPanOffset({
                  x: panOffset.x + deltaX,
                  y: panOffset.y + deltaY
                });
                setLastPanPoint({ x: e.clientX, y: e.clientY });
                e.preventDefault();
              }
            }}
            onMouseUp={(e) => {
              if (isPanning) {
                setIsPanning(false);
                e.preventDefault();
              }
            }}
            onMouseLeave={() => {
              setIsPanning(false);
              setMousePosition(null);
            }}
            onMouseEnter={() => {
              setIsOverImage(true);
            }}
            onMouseOut={() => {
              setIsOverImage(false);
            }}
            style={{ cursor: (isProcessing || brushLoading) ? 'wait' : (isPanning ? 'grabbing' : 'grab') }}
          >
            <div 
              className={`${styles.canvasWrapper} ${isOverImage && !isProcessing && !brushLoading ? styles.customCursor : ''}`}
              ref={canvasWrapperRef}
              style={{ 
                transform: `scale(${zoom}) translate(${panOffset.x / zoom}px, ${panOffset.y / zoom}px)`,
                transformOrigin: 'center center',
                cursor: (isProcessing || brushLoading) ? 'wait' : undefined
              }}
            >
              <canvas 
                id="inpaint-canvas" 
                className={styles.mainCanvas}
                onClick={(e) => e.stopPropagation()}
                style={{ cursor: (isProcessing || brushLoading) ? 'wait' : undefined }}
              ></canvas>
              <canvas 
                id="inpaint-mask-canvas" 
                className={`${styles.maskCanvas} ${brushLoading ? styles.brushLoading : ''}`}
                style={{ cursor: (isProcessing || brushLoading) ? 'wait' : undefined }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  if (isProcessing || brushLoading) {
                    return;
                  }
                  handleMouseDown(e);
                }}
                onMouseEnter={() => {
                  setIsOverImage(true);
                }}
                onMouseLeave={() => {
                  setIsOverImage(false);
                }}
                onClick={(e) => e.stopPropagation()}
              ></canvas>
              
              {/* Image Loading Indicator */}
              {!imageLoaded && (
                <div className={styles.imageLoadingOverlay}>
                  <div className={styles.imageLoadingSpinner}></div>
                  <p>Loading image...</p>
                </div>
              )}
            </div>
            
            {/* Custom Cursor Indicator - Outside transformed wrapper */}
            {isOverImage && mousePosition && !isProcessing && !brushLoading && (
              <div 
                className={styles.cursorIndicator}
                style={{
                  left: mousePosition.x - (brushSize * zoom / 2),
                  top: mousePosition.y - (brushSize * zoom / 2),
                  width: brushSize * zoom,
                  height: brushSize * zoom,
                }}
              />
            )}
          </div>

          <div 
            className={styles.toolsContainer}
            onClick={(e) => e.stopPropagation()}
          >
            <div 
              className={styles.toolbar}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Brush Size Slider */}
              <div className={styles.brushSlider}>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={brushSize}
                  onChange={(e) => {
                    e.stopPropagation();
                    setBrushSize(parseInt(e.target.value));
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className={styles.slider}
                />
              </div>

              {/* Zoom Controls */}
              <button 
                className={styles.toolbarButton}
                onClick={(e) => {
                  e.stopPropagation();
                  setZoom(Math.min(5, zoom + 0.1));
                }}
                title="Zoom In"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.35-4.35"/>
                  <line x1="8" y1="11" x2="14" y2="11"/>
                  <line x1="11" y1="8" x2="11" y2="14"/>
                </svg>
              </button>

              <button 
                className={styles.toolbarButton}
                onClick={(e) => {
                  e.stopPropagation();
                  setZoom(Math.max(0.1, zoom - 0.1));
                }}
                title="Zoom Out"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.35-4.35"/>
                  <line x1="8" y1="11" x2="14" y2="11"/>
                </svg>
              </button>

              {/* Undo Button */}
              <button 
                className={styles.toolbarButton}
                onClick={(e) => {
                  e.stopPropagation();
                  handleUndo();
                }}
                disabled={imageHistoryIndex <= 0 && historyIndex <= 0}
                title={
                  imageHistoryIndex > 0 
                    ? `Undo to previous image (${imageHistoryIndex}/${imageHistory.length - 1})` 
                    : historyIndex > 0 
                      ? `Undo mask changes (${historyIndex}/${history.length - 1})`
                      : "Nothing to undo"
                }
                style={{
                  opacity: (imageHistoryIndex > 0 || historyIndex > 0) ? 1 : 0.4,
                  color: imageHistoryIndex > 0 
                    ? '#10b981' // Green for image undo (more important action)
                    : historyIndex > 0 
                      ? '#3b82f6' // Blue for mask undo (regular action)
                      : '#6b7280', // Gray for disabled
                  backgroundColor: imageHistoryIndex > 0 
                    ? 'rgba(16, 185, 129, 0.1)' // Light green background for image undo
                    : historyIndex > 0 
                      ? 'rgba(59, 130, 246, 0.1)' // Light blue background for mask undo
                      : 'transparent',
                  cursor: (imageHistoryIndex > 0 || historyIndex > 0) ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s ease'
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 7v6h6"/>
                  <path d="m21 17a9 9 0 00-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                </svg>
              </button>

              {/* Redo Button */}
              <button 
                className={styles.toolbarButton}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRedo();
                }}
                disabled={imageHistoryIndex >= imageHistory.length - 1 && historyIndex >= history.length - 1}
                title={
                  imageHistoryIndex < imageHistory.length - 1
                    ? `Redo to next image (${imageHistoryIndex + 1}/${imageHistory.length - 1})`
                    : historyIndex < history.length - 1
                      ? `Redo mask changes (${historyIndex + 1}/${history.length - 1})`
                      : "Nothing to redo"
                }
                style={{
                  opacity: (imageHistoryIndex < imageHistory.length - 1 || historyIndex < history.length - 1) ? 1 : 0.4,
                  color: imageHistoryIndex < imageHistory.length - 1
                    ? '#10b981' // Green for image redo (more important action)
                    : historyIndex < history.length - 1
                      ? '#3b82f6' // Blue for mask redo (regular action)
                      : '#6b7280', // Gray for disabled
                  backgroundColor: imageHistoryIndex < imageHistory.length - 1
                    ? 'rgba(16, 185, 129, 0.1)' // Light green background for image redo
                    : historyIndex < history.length - 1
                      ? 'rgba(59, 130, 246, 0.1)' // Light blue background for mask redo
                      : 'transparent',
                  cursor: (imageHistoryIndex < imageHistory.length - 1 || historyIndex < history.length - 1) ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s ease'
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 7v6h-6"/>
                  <path d="m3 17a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 13"/>
                </svg>
              </button>

              {/* Reset View */}
              <button 
                className={styles.toolbarButton}
                onClick={(e) => {
                  e.stopPropagation();
                  resetZoomAndPan();
                }}
                title="Reset View (Center & Fit to screen)"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <path d="M9 9h6v6H9z"/>
                  <path d="m15 3-6 6"/>
                  <path d="m21 9-6 6"/>
                  <path d="m9 21 6-6"/>
                  <path d="m3 15 6-6"/>
                </svg>
              </button>

              {/* Save Image */}
              <button 
                className={styles.toolbarButton}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSave();
                }}
                disabled={!hasUnsavedChanges || saving}
                title={saving ? "Saving..." : hasUnsavedChanges ? "Save Changes" : "No Changes to Save"}
              >
                {saving ? (
                  <div className={styles.buttonSpinner}></div>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                    <polyline points="17,21 17,13 7,13 7,21"/>
                    <polyline points="7,3 7,8 15,8"/>
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Loading Overlay */}
      {(loading || saving) && (
        <div className={styles.loadingOverlay}>
          <div className={styles.loadingContent}>
            <div className={styles.loadingSpinner}></div>
            <p className={styles.loadingText}>{saving ? 'Saving...' : 'Processing your image...'}</p>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
