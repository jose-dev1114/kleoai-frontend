import cx from "classnames";
import { useMemo } from "react";
import Modal from "react-modal";
import { useModalStore } from "../../store";
import styles from "./modals.module.sass";
import { getGapWidth } from "@/utils/gap-width";
import { OrganizationProfile } from "@clerk/nextjs";
Modal.setAppElement("#__next");
type LogoutModalProps = {} & React.HTMLAttributes<HTMLElement>;

function OrgProfile({ className }: LogoutModalProps) {
  const showOrgProfileModal = useModalStore(
    (state) => state.showOrgProfileModal
  );
  const setShowModal = useModalStore((state) => state.setShowModal);
  const gap = useMemo(() => getGapWidth("margin"), ["margin"]);

  function closeModal() {
    setShowModal("showOrgProfileModal", false);
    document.body.style.overflow = "initial";
    document.body.style.paddingRight = "0px";
  }
  return (
    <Modal
      isOpen={!!showOrgProfileModal}
      onRequestClose={closeModal}
      contentLabel="OrgProfile modal"
      className={cx(styles.defaultM, styles.noSizes, className)}
      closeTimeoutMS={100}
    >
      <OrganizationProfile routing="hash" />
    </Modal>
  );
}

export default OrgProfile;
