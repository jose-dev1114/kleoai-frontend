import React from "react";
import Modal from "react-modal";
import styles from "./styles/delete-chat.module.scss"; // Reusing the same styles
import { useModalStore } from "../../store";
import CrossSvg from "@/icons/cross.svg";
import { useRouter } from "next/router";

const SocialSettingsModal = () => {
  const { showSocialSettingsModal, setShowModal } = useModalStore((state) => ({
    showSocialSettingsModal: state.showSocialSettingsModal,
    setShowModal: state.setShowModal,
  }));

  const router = useRouter();

  const closeModal = () => {
    setShowModal("showSocialSettingsModal", false);
  };

  const handleGoToSettings = () => {
    closeModal();
    router.push("/settings/socials");
  };

  return (
    <Modal
      isOpen={showSocialSettingsModal}
      onRequestClose={closeModal}
      contentLabel="Social Settings Confirmation"
      className={styles.modalContent}
      overlayClassName={styles.modalOverlay}
    >
      <div className={styles.modalHeader}>
        <h2>Connect your social channels</h2>
        <button className={styles.closebutton} onClick={closeModal}>
          <CrossSvg />
        </button>
      </div>

      <div className={styles.modalBody}>
        <p>
          You need to connect your social media accounts in order to chat with
          Kleo.
        </p>
      </div>

      <div className={styles.modalFooter}>
        <div className={styles.buttons}>
          <button className={styles.cancelButton} onClick={closeModal}>
            Cancel
          </button>
          <button
            className={styles.deleteButton} // Reusing the same style
            onClick={handleGoToSettings}
          >
            Manage channels
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default SocialSettingsModal;
