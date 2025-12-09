import React, { useEffect } from "react";
import Modal from "react-modal";
import styles from "./styles/delete-chat.module.scss"; // Reusing the same styles
import { useModalStore, usePublishStore } from "../../store";
import CrossSvg from "@/icons/cross.svg";
import { Loader2 } from "lucide-react";
import { toastSuccess, toastError } from "@/utils/toasters";
import { Checkbox } from "@/components/ui/checkbox";
import { moveToDraft, SupportedSocialPlatforms } from "@/utils/api.service";

interface MoveToDraftsModalProps {
  onConfirm: () => void;
}

const LOCAL_STORAGE_KEY = "kleo_move_to_drafts_dont_show";

const MoveToDraftsModal: React.FC<MoveToDraftsModalProps> = ({ onConfirm }) => {
  const { showMoveToDraftsModal, setShowModal } = useModalStore((state) => ({
    showMoveToDraftsModal: state.showMoveToDraftsModal,
    setShowModal: state.setShowModal,
  }));
  const { setGlobalPosts } = usePublishStore((state) => ({
    setGlobalPosts: state.setGlobalPosts,
  }));

  const [isProcessing, setIsProcessing] = React.useState(false);
  const [dontShowAgain, setDontShowAgain] = React.useState(false);
  //@ts-ignore
  const { id: clusterId, currentTab } = showMoveToDraftsModal || {};

  useEffect(() => {
    // Reset checkbox state when modal opens
    if (showMoveToDraftsModal) {
      setDontShowAgain(false);
    }
  }, [showMoveToDraftsModal]);

  const closeModal = () => {
    setShowModal("showMoveToDraftsModal", false);
  };

  const handleConfirm = async () => {
    setIsProcessing(true);
    try {
      // Save preference to localStorage if checkbox is checked
      if (dontShowAgain) {
        localStorage.setItem(LOCAL_STORAGE_KEY, "true");
      }

      // Update the post status to draft if we have a cluster ID
      if (clusterId) {
        try {
          await moveToDraft(clusterId);
          setGlobalPosts((prevPosts) =>
            prevPosts.map((post) => {
              if (post.id === clusterId) {
                const updatedSocials: any = { ...post.theSocials };
                Object.keys(updatedSocials).forEach((socialName) => {
                  updatedSocials[socialName] = {
                    ...updatedSocials[socialName],
                    status: "DRAFT",
                  };
                });
                return {
                  ...post,
                  status: "DRAFT",
                  theSocials: updatedSocials,
                };
              }
              return post;
            })
          );
        } catch (error) {}
      }

      await onConfirm();
      closeModal();
      toastSuccess("Post moved to drafts");
    } catch (error) {
      console.error("Error moving post to drafts:", error);
      toastError("Failed to move post to drafts");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal
      isOpen={!!showMoveToDraftsModal}
      onRequestClose={closeModal}
      contentLabel="Move to Drafts Confirmation"
      className={styles.modalContent}
      overlayClassName={styles.modalOverlay}
    >
      <div className={styles.modalHeader}>
        <h2>Move to Drafts?</h2>
        <button className={styles.closebutton} onClick={closeModal}>
          <CrossSvg />
        </button>
      </div>

      <div className={styles.modalBody}>
        <p>
          When you edit a scheduled post, it&apos;ll be moved to{" "}
          <span className={styles.highlight}>Drafts</span>.
        </p>
        <p style={{ marginTop: "8px" }}>
          Don&apos;t forget to hit Schedule again (top right) when you&apos;re done
          editing to get it back on track.
        </p>
      </div>

      <div className={styles.modalFooter}>
        <div
          className={styles.checkboxContainer}
          style={{
            // marginBottom: "15px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <div
            style={{ marginRight: "8px" }}
            onClick={(e) => {
              e.stopPropagation();
              setDontShowAgain(!dontShowAgain);
            }}
          >
            <Checkbox
              isWeird
              checked={dontShowAgain}
              id="dontShowAgain"
              style={
                {
                  // width: "15px",
                  // height: "15px",
                  // borderRadius: "2px",
                  // borderWidth: "2px",
                  // borderColor: "#d1d5db",
                }
              }
            />
          </div>
          <label
            htmlFor="dontShowAgain"
            style={{
              fontSize: "12px",
              color: "#6B7280",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
            onClick={() => setDontShowAgain(!dontShowAgain)}
          >
            Do not show this message again
          </label>
        </div>
        <div className={styles.buttons}>
          <button className={styles.cancelButton} onClick={closeModal}>
            Cancel
          </button>
          <button
            className={styles.deleteButton}
            onClick={handleConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="animate-spin mr-2" size={16} />
                Processing...
              </>
            ) : (
              "Confirm"
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default MoveToDraftsModal;
