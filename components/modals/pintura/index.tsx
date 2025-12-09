import React, { useState, useMemo, useEffect, useCallback } from "react";

// react-pintura
import { PinturaEditorModal } from "@pqina/react-pintura";
import '@pqina/pintura/pintura.css';

// pintura
import pintura from "@pqina/pintura/pintura.module.css";
import { getEditorDefaults } from '@pqina/pintura';

import {
  // editor
  locale_en_gb,
  createDefaultImageReader,
  createDefaultImageWriter,
  createDefaultShapePreprocessor,
  createDefaultFrameStyles,

  // plugins
  setPlugins,
  plugin_crop,
  plugin_crop_locale_en_gb,
  plugin_finetune,
  plugin_finetune_locale_en_gb,
  plugin_finetune_defaults,
  plugin_filter,
  plugin_filter_locale_en_gb,
  plugin_filter_defaults,
  plugin_annotate,
  plugin_annotate_locale_en_gb,
  markup_editor_defaults,
  markup_editor_locale_en_gb,
  plugin_frame,
  plugin_frame_locale_en_gb,
} from "@pqina/pintura";

// API import
import { replaceImage, replaceMediaGallery } from "@/utils/api.service";

setPlugins(plugin_crop, plugin_finetune, plugin_filter, plugin_annotate);

// Helper function to convert file to data URL
const fileToDataURL = (file: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Encode the file using the FileReader API
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const editorDefaults = {
  utils: ["crop", "finetune", "filter", "annotate"],
  imageReader: createDefaultImageReader(),
  imageWriter: createDefaultImageWriter(),
  shapePreprocessor: createDefaultShapePreprocessor(),
  frameStyles: createDefaultFrameStyles(),
  ...plugin_finetune_defaults,
  ...plugin_filter_defaults,
  ...markup_editor_defaults, 
  locale: {
    ...locale_en_gb,
    ...plugin_crop_locale_en_gb,
    ...plugin_finetune_locale_en_gb,
    ...plugin_filter_locale_en_gb,
    ...plugin_annotate_locale_en_gb,
    ...markup_editor_locale_en_gb,
    ...plugin_frame_locale_en_gb,
    ...plugin_frame,
      labelButtonExport: 'Save'
  },
  stickers: ["😎", "🤩", "🎉", "😍"],
};

export default function PinturaModal({
  imgSrc, 
  imgId, 
  isModalOpen, 
  onClose,
  onRefreshImages,
  replaceImagePost,
  isMediaGallery
}: {
  imgSrc: string, 
  imgId: string, 
  isModalOpen: boolean, 
  onClose: () => void,
  onRefreshImages: () => Promise<void>,
  replaceImagePost?: string
  isMediaGallery?: boolean
}) {
  // modal
  const [visible, setVisible] = useState(false);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  // Test if image can be loaded with CORS
  useEffect(() => {
    if (imgSrc && imgSrc.includes('kleoimages.s3.amazonaws.com')) {
      console.log('PinturaModal: Testing image load with CORS:', imgSrc);
      
      // Test 1: Simple fetch
      fetch(imgSrc, { 
        mode: 'cors',
        headers: {
          "ngrok-skip-browser-warning": "true"
        }
      })
        .then(response => {
          console.log('PinturaModal: Fetch test - Status:', response.status);
          console.log('PinturaModal: Fetch test - Headers:', Object.fromEntries(response.headers.entries()));
        })
        .catch(error => {
          console.error('PinturaModal: Fetch test failed:', error);
        });
      
      // Test 2: Image element with crossOrigin
      const testImg = new Image();
      testImg.crossOrigin = 'anonymous';
      testImg.onload = () => console.log('PinturaModal: Image element test - SUCCESS');
      testImg.onerror = (error) => console.error('PinturaModal: Image element test - FAILED:', error);
      testImg.src = imgSrc;
    }
  }, [imgSrc]);

   const urlImg = isMediaGallery ?`/i/${imgId}` : `/image/${imgId}`;
  const mediaUrl = process.env.NEXT_PUBLIC_BASE + urlImg;

 
  return (
    <div>
      {/* <h2>Modal</h2>

      <p>
        <button onClick={() => setVisible(true)}>Open editor</button>
      </p> */}
      {/* <div> {visible ? 'aaaaa' : 'bbbb'}</div> */}
      {isModalOpen && (
        <PinturaEditorModal
          {...getEditorDefaults({locale: {
            labelButtonExport: 'Save'
          }, 
          stickers: ["😎", "🤩", "🎉", "😍"],
        })}
         
          className={`${pintura}  `}
          src={mediaUrl}
          onLoad={(res) => console.log("PinturaModal: Successfully loaded image", res)}
          onProcessstart={() => {
            setLoading(true);
          }}
          onClose={() => {
            onClose();
          }}
          onProcess={async ({ dest }) => {
            setLoading(true);
          
            // optional: convert image to File
            const file = new File([dest], `edited-${imgId}.png`, { type: 'image/png' });
          
            // Simulate async + delay
        
              try {
                onClose(); // Close modal here
                if (isMediaGallery) {
                  await replaceMediaGallery(imgId, file, replaceImagePost);
                } else {
                  await replaceImage(imgId, file, replaceImagePost);
                }
                await onRefreshImages();
          
             
              } catch (err) {
                console.error(err);
                alert("Failed to save.");
              } finally {
                setLoading(false);
              }
             
          }}
        />
      )}
      {/* {!!result.length && (
        <p>
          <img src={result} alt="" />
        </p>
      )} */}
    </div>
  );
}
