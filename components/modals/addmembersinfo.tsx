import React, { useState, useEffect, useMemo } from "react";
import Modal from "react-modal";
import styles from "./styles/delete-chat.module.scss";
import { useModalStore, usePublishStore } from "../../store";
import CrossSvg from "@/icons/cross.svg";
import { toastSuccess, toastError } from "@/utils/toasters";
import { useRouter } from "next/router";
import { deleteChats } from "@/utils/api.service";
import { Loader2 } from "lucide-react";
import { publish, EVENTS } from "@/utils/event-bus";
import { useUserStore } from "../../store";
import { orgById } from "../routes/settings/Organization";
import { Commitment } from "@/utils/api.types";

const AddMembersInfo = () => {
  const { showInviteConfirmation, setShowModal } = useModalStore();
  const { globalUser } = useUserStore();
  const primaryOrg = useMemo(
    () => orgById(globalUser?.primaryOrganization),
    [globalUser]
  );
  const router = useRouter();
  const closeModal = () => {
    setShowModal("showInviteConfirmation", false);
  };
 
  return (
    <Modal
      isOpen={!!showInviteConfirmation}
      onRequestClose={closeModal}
      contentLabel="Invite Confirmation"
      className={styles.modalContent}
      overlayClassName={styles.modalOverlay}
    >
      <div className={styles.modalHeader}>
        <h2>Invite Confirmation</h2>
        <button className={styles.closebutton} onClick={closeModal}>
          <CrossSvg />
        </button>
      </div>

      <div className={styles.modalBody}>
        <p>{}</p>
      </div>

      <div className={styles.modalFooter}>
        <div className={styles.buttons}>
          <button className={styles.deleteButton} onClick={closeModal}>
            Got it
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AddMembersInfo;
