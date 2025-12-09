import React, { useState } from "react";
import styles from "./styles/custom-tab.module.sass";
import LinkIcon from "@/icons/attach-new.svg";
import EditIcon from "@/icons/edit.svg";
import InfoIcon from "@/icons/brand-voice/info.svg";
import FileUploadIcon from "@/icons/file-upload.svg";
import Button from "@/components/button/button";
import UploadButton from "@/components/upload-button/upload-button";
import { toastError } from "@/utils/toasters";
import EditBrandVoiceModal from "./edit-brand-voice";
import InputField from "@/components/input-field/input-field";
import TextArea from "@/components/textarea/textarea";
import { BrandVoice } from "./types";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const CustomTabs = ({
  onCloseModal,
  onAnaliseBrandVoice,
  isBrandVoiceGenerated,
  isBrandVoiceEdit,
  dataFromEdit,
  dataFromAnalise,
  onCreateBrandVoice,
  onUpdateBrandVoice,
}: {
  onCloseModal: () => void;
  onUpdateBrandVoice: (data: BrandVoice) => void;
  onCreateBrandVoice: (data: BrandVoice) => void;
  onAnaliseBrandVoice: (type: string, value: string | File) => void;
  isBrandVoiceGenerated: boolean;
  isBrandVoiceEdit: boolean;
  dataFromEdit?: any;
  dataFromAnalise?: any;
}) => {
  const [isSelected, setIsSelected] = React.useState(0);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [linkWebsite, setLinkWebsite] = useState("");
  const [error, setError] = useState("");
  const textWithoutSpace = text.trim();
  const isDisabled = !linkWebsite && !textWithoutSpace && !file;
  const characterLimit = 700;
  const charCount = characterLimit - textWithoutSpace.length;
  const buttonDisabled =
    isDisabled ||
    error.length > 0 ||
    (text ? textWithoutSpace.length < 240 : false);

  const onClearState = () => {
    setText("");
    setFile(null);
    setLinkWebsite("");
    setError("");
  };
  const handleChange = (e: any) => {
    if (e.target.value.trim().length <= characterLimit) {
      setText(e.target.value);
    }
  };
  const payloadAnalise = () => {
    if (isSelected === 0) {
      return {
        type: "FROM_LINK",
        value: linkWebsite,
      };
    } else if (isSelected === 1) {
      return {
        type: "FROM_DESCRIPTION",
        value: text,
      };
    } else {
      if (file) {
        return {
          type: "FROM_UPLOAD",
          value: file,
        };
      }
    }
  };
  if (isBrandVoiceGenerated) {
    return (
      <EditBrandVoiceModal
        onUpdateBrandVoice={onUpdateBrandVoice}
        onCreateBrandVoice={onCreateBrandVoice}
        buttonType={"generated"}
        data={dataFromAnalise}
      />
    );
  }
  if (isBrandVoiceEdit) {
    return (
      <EditBrandVoiceModal
        onCreateBrandVoice={onCreateBrandVoice}
        onUpdateBrandVoice={onUpdateBrandVoice}
        buttonType={"edit"}
        data={dataFromEdit}
      />
    );
  }

  return (
    <div className={styles.containerAddBrandVoice}>
      <div className={styles.header}>
        <div className={styles.gridContainer}>
          <div className={styles.flexCenter}>
            <h2>Add content to analyze your brand</h2>
          </div>
          <div className={styles.buttonContainer}>
            <div
              className={`${styles.button} ${
                isSelected === 0 ? styles.selected : ""
              }`}
              aria-selected={isSelected === 0 ? "true" : "false"}
              onClick={() => {
                setIsSelected(0);
                onClearState();
              }}
            >
              <LinkIcon />
              Link website
            </div>
            <div
              className={`${styles.specialButton} ${
                isSelected === 1 ? styles.selected : ""
              } ${styles.fixedSizeButton}`}
              aria-selected={isSelected === 1 ? "true" : "false"}
              onClick={() => {
                setIsSelected(1);
                onClearState();
              }}
            >
              <EditIcon /> Write description
            </div>
            <div
              className={`${styles.button} ${
                isSelected === 2 ? styles.selected : ""
              }`}
              aria-selected={isSelected === 2 ? "true" : "false"}
              onClick={() => {
                setIsSelected(2);
                onClearState();
              }}
            >
              <FileUploadIcon /> Upload files
            </div>
          </div>

          {isSelected === 0 && (
            <div className={styles.marginTopAuto}>
              <InputField
                type="text"
                placeholder="Enter your website URL for Kleo to analyze..."
                className={styles.inputField}
                style={{ border: error ? "1px solid #E23636" : "" }}
                onChange={(e) => {
                  const value = e.target.value;
                  setLinkWebsite(value);
                  try {
                    if (
                      !value.match(
                        /^(https?:\/\/)?([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})(\/.*)?$/g
                      )
                    ) {
                      throw new Error("Invalid URL");
                    }
                    setError("");
                  } catch (err) {
                    setError("Please enter a valid URL");
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !buttonDisabled) {
                    const payload = payloadAnalise();
                    if (payload && payload.type && payload.value) {
                      onAnaliseBrandVoice(payload.type, payload.value);
                    }
                  }
                }}
                value={linkWebsite}
              />
              <div className={styles.error}>{error}</div>
            </div>
          )}

          {isSelected === 1 && (
            <div>
              <TextArea
                className={styles.textArea}
                onChange={handleChange}
                value={text}
                placeholder="Enter your description for Kleo to analyze..."
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !buttonDisabled) {
                    const payload = payloadAnalise();
                    if (payload && payload.type && payload.value) {
                      onAnaliseBrandVoice(payload.type, payload.value);
                    }
                  }
                }}
              />
              <div className={styles.textAreaFooter}>
                <span
                  className={styles.minWords}
                  style={{
                    color: `${
                      textWithoutSpace.length <= 240 ? "#E23636" : "black"
                    }`,
                    opacity: `${textWithoutSpace.length >= 240 ? "0" : "1"}`,
                  }}
                >
                  Minimum 240 characters
                </span>
                <div className={styles.charCount}>
                  <span>{charCount}</span>
                </div>
              </div>
            </div>
          )}

          {isSelected === 2 && (
            <>
              <div>
                <UploadButton
                  onClose={() => setFile(null)}
                  onFileSelected={(file) => {
                    setIsLoading(true);
                    setTimeout(() => {
                      setIsLoading(false);
                    }, 500);
                    if (file instanceof File) {
                      const validExtensions = [".txt", ".pdf", ".md"];
                      const fileExtension = file.name
                        .split(".")
                        .pop()
                        ?.toLowerCase();
                      if (
                        !fileExtension ||
                        !validExtensions.includes(`.${fileExtension}`)
                      ) {
                        toastError(
                          "Unsupported file type",
                          "You may only upload .txt, .pdf or .md files"
                        );
                        setIsLoading(false);
                        return;
                      }
                      if (file.size > 20000000) {
                        toastError(
                          "File size too big",
                          "Upload a file below 20 MB"
                        );
                        setIsLoading(false);
                        return;
                      }
                      setFile(file);
                    }
                  }}
                  isLoading={isLoading}
                  file={file}
                  accept=".txt,.pdf,.md"
                >
                  Upload from device
                </UploadButton>
              </div>
              <div>
                <div className={styles.uploadFooter}>
                  <span className={styles.uploadInfo}>
                    Max file size: 20 MB
                  </span>
                  <div>
                    <span className={styles.uploadInfo}>
                      TXT / PDF / Markdown
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className={styles.bottomButtons}>
        <Button
          variant="none"
          className={styles.cancelButton}
          onClick={() => {
            onCloseModal();
          }}
        >
          Cancel
        </Button>
        <div className={styles.infoIconContainer}>
          {isSelected === 0 || isSelected === 2 ? (
            <div>
              <Tooltip delayDuration={10}>
                <TooltipTrigger>
                  <div className={styles.infoIcon}>
                    <InfoIcon />
                  </div>
                </TooltipTrigger>
                <TooltipContent
                  className={`tooltip ${styles.customTabTooltip}`}
                >
                  <div>
                    Note that only the first 10,000 characters of your website
                    will be used for Brand Voice analysis.
                  </div>
                </TooltipContent>
              </Tooltip>
            </div>
          ) : null}
          <Button
            variant="purple"
            className={`${
              buttonDisabled
                ? styles.analyzeButtonDisabled
                : styles.analyzeButton
            }`}
            disabled={buttonDisabled}
            onClick={() => {
              const payload = payloadAnalise();
              if (payload && payload.type && payload.value) {
                onAnaliseBrandVoice(payload.type, payload.value);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !buttonDisabled) {
                const payload = payloadAnalise();
                if (payload && payload.type && payload.value) {
                  onAnaliseBrandVoice(payload.type, payload.value);
                }
              }
            }}
          >
            Analyze for Brand Voice
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CustomTabs;
