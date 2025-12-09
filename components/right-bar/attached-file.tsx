import CloseIcon from "@/icons/close.svg";
import AttachedFileIcon from "@/icons/attached-file.svg";
import styles from "./right-bar.module.sass";
type Props = {
  attachedFile: {
    name: string;
    type: string;
    size: number;
    id: string;
    status: "uploading" | "success" | "error";
    url?: string;
  };
  handleRemoveAttachedFile: (index: number) => void;
  i: any;
  inChat?: boolean;
  noX?: boolean;
};
function truncateAndRemoveExtension(filename: string, maxLength: number) {
  // Remove the file extension
  const nameWithoutExtension = filename.replace(/\.[^/.]+$/, "");

  // Truncate if it exceeds the maxLength
  if (nameWithoutExtension.length > maxLength) {
    return nameWithoutExtension.slice(0, maxLength) + "...";
  }

  return nameWithoutExtension;
}
const AttachedFileElement = ({
  attachedFile,
  handleRemoveAttachedFile,
  i,
  inChat,
  noX,
}: Props) => {
  return (
    <div
      style={
        inChat ? { backgroundColor: "#121723" } : { backgroundColor: "#030712" }
      }
      className={styles.attachedFile}
    >
      {attachedFile.url ? (
        <img
          src={attachedFile.url}
          alt="Preview"
          className={styles.attachedFilePreview}
        />
      ) : (
        <AttachedFileIcon className={styles.attachedFileIcon} />
      )}
      <div className={styles.attachedFileText}>
        <p className={styles.attachedFileName}>
          {truncateAndRemoveExtension(attachedFile.name, 18)}
        </p>
        <p className={styles.attachedFiletype}>{attachedFile.type}</p>
      </div>
      {!noX && (
        <CloseIcon
          onClick={() => handleRemoveAttachedFile(i)}
          className={styles.attachedFileRemoveIcon}
        />
      )}
    </div>
  );
};

export default AttachedFileElement;
