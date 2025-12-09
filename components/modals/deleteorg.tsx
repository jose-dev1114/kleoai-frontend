import React, { useState, useEffect, useMemo } from "react";
import Modal from "react-modal";
import styles from "./styles/delete-chat.module.scss";
import { useModalStore, usePublishStore, useUserStore } from "../../store";
import CrossSvg from "@/icons/cross.svg";
import { toastSuccess, toastError } from "@/utils/toasters";
import { useRouter } from "next/router";
import { deleteChats, deleteFreeOrg } from "@/utils/api.service";
import { Loader2 } from "lucide-react";
import { publish, EVENTS } from "@/utils/event-bus";
import classNames from "classnames";
import { orgById } from "../routes/settings/Organization";
import { handleErrorRequest } from "@/utils/error-handler";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";

const DeleteOrgModal = () => {
  const { globalUser } = useUserStore();
  const { showDeleteOrgModal, setShowModal } = useModalStore();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const closeModal = () => {
    setShowModal("showDeleteOrgModal", false);
  };

  const primaryOrg = useMemo(() => {
    if (!globalUser || !globalUser?.primaryOrganization) return null;
    return orgById(globalUser.primaryOrganization);
  }, [globalUser]);

  const handleDelete = async () => {
    try {
      if (!primaryOrg) return;
      setLoading(!loading);
      await deleteFreeOrg();
      toastSuccess("Delete workspace", "Workspace deleted successfully");
      location.reload();
    } catch (error) {
      console.error("Error deleting workspace:", error);
      toastError("Delete workspace", handleErrorRequest(error));
    }
  };

  return (
    <Modal
      isOpen={!!showDeleteOrgModal}
      onRequestClose={closeModal}
      contentLabel="Delete Workspace Confirmation"
      className={styles.modalContent}
      overlayClassName={styles.modalOverlay}
    >
      <div className={styles.modalHeader}>
        <h2>Delete Workspace</h2>
        <button className={styles.closebutton} onClick={closeModal}>
          <CrossSvg />
        </button>
      </div>

      <div className={styles.modalBody}>
        <p>
          You are about to delete this workspace. This action is irreversible
          and will permanently remove all posts and data associated with it.
        </p>
      </div>

      <div className={styles.forminput}>
        <p>
          To confirm, please type the name of the workspace{" "}
           below:<br/><span>{primaryOrg?.name}</span>
        </p>
        
        <div className={styles.right}>
          <input
            type="text"
            placeholder={`You must enter “${
              primaryOrg?.name ?? "--"
            }” to proceed`}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button
            className={classNames(styles.deleteButton, styles.org)}
            onClick={handleDelete}
            disabled={!primaryOrg?.name || name !== primaryOrg?.name || loading}
          >
            {loading ? (
              <LottieSvg
                className={styles.loadingButton}
                color="white"
                autoPlay
                loop
                trigger
                lottieJson={LottieLoadingJson}
              />
            ) : (
              "Delete"
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteOrgModal;
