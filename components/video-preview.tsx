import React, { useState, useRef, useEffect, useCallback, FC } from "react";
import Image from "next/image";

const VideoPreview: FC<{
  videoSrc: string;
  isHovered: boolean;
  onLoad?: () => void;
}> = ({ videoSrc, isHovered, onLoad }) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const captureMiddleFrame = useCallback(() => {
    const video = videoRef.current;

    if (video) {
      video.onloadeddata = () => {
        onLoad?.();
        video.currentTime = 0;
      };

      video.onseeked = async () => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

        const image = canvas.toDataURL("image/jpeg");
        setPreviewImage(image);
      };
    }
  }, [onLoad]);

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  useEffect(() => {
    captureMiddleFrame();
  }, [videoSrc, captureMiddleFrame]);

  useEffect(() => {
    if (isHovered) {
      handleMouseEnter();
    } else {
      handleMouseLeave();
    }
  }, [isHovered]);

  return (
    <div
      style={{
        width: "220px",
        height: "220px",
        position: "relative",
        overflow: "hidden",
        cursor: "pointer",
      }}
      // onMouseOver={handleMouseEnter}
      // onMouseOut={handleMouseLeave} does not work weirddd
    >
      {!isHovered && previewImage && (
        <Image
          src={previewImage}
          alt="Preview"
          fill
          style={{
            objectFit: "cover",
            transform: "scale(1.04)",
          }}
        />
      )}
      <video
        ref={videoRef}
        src={videoSrc}
        crossOrigin="anonymous"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: isHovered ? "block" : "none",
        }}
        muted
        loop
      />
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default VideoPreview;
