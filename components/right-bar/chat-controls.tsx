import styles from "./right-bar.module.sass";
import PlusIcon from "@/icons/plus.svg";
import Button from "@/components/button/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import cx from "classnames";
import { Dispatch, SetStateAction, useState } from "react";
import {
  Tone,
  SimpleBrandVoiceType,
  BrandVoicesDropdown,
} from "./tone-dropdown";
import PostLengthIconLong from "@/icons/post-length-long.svg";
import PostLengthIconShort from "@/icons/post-length-short.svg";
import PostLengthIconStandard from "@/icons/post-length-standard.svg";

import EmojiUsageIconHigh from "@/icons/emoji-usage-high.svg";
import EmojiUsageIconLow from "@/icons/emoji-usage-low.svg";
import EmojiUsageIconMed from "@/icons/emoji-usage-medium.svg";
import EmojiUsageIconNone from "@/icons/emoji-usage-none.svg";
import { ChatTabs } from "./chat";
import { MediaGalleryDropdown } from "./media-gallery-dropdown";

// Define file upload constants
const MAX_FILE_SIZE_MB = 20; // 20 MB limit
const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];
const DOCUMENT_TYPES = [
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/json",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];

type Props = {
  selectedBrandVoice: SimpleBrandVoiceType | null;
  setSelectedBrandVoice: Dispatch<SetStateAction<SimpleBrandVoiceType | null>>;
  tones: Tone[];
  handleAddAttachedFile: (file: File) => void;
  setTones: Dispatch<SetStateAction<Tone[]>>;
  emojiUsage: EmojiUsageType;
  selectedLength: PostLengthType;
  setSelectedLength: (s: PostLengthType) => void;
  setEmojiUsage: (s: EmojiUsageType) => void;
  acceptOnlyImage?: boolean;
  chatTab: ChatTabs;
  onMediaGalleryAction?: (action: string) => void;
};
export type EmojiUsageType = "none" | "low" | "medium" | "high";
const EmojiUsageValues: EmojiUsageType[] = ["none", "low", "medium", "high"];
export type PostLengthType = "standard" | "long" | "short";
const PostLengthValues: PostLengthType[] = ["standard", "long", "short"];

const iconsMapper = {
  emojiUsage: {
    none: EmojiUsageIconNone,
    low: EmojiUsageIconLow,
    medium: EmojiUsageIconMed,
    high: EmojiUsageIconHigh,
  },
  postLength: {
    standard: PostLengthIconStandard,
    long: PostLengthIconLong,
    short: PostLengthIconShort,
  },
};

const ChatControls = ({
  selectedBrandVoice,
  setSelectedBrandVoice,
  tones,
  setTones,
  handleAddAttachedFile,
  emojiUsage,
  setEmojiUsage,
  selectedLength,
  setSelectedLength,
  acceptOnlyImage,
  chatTab,
  onMediaGalleryAction,
}: Props) => {
  const [fileError, setFileError] = useState<string | null>(null);

  const handleEmojiUsageClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const currentIndex = EmojiUsageValues.indexOf(emojiUsage);
    const nextIndex = (currentIndex + 1) % EmojiUsageValues.length;
    setEmojiUsage(EmojiUsageValues[nextIndex]);
  };

  const handlePostLengthClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const currentIndex = PostLengthValues.indexOf(selectedLength);
    const nextIndex = (currentIndex + 1) % PostLengthValues.length;
    setSelectedLength(PostLengthValues[nextIndex]);
  };

  const validateAndUploadFile = (file: File | undefined) => {
    if (!file) {
      setFileError(null);
      return;
    }

    // Check file size
    const fileSizeInMB = file.size / (1024 * 1024);
    if (fileSizeInMB > MAX_FILE_SIZE_MB) {
      setFileError(
        `File too large (${fileSizeInMB.toFixed(
          1
        )} MB). Maximum size is ${MAX_FILE_SIZE_MB} MB.`
      );
      return;
    }

    // Check file type
    const allowedTypes = acceptOnlyImage
      ? IMAGE_TYPES
      : [...IMAGE_TYPES, ...DOCUMENT_TYPES];
    if (!allowedTypes.includes(file.type)) {
      setFileError("Unsupported file type. Please upload a supported format.");
      return;
    }

    // Clear any previous errors and proceed with upload
    setFileError(null);
    handleAddAttachedFile(file);
  };

  const getAcceptString = () => {
    if (acceptOnlyImage) {
      return IMAGE_TYPES.join(",");
    } else {
      return [...IMAGE_TYPES, ...DOCUMENT_TYPES].join(",");
    }
  };

  const getSupportedFormatsText = () => {
    if (acceptOnlyImage) {
      return "Supported formats: JPG, PNG, GIF, WebP, SVG (Max: 20 MB)";
    } else {
      return "Supported formats: JPG, PNG, PDF, TXT, CSV, JSON, DOC, DOCX, PPTX (Max: 20 MB)";
    }
  };

  return (
    <div className={styles.chatContrlsParent}>
      <div
        style={
          chatTab === "From URL"
            ? { pointerEvents: "none", opacity: "0.5" }
            : { pointerEvents: "auto", opacity: "1" }
        }
        className={styles.attachedFileContainer}
      >
        <Tooltip delayDuration={10}>
          <TooltipTrigger>
            <Button
              noScale
              type="button"
              className={cx(
                styles.actualBtn,
                styles.attachBtn,
                fileError ? styles.errorBtn : ""
              )}
              btnCustomSize={[32, 32]}
              iconCustomSize={[13.33, 13.33]}
              variant="none"
              icon={PlusIcon}
            >
              <input
                type="file"
                onChange={(e) => {
                  validateAndUploadFile(e.target.files?.[0]);
                }}
                accept={getAcceptString()}
                multiple={false}
                className={cx("attachedFileInput", styles.attachedFileInput)}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent
            className={cx("tooltip", styles.controlsTooltip)}
            sideOffset={6}
            side="right"
            align="center"
          >
            <p className={styles.red}>
              {acceptOnlyImage ? "Upload Image" : "Upload PDF or Image"}
            </p>
            {fileError && <p className={styles.errorText}>{fileError}</p>}
          </TooltipContent>
        </Tooltip>
      </div>


      <div className={styles.brandVoice}>
        <BrandVoicesDropdown tones={tones} setTones={setTones} />
      </div>

      <div className={styles.mediaGallery} >
        <MediaGalleryDropdown onMediaGalleryAction={onMediaGalleryAction} />
      </div>
      <div className={styles.postLength}>
        <Tooltip disableHoverableContent delayDuration={10}>
          <TooltipTrigger>
            <Button
              noScale
              type="button"
              className={cx(styles.actualBtn, styles.postLengthBtn)}
              iconCustomSize={[24, 24]}
              variant="none"
              icon={iconsMapper.postLength[selectedLength]}
              onClick={handlePostLengthClick}
            >
              {selectedLength}
            </Button>
          </TooltipTrigger>
          <TooltipContent
            className={cx("tooltip", styles.controlsTooltip)}
            sideOffset={6}
            side="right"
            align="center"
          >
            <p className={styles.red}>Post length</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <div className={styles.emojiUsage}>
        <Tooltip disableHoverableContent delayDuration={10}>
          <TooltipTrigger>
            <Button
              noScale
              className={cx(styles.actualBtn, styles.emojiUsageBtn)}
              type="button"
              iconCustomSize={[24, 24]}
              variant="none"
              icon={iconsMapper.emojiUsage[emojiUsage]}
              onClick={handleEmojiUsageClick}
            >
              {emojiUsage}
            </Button>
          </TooltipTrigger>
          <TooltipContent
            className={cx("tooltip", styles.controlsTooltip)}
            sideOffset={6}
            side="right"
            align="center"
          >
            <p className={styles.red}>Emoji usage</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
};

export default ChatControls;
