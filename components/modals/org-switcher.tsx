import cx from "classnames";
import { useMemo } from "react";
import Modal from "react-modal";
import { useModalStore } from "../../store";
import styles from "./modals.module.sass";
import { getGapWidth } from "@/utils/gap-width";
import { OrganizationSwitcher } from "@clerk/nextjs";
Modal.setAppElement("#__next");
type LogoutModalProps = {} & React.HTMLAttributes<HTMLElement>;

function OrgSwitcher({ className }: LogoutModalProps) {
  const showOrgSwitchModal = useModalStore((state) => state.showOrgSwitchModal);
  const setShowModal = useModalStore((state) => state.setShowModal);
  const gap = useMemo(() => getGapWidth("margin"), ["margin"]);

  function closeModal() {
    setShowModal("showOrgSwitchModal", false);
    document.body.style.overflow = "initial";
    document.body.style.paddingRight = "0px";
  }
  return (
    <Modal
      isOpen={!!showOrgSwitchModal}
      onRequestClose={closeModal}
      contentLabel="OrgSwitcher modal"
      className={cx(styles.defaultM, styles.noSizes, className)}
      closeTimeoutMS={100}
    >
      <OrganizationSwitcher />
    </Modal>
  );
}

export default OrgSwitcher;
