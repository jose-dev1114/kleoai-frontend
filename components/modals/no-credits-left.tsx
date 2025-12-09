import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useModalStore } from "../../store";
import styles from "./styles/nocredit-left.module.scss";

type NoCreditsLeftModalProps = {
  showNoCreditsLeft: Boolean;
  onGetCredits?: () => void;
} & React.HTMLAttributes<HTMLElement>;

function NoCreditsLeftModal({
  className,
  showNoCreditsLeft,
  onGetCredits,
}: NoCreditsLeftModalProps) {
  const setShowModal = useModalStore((state) => state.setShowModal);

  function closeModal() {
    setShowModal("showNoCreditsLeft", false);
  }

  const handleGetCredits = () => {
    if (onGetCredits) {
      onGetCredits();
    }
    setShowModal("showCreditPacksModal", true);
    closeModal();
  };

  return (
    <Dialog
      open={!!showNoCreditsLeft}
      onOpenChange={(open) => !open && closeModal()}
    >
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className={styles.modalTitle}>No credits left</DialogTitle>
          <DialogDescription className={styles.modalParagraph}>
            You have no credits left on your account. Get add-on credits to continue using the AI features.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <button
            className={styles.getCreditsButton}
            onClick={handleGetCredits}
          >
            Get add-on credits
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default NoCreditsLeftModal;
