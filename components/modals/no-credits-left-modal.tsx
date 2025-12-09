import React from 'react';
import Modal from 'react-modal';
import { useModalStore } from '../../store';
import CrossSvg from '@/icons/cross.svg';
import styles from './styles/no-credits-left-modal.module.scss';

Modal.setAppElement('#__next');

interface NoCreditsLeftModalProps {
  onGetCredits?: () => void;
}

const NoCreditsLeftModal: React.FC<NoCreditsLeftModalProps> = ({
  onGetCredits
}) => {
  const { showNoCreditsLeft, setShowModal } = useModalStore();

  const closeModal = () => {
    setShowModal('showNoCreditsLeft', false);
    document.body.style.overflow = 'initial';
    document.body.style.paddingRight = '0px';
  };

  const handleGetCredits = () => {
    if (onGetCredits) {
      onGetCredits();
    }
    setShowModal("showCreditPacksModal", true);
    closeModal();
  };

  return (
    <Modal
      isOpen={showNoCreditsLeft}
      onRequestClose={closeModal}
      contentLabel="No Credits Left Modal"
      className={styles.noCreditsModal}
      closeTimeoutMS={100}
      overlayClassName={styles.overlayModal}
    >
      <button className={styles.closeButton} onClick={closeModal}>
        <CrossSvg />
      </button>

      <div className={styles.content}>
        <h2 className={styles.title}>No credits left</h2>
        <p className={styles.description}>
          You have no credits left on your account. Get add-on credits to continue using the AI features.
        </p>
        <button className={styles.getCreditsButton} onClick={handleGetCredits}>
          Get add-on credits
        </button>
      </div>
    </Modal>
  );
};

export default NoCreditsLeftModal;
