import React, { useState } from "react";
import styles from "../publish.module.sass";
import MediaGalleryIcon from "@/icons/right-bar/media-gallery.svg";
import DashedBackgroundSvg from "@/icons/dashed-background.svg";
import UploadMeidaSvg from "@/icons/upload-media.svg";
import RemoveIcon from "@/icons/publish/remove.svg";
import PreviewIcon from "@/icons/publish/preview.svg";
import Button from "@/components/button/button";
import cx from "classnames";
import useElementSize from "@/utils/use-element-size";
import { isVideo } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
const DragAndDropUpload = ({
  hideOutline,
  image,
  handleAddPhoto,
  handleRemoveSelectedStory,
}: {
  hideOutline: boolean;
  image: string;
  handleRemoveSelectedStory: () => void;
  handleAddPhoto: (threadIndex?: number) => void;
}) => {
  const [size, ref]: any = useElementSize();

  if (image) {
    const videoFile = isVideo(image);
    return (
      <div
        style={{
          backgroundImage: videoFile ? "none" : `url("${image}")`,
        }}
        className={styles.storyPhotoDiv}
      >
        {videoFile && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              zIndex: 0,
              borderRadius: "8px",
              overflow: "hidden",
            }}
          >
            <video
              src={image}
              muted
              playsInline
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>
        )}
        <Tooltip delayDuration={10}>
          <TooltipTrigger>
            <Button
              className={styles.removeBtn}
              variant="none"
              icon={RemoveIcon}
              btnCustomSize={[23, 23]}
              onClick={handleRemoveSelectedStory}
            ></Button>
          </TooltipTrigger>
          <TooltipContent
            className={"tooltip"}
            sideOffset={8}
            // alignOffset={-10}
            side="top"
            align="start"
          >
            <p>Remove</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip delayDuration={10}>
          <TooltipTrigger>
            <Button
              className={styles.previewBtn}
              variant="none"
              icon={PreviewIcon}
              btnCustomSize={[23, 23]}
            ></Button>
          </TooltipTrigger>
          <TooltipContent
            className={"tooltip"}
            sideOffset={8}
            side="top"
            align="end"
          >
            <p>Preview</p>
          </TooltipContent>
        </Tooltip>
      </div>
    );
  }

  return (
    <div
      onClick={() => handleAddPhoto()}
      ref={ref}
      className={cx(
        styles.dropZoneContainer,
        hideOutline && styles.hideOutline
      )}
    >
      {hideOutline ? (
        <div className={styles.collapsedState}>
          <UploadMeidaSvg />
          <p>Upload media</p>
        </div>
      ) : (
        <>
          <MediaGalleryIcon />
          <DashedBackgroundSvg
            key={size.width + size.height}
            className={styles.dashedBackground}
          />
        </>
      )}
    </div>
  );
};

export default DragAndDropUpload;
