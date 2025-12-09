import styles from "./right-bar.module.sass";
import Button from "../button/button";
import SendIcon from "@/icons/send.svg";
import AddPhotoIcon from "@/icons/add-photo.svg";
import RemoveIcon from "@/icons/publish/remove.svg";
import { useEffect } from "react";
import cx from "classnames";
import { ImageType } from "./chat";
import LoadingContainer from "@/utils/fade-loading";
import toast from "react-hot-toast";

type Props = {
  imageLinks: ImageType[];
  handleAddPhoto: (event: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handlePaste: (event: React.ClipboardEvent<HTMLDivElement>) => void;
  ChatControls: React.ReactNode;
  handleRemove: (link: string) => void;
  handleSubmitImage: () => Promise<void>;
  disableSendBtn?: boolean;
};

const ImagePrompt = ({
  imageLinks,
  handleAddPhoto,
  handleRemove,
  handlePaste,
  ChatControls,
  handleSubmitImage,
  disableSendBtn,
}: Props) => {
  useEffect(() => {
    const handlePasteInside = (event: any) => {
      const targetElement = document.getElementById("chatContainer");
      if (!targetElement || !targetElement.contains(event.target)) {
        return;
      }
      handlePaste(event);
    };
    document.addEventListener("paste", handlePasteInside);
    return () => {
      document.removeEventListener("paste", handlePasteInside);
    };
  }, []);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmitImage();
      }}
      id="photoForm"
      className={cx(styles.imagePromptForm)}
      autoFocus
    >
      <div
        className={styles.imagesContainer}
        style={{ display: imageLinks.length ? "grid" : "block" }}
        tabIndex={0}
      >
        {imageLinks.map(({ blobUrl, id, status }) => (
          <LoadingContainer key={id} isLoading={status === "uploading"}>
            <div
              key={blobUrl}
              className={styles.actualImg}
              style={{ backgroundImage: `url(${blobUrl})` }}
            >
              <Button
                onClick={() => handleRemove(blobUrl)}
                className={styles.removeBtn}
                variant="none"
                icon={RemoveIcon}
                btnCustomSize={[16, 16]}
                iconCustomSize={[10, 10]}
              ></Button>
            </div>
          </LoadingContainer>
        ))}
        {imageLinks.length < 15 && (
          <div className={styles.addAPhoto}>
            {imageLinks.length ? (
              <>
                <AddPhotoIcon />
                <input
                  id="photoInput"
                  type="file"
                  className={styles.photoInput}
                  accept="image/*"
                  multiple
                  onChange={handleAddPhoto}
                />
              </>
            ) : (
              <div className={styles.imagePlaceholderContainer}>
                <p>
                  Upload or copy paste your images and we&apos;ll create a post
                  for each image.
                </p>
                <input
                  id="photoInput"
                  type="file"
                  className={styles.photoInput}
                  accept="image/*"
                  multiple
                  onChange={handleAddPhoto}
                />
              </div>
            )}
          </div>
        )}
      </div>
      <div
        style={{ marginTop: imageLinks.length >= 5 ? "12px" : "0" }}
        className={styles.controlsContainer}
      >
        {ChatControls}
        <div className={styles.rightPart}>
          <p className={styles.counter}>20 MB Limit</p>
          <Button
            className={styles.sendBtn}
            variant="none"
            iconCustomSize={[10.18, 10.18]}
            btnCustomSize={[32, 32]}
            disabled={
              !imageLinks.length ||
              imageLinks?.some((file) => file.status === "uploading") ||
              disableSendBtn
            }
            icon={SendIcon}
            type="submit"
          ></Button>
        </div>
      </div>
    </form>
  );
};

export default ImagePrompt;
