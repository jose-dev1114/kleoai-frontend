import cx from "classnames";
import { useMemo } from "react";
import Modal from "react-modal";
import { useModalStore } from "../../store";
import styles from "./modals.module.sass";
import { getGapWidth } from "@/utils/gap-width";
import { OrganizationList } from "@clerk/nextjs";
Modal.setAppElement("#__next");
type LogoutModalProps = {} & React.HTMLAttributes<HTMLElement>;

function OrgList({ className }: LogoutModalProps) {
  const showOrgListModal = useModalStore((state) => state.showOrgListModal);
  const setShowModal = useModalStore((state) => state.setShowModal);
  const gap = useMemo(() => getGapWidth("margin"), ["margin"]);

  function closeModal() {
    setShowModal("showOrgListModal", false);
    document.body.style.overflow = "initial";
    document.body.style.paddingRight = "0px";
  }
  return (
    <Modal
      isOpen={!!showOrgListModal}
      onRequestClose={closeModal}
      contentLabel="OrgList modal"
      className={cx(styles.defaultM, styles.noSizes, className)}
      closeTimeoutMS={100}
    >
      <OrganizationList />
    </Modal>
  );
}

export default OrgList;
