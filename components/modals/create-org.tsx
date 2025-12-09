import cx from "classnames";
import { useRouter } from "next/router";
import { useMemo } from "react";
import toast from "react-hot-toast";
import Modal from "react-modal";
import { useModalStore, useUserStore } from "../../store";
import styles from "./modals.module.sass";
import Button from "../button/button";
import { getGapWidth } from "@/utils/gap-width";
import { CreateOrganization, useClerk } from "@clerk/nextjs";
Modal.setAppElement("#__next");
type LogoutModalProps = {} & React.HTMLAttributes<HTMLElement>;

function CreateOrg({ className }: LogoutModalProps) {
  const showCreateOrgModal = useModalStore((state) => state.showCreateOrgModal);
  const setShowModal = useModalStore((state) => state.setShowModal);
  const gap = useMemo(() => getGapWidth("margin"), ["margin"]);

  function closeModal() {
    setShowModal("showCreateOrgModal", false);
    document.body.style.overflow = "initial";
    document.body.style.paddingRight = "0px";
  }
  return (
    <Modal
      isOpen={!!showCreateOrgModal}
      onRequestClose={closeModal}
      contentLabel="CreateOrg modal"
      className={cx(styles.defaultM, styles.noSizes, className)}
      closeTimeoutMS={100}
    >
      <CreateOrganization routing="hash" />
    </Modal>
  );
}

export default CreateOrg;
