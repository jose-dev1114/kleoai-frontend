import React from "react";
import styles from "./styles/success-message.module.scss";
import Button from "@/components/button/button";
import CheckCircleIcon from "@/icons/check-circle.svg";
import {
  useBrandVoiceStore,
  useChatStore,
  useModalStore,
} from "../../../store";

interface SuccessMessageProps {
  message: string;
  handleCloseModal: () => void;
}

const SuccessMessage: React.FC<SuccessMessageProps> = ({
  message,
  handleCloseModal,
}) => {
  const { setSelectedBrandVoice, selectedBrandVoice, brandVoices } =
    useBrandVoiceStore();
  const { setShowModal } = useModalStore((state) => state);
  const {
    chatWidth,
    setChatWidth,
    setHistoryMode,
    historyMode,
    initializeFromLocalStorage,
  } = useChatStore();
  const useBrandVoice = () => {
    setShowModal("showCreateBrandVoiceModal", false);
    setTimeout(() => {
      setHistoryMode(false);
      setChatWidth(424);
      setSelectedBrandVoice(brandVoices?.slice().reverse()[0] || null);
    }, 500);
  };
  return (
    <div className={styles.successMessage}>
      <div className={styles.successMessageContent}>
        <div className={styles.wrapper}>
          <div className={styles.successMessageIconText}>
            <CheckCircleIcon />
          </div>
          <div className={styles.textWrapper}>
            <div className={styles.successMessageMessage}>{message}</div>
            <div className={styles.successMessageDescription}>
              You can now use your Brand Voice when generating content with
              Kleo.
            </div>
          </div>
        </div>

        <div className={styles.successMessageButtons}>
          <Button
            className={`${styles.useBrandVoiceBtn} ${styles.successMessageButtonPrimary}`}
            variant={"purple"}
            onClick={useBrandVoice}
          >
            Use Brand Voice
          </Button>
          <Button
            className={styles.cancelButton}
            onClick={() => {
              handleCloseModal();
            }}
            variant={"none"}
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SuccessMessage;
