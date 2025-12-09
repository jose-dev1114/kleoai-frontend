import cx from "classnames";
import { useRouter } from "next/router";
import { useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import Modal from "react-modal";
import { useModalStore, useUserStore } from "../../store";
import styles from "./modals.module.sass";
import Button from "../button/button";
import { getGapWidth } from "@/utils/gap-width";
import { CreateOrganization, useClerk } from "@clerk/nextjs";

Modal.setAppElement("#__next");

type LogoutModalProps = {
  classNameOverlay: string;
  onCloseModalCallback: () => void;
} & React.HTMLAttributes<HTMLElement>;

function UploadMediaModal({
  className,
  children,
  onCloseModalCallback,
  classNameOverlay,
  ...props
}: LogoutModalProps) {
  const { showUploadMediaModal } = useModalStore((state) => state);
  const setShowModal = useModalStore((state) => state.setShowModal);
  const gap = useMemo(() => getGapWidth("margin"), ["margin"]);

  function closeModal() {
    onCloseModalCallback();
    document.body.style.overflow = "initial";
    document.body.style.paddingRight = "0px";
  }

  return (
    <div {...props}>
      <Modal
        isOpen={!!showUploadMediaModal}
        onRequestClose={closeModal}
        contentLabel="Create Upload Media Modal"
        className={cx(className)}
        closeTimeoutMS={100}
        overlayClassName={classNameOverlay}
      >
        {children}
      </Modal>
    </div>
  );
}

export default UploadMediaModal;
