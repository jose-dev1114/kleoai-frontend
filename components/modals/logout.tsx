import cx from "classnames";
import { useRouter } from "next/router";
import { useMemo } from "react";
import toast from "react-hot-toast";
import Modal from "react-modal";
import { useModalStore, useUserStore } from "../../store";
import styles from "./modals.module.sass";
import Button from "../button/button";
import { getGapWidth } from "@/utils/gap-width";
import { useClerk } from "@clerk/nextjs";
Modal.setAppElement("#__next");
type LogoutModalProps = {} & React.HTMLAttributes<HTMLElement>;

function LogoutModal({ className }: LogoutModalProps) {
  const router = useRouter();
  const showLogout = useModalStore((state) => state.showLogoutModal);
  const removeGlobalUser = useUserStore((state) => state.removeGlobalUser);
  const setShowModal = useModalStore((state) => state.setShowModal);
  const { signOut } = useClerk();
  const gap = useMemo(() => getGapWidth("margin"), ["margin"]);

  function openModal() {
    setTimeout(() => {
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = gap.gap + "px";
    }, 0);
  }

  const handleLogout = () => {
    removeGlobalUser();
    toast.success("Successfully logged out!");
    closeModal();
    signOut({ redirectUrl: "/sign-in" });
  };

  function closeModal() {
    setShowModal("showLogoutModal", false);
    document.body.style.overflow = "initial";
    document.body.style.paddingRight = "0px";
  }
  return (
    <Modal
      isOpen={!!showLogout}
      onRequestClose={closeModal}
      contentLabel="Logout modal"
      className={cx(styles.defaultM, styles.logoutModal, className)}
      closeTimeoutMS={100}
    >
      <h1>Loggin Out</h1>
      <p>Are you sure you want to Log Out?</p>
      <div className={styles.controls}>
        <Button
          variant="purple"
          onClick={closeModal}
          className={styles.secondary}
        >
          Cancel
        </Button>
        <Button
          variant="grey"
          onClick={handleLogout}
          className={styles.primary}
        >
          Logout
        </Button>
      </div>
    </Modal>
  );
}

export default LogoutModal;
