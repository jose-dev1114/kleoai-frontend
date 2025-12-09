import { useEffect, useRef, useState } from "react";
import styles from "./right-bar.module.sass";
import Button from "../button/button";
import AttachedFileIcon from "@/icons/attached-file.svg";
import { Skeleton } from "@/components/ui/skeleton";
import SendIcon from "@/icons/send.svg";
import CloseIcon from "@/icons/close.svg";
import { cx } from "class-variance-authority";
import {
  useBrandVoiceStore,
  useModalStore,
  usePublishStore,
  useUserStore,
} from "../../store";
import LoadingContainer from "@/utils/fade-loading";
import AttachedFileElement from "./attached-file";
function truncateAndRemoveExtension(filename: string, maxLength: number) {
  // Remove the file extension
  const nameWithoutExtension = filename.replace(/\.[^/.]+$/, "");

  // Truncate if it exceeds the maxLength
  if (nameWithoutExtension.length > maxLength) {
    return nameWithoutExtension.slice(0, maxLength) + "...";
  }

  return nameWithoutExtension;
}
type Props = {
  onSubmit: (
    promptText: string,
    clearInput: () => void
  ) => Promise<boolean | undefined>;
  ChatControls: React.ReactNode;
  isConvoStart: boolean;
  attachedFiles:
    | {
        name: string;
        type: string;
        size: number;
        id: string;
        status: "uploading" | "success" | "error";
        url?: string;
      }[]
    | null;
  handleRemoveAttachedFile: (index: number) => void;
  handleAddAttachedFile: (file: File) => void;
  disableSendBtn?: boolean;
};

const ProptArea = ({
  onSubmit,
  ChatControls,
  attachedFiles,
  handleRemoveAttachedFile,
  handleAddAttachedFile,
  disableSendBtn,
  isConvoStart,
}: Props) => {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const { overrideTextPrompt, setOverrideTextPrompt } = usePublishStore();
  const { setShowModal } = useModalStore();
  const { globalUser } = useUserStore();
  const { selectedBrandVoice } = useBrandVoiceStore();
  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const content = e.currentTarget.textContent || "";
    setValue(content);
    if (!content) {
      e.currentTarget.innerHTML = "";
      return;
    }

    const lineHeight = parseInt(
      window.getComputedStyle(e.currentTarget).lineHeight
    );
    const maxHeight = lineHeight * 11;

    if (e.currentTarget.scrollHeight > maxHeight) {
      e.currentTarget.style.overflowY = "auto";
    } else {
      e.currentTarget.style.overflowY = "hidden";
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items as any;

    for (const item of items) {
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          // Create a URL for preview
          const url = URL.createObjectURL(file);

          // Create a new file with a meaningful name
          const newFile = new File(
            [file],
            `pasted-image-${Date.now()}.${file.type.split("/")[1]}`,
            {
              type: file.type,
            }
          );

          handleAddAttachedFile(newFile);
        }
        break;
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (newValue.length > 5000) {
      setValue(newValue.slice(0, 5000));
      return;
    }
    setValue(newValue);
  };

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Handle keyboard shortcuts
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!loading && value.trim() && !disableSendBtn) {
        setLoading(true);
        try {
          await onSubmit(value, () => setValue(""));
        } finally {
          setLoading(false);
        }
      }
    } else if (e.key === "Escape") {
      e.currentTarget.blur();
    }
  };

  useEffect(() => {
    if (overrideTextPrompt.text) {
      setValue(overrideTextPrompt.text);
      setOverrideTextPrompt(null);
    }
  }, [overrideTextPrompt.trigger]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [height, setHeight] = useState("auto");

  useEffect(() => {
    if (textareaRef.current) {
      const textarea = textareaRef.current;

      // Temporarily reset to auto to get the correct scrollHeight
      textarea.style.height = "auto";
      const newHeight = textarea.scrollHeight;

      // Apply new height, with a hard cap at 254px
      if (newHeight > 254) {
        textarea.style.height = "254px"; // Lock at max height
        setHeight("254px");
      } else {
        textarea.style.height = `${newHeight}px`; // Adjust dynamically
        setHeight(`${newHeight}px`);
      }
    }
  }, [value]);
  useEffect(() => {
    if (selectedBrandVoice) {
      textareaRef.current?.focus();
    }
  }, [selectedBrandVoice]);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await onSubmit(value, () => {
          setValue("");
        });
      }}
      className={cx(styles.textAreaChat, {
        [styles.focused]: isFocused,
      })}
    >
      <div
        style={{
          marginBottom:
            attachedFiles && attachedFiles.length > 1 ? "16px" : "0",
        }}
        className={styles.attacedfilesContainer}
      >
        {attachedFiles &&
          attachedFiles.map((attachedFile, i) => (
            <LoadingContainer
              isLoading={attachedFile.status === "uploading"}
              key={i}
            >
              <AttachedFileElement
                i={i}
                handleRemoveAttachedFile={handleRemoveAttachedFile}
                attachedFile={attachedFile}
              />
            </LoadingContainer>
          ))}
      </div>

      <textarea
        ref={textareaRef}
        id="promptTextArea"
        style={{
          height,
          overflowY: height === "254px" ? "auto" : "hidden", // Enable scroll only if maxed
        }}
        maxLength={5000}
        value={value}
        placeholder="Prompt Kleo to generate content for your socials. You're the master of your posts!"
        className={styles.promptTextArea}
        onChange={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        disabled={loading || disableSendBtn}
      />
      <div className={styles.controlsContainer}>
        {ChatControls}
        <div className={styles.rightPart}>
          <p className={styles.counter}>{5000 - value.length}</p>
          <Button
            id="sendBtnFullStory"
            className={cx(styles.sendBtn, "sendBtnFullStoryClass")}
            variant="none"
            iconCustomSize={[10.18, 10.18]}
            btnCustomSize={[32, 32]}
            disabled={
              (isConvoStart && value.length < 10) ||
              !value.length ||
              attachedFiles?.some((file) => file.status === "uploading") ||
              disableSendBtn
            }
            icon={SendIcon}
          ></Button>
        </div>
      </div>
    </form>
  );
};

export default ProptArea;
