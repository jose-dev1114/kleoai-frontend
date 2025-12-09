import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import styles from "./styles/delete-chat.module.scss";
import { useChatStore, useModalStore, usePublishStore } from "../../store";
import CrossSvg from "@/icons/cross.svg";
import { toastSuccess, toastError } from "@/utils/toasters";
import { useRouter } from "next/router";
import { deleteChats } from "@/utils/api.service";
import { Loader2 } from "lucide-react";
import { publish, EVENTS } from "@/utils/event-bus";

const DeleteChatModal = () => {
    const { handleTriggerChat } = useChatStore();
  
  const { showDeleteChatModal, setDeleteChatModal } = useModalStore(
    (state) => ({
      showDeleteChatModal: state.showDeleteChatModal,
      setDeleteChatModal: state.setDeleteChatModal,
    })
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const router = useRouter();
  const { genId } = router.query;

  const closeModal = () => {
    setDeleteChatModal(false);
  };

  const handleDeleteChat = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      //handle ALL_CHATS
      if (showDeleteChatModal === "ALL_CHATS") {
        await deleteChats(showDeleteChatModal);
        // If all chats are deleted and user is in a chat, redirect to calendar

        toastSuccess(
          "Chats deleted",
          "All the chats were successfully removed"
        );

        closeModal();

        if (genId) {
          router.push("/calendar");
        }

        setIsDeleting(false);

        handleTriggerChat();
        
        return publish(EVENTS.CHATS_DELETED, showDeleteChatModal);
      }
      //handle multiple chats
      if (showDeleteChatModal && showDeleteChatModal?.length > 0) {
        await deleteChats(showDeleteChatModal);
        console.log("deleted chat", showDeleteChatModal);
        // Check if the current genId is among the deleted chats
        if (
          genId &&
          Array.isArray(showDeleteChatModal) &&
          showDeleteChatModal.includes(genId as string)
        ) {
          router.push("/calendar");
        }
      }
      // Publish event with the deleted chat IDs
      console.log({ showDeleteChatModal });
      if (showDeleteChatModal) {
        console.log("publishing the event");
        publish(EVENTS.CHATS_DELETED, showDeleteChatModal);
      }

      toastSuccess(
        "Chat deleted",
        "The selected chat was successfully removed"
      );
      closeModal();
    } catch (error) {
      console.error("Error deleting chat:", error);
      toastError("Failed to delete chats. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={!!showDeleteChatModal}
      onRequestClose={closeModal}
      contentLabel="Delete Chat Confirmation"
      className={styles.modalContent}
      overlayClassName={styles.modalOverlay}
    >
      <div className={styles.modalHeader}>
        <h2>You&apos;re about to delete your chat</h2>
        <button className={styles.closebutton} onClick={closeModal}>
          <CrossSvg />
        </button>
      </div>

      <div className={styles.modalBody}>
        <p>
          Deleting your chat will remove all{" "}
          <span className={styles.highlight}>drafted</span> and{" "}
          <span className={styles.highlight}>scheduled</span> posts. Any posts
          you&apos;ve already published will not be affected.
        </p>
        {/* {showDeleteChatModal && showDeleteChatModal.length > 0 && (
          <p className={styles.chatIds}>
            Chat IDs to delete:{" "}
            <strong>{showDeleteChatModal.join(", ")}</strong>
          </p>
        )} */}
        <p>Are you sure you want to continue?</p>
      </div>

      <div className={styles.modalFooter}>
        <div className={styles.buttons}>
          <button className={styles.cancelButton} onClick={closeModal}>
            Cancel
          </button>
          <button
            className={styles.deleteButton}
            onClick={handleDeleteChat}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="animate-spin mr-2" size={16} />
                Deleting...
              </>
            ) : (
              "Delete chat"
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteChatModal;
