import cx from "classnames";
import Modal from "react-modal";
import { useModalStore, useUserStore } from "../../store";
import { getGapWidth } from "@/utils/gap-width";
import styles from "./styles/shortcuts-model.module.scss";
import ArrowUpIcon from "@/icons/arorow-up.svg";
import CrossIcon from "@/icons/cross.svg";
Modal.setAppElement("#__next");

type LogoutModalProps = {
  classNameOverlay: string;
} & React.HTMLAttributes<HTMLElement>;

const shortcuts = [
  {
    iconOne: "⌘",
    iconTwo: "K",
    description: "Open/close Kleo Assistant",
  },
  {
    iconOne: "⌘",
    iconTwo: "P",
    description: "Create new post",
  },
  {
    iconOne: "⌘",
    iconTwo: "S",
    description: "Search where available",
  },
  {
    iconOne: "",
    iconTwo: "Enter",
    description: "Send message",
  },
];
function ShortcutModal({ className }: LogoutModalProps) {
  const showShortcutModal = useModalStore((state) => state.showShortcutsModal);
  const setShowModal = useModalStore((state) => state.setShowModal);
  function closeModal() {
    setShowModal("showShortcutsModal", false);
    document.body.style.overflow = "initial";
    document.body.style.paddingRight = "0px";
  }
  return (
    <Modal
      isOpen={!!showShortcutModal}
      onRequestClose={closeModal}
      contentLabel="Create brand  Modal"
      className={`${cx(className)}   ${styles.shortcutsModal}`}
      closeTimeoutMS={100}
      overlayClassName={styles.overlayModal}
    >
      <div className={styles.shortcutsModalContent}>
        <button
          className={styles.closebutton}
          onClick={() => setShowModal("showShortcutsModal", false)}
        >
          <CrossIcon />
        </button>

        <div className={styles.shortcutsTitle}>Shortcuts</div>
        <div className={styles.shortcutsDescription}>
          Master these shortcuts to save time and work smarter when using Kleo
        </div>
        <div className={styles.shortcutsList}>
          {shortcuts.map((shortcut, index) => (
            <div key={index} className={styles.shortcutsListItem}>
              <div className={styles.shortcutsListItemIcon}>
                {shortcut.iconOne && (
                  <div className={styles.shortcutsListItemIconOne}>
                    {shortcut.iconOne}
                  </div>
                )}
                <div
                  className={`${styles.shortcutsListItemIconTwo} ${
                    index === 3 && styles.iconEnter
                  }`}
                >
                  {shortcut.iconTwo}
                </div>
              </div>
              <div className={styles.shortcutsListItemDescription}>
                {shortcut.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}

export default ShortcutModal;
