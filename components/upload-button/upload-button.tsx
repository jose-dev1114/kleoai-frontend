import { useRef, useState, DragEvent } from "react";
import Button from "@/components/button/button";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieJson from "@/lottie/spinner-lottie.json";
import XMarkIcon from "@/icons/x-mark-thin.svg";
import FileIcon from "@/icons/file.svg";
import styles from "./UploadButton.module.sass";

interface UploadButtonProps {
  onFileSelected: (file: File | FileList) => void;
  onClose: () => void;
  accept?: string;
  multiple?: boolean;
  children?: React.ReactNode;
  isLoading: boolean;
  file: File | null;
  [key: string]: any;
}

const UploadButton: React.FC<UploadButtonProps> = ({
  onFileSelected,
  onClose,
  accept = "*/*",
  multiple = false,
  children = "Upload File",
  isLoading,
  file,
  ...props
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      onFileSelected(multiple ? files : files[0]);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (isDragging) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      onFileSelected(multiple ? files : files[0]);
      // Clear the drag data
      event.dataTransfer.clearData();
    }
  };

  const fileType = (type: string) => {
    let fileType = "";
    if (type === "application/pdf") {
      fileType = "PDF";
    }
    if (type === "text/markdown") {
      fileType = "Markdown";
    }
    if (type === "text/plain") {
      fileType = "Text";
    }

    return <span className={styles.fileType}>{fileType}</span>;
  };

  const fileName = (name: string) => {
    const nameWithoutExtension = name.replace(/\.[^/.]+$/, "");
    return nameWithoutExtension.length > 20
      ? nameWithoutExtension.substring(0, 20) + "..."
      : nameWithoutExtension;
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`${styles.uploadButtonContainer} ${
        isDragging ? styles.dragging : ""
      }`}
    >
      {file ? (
        <div className={styles.filePreview}>
          <div className={styles.fileIcon}>
            {isLoading ? (
              <LottieSvg
                lottieJson={LottieJson}
                className={styles.lottieIcon}
                loop
                autoPlay
                color={"#FFFFFF"}
                trigger={true}
              />
            ) : (
              <span className={styles.fileIconSpan}>
                <FileIcon />
              </span>
            )}
          </div>
          <div className={styles.fileInfo}>
            <span className={styles.fileName}>{fileName(file.name)}</span>
            {fileType(file.type)}
          </div>
          <span className={styles.closeIcon} onClick={onClose}>
            <XMarkIcon />
          </span>
        </div>
      ) : (
        <>
          <div className={styles.dragDropText}>Drag and drop a file</div>
          <div className={styles.orText}>
            <span>Or</span>
          </div>
          <Button
            variant="none"
            className={styles.uploadButton}
            onClick={handleButtonClick}
            {...props}
          >
            {children}
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            className={styles.hidden}
            accept={accept}
            multiple={multiple}
            onChange={handleFileChange}
          />
        </>
      )}
    </div>
  );
};

export default UploadButton;
