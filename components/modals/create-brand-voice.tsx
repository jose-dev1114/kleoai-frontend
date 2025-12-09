import cx from "classnames";
import Modal from "react-modal";
import { useModalStore, useUserStore } from "../../store";
import { getGapWidth } from "@/utils/gap-width";

Modal.setAppElement("#__next");

type LogoutModalProps = {
  classNameOverlay: string;
} & React.HTMLAttributes<HTMLElement>;

function CreateBrandVoiceModal({
  className,
  children,
  classNameOverlay,
}: LogoutModalProps) {
  const showCreateBrandVoiceModal = useModalStore(
    (state) => state.showCreateBrandVoiceModal
  );
  const setShowModal = useModalStore((state) => state.setShowModal);

  // function closeModal() {
  //   setShowModal("showCreateBrandVoiceModal", false);
  //   document.body.style.overflow = "initial";
  //   document.body.style.paddingRight = "0px";
  // }

  return (
    <Modal
      isOpen={!!showCreateBrandVoiceModal}
      // onRequestClose={closeModal}
      contentLabel="Create brand  Modal"
      className={cx(className)}
      closeTimeoutMS={100}
      overlayClassName={classNameOverlay}
    >
      {children}
    </Modal>
  );
}

export default CreateBrandVoiceModal;
