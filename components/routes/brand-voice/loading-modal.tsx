import { FC } from "react";
import styles from "./styles/brand-voice-list.module.sass";
import KleoWhiteIcon from "@/imgs/kleo-logo-white.svg";
interface LoadingModalProps {
  isAnalysisLoading?: boolean;
  isGeneratedLoading?: boolean;
}

export const LoadingModal: FC<LoadingModalProps> = ({
  isAnalysisLoading = false,
  isGeneratedLoading = false,
}) => (
  <div className={styles.modalContent}>
    <div className={styles.loaderContainer}>
      <div className="loader">
        <div className="loader_cube loader_cube--color"></div>
        <div className="loader_cube loader_cube--glowing"></div>
      </div>
      <div className={styles.loaderIconWrapper}>
        <KleoWhiteIcon />
      </div>
    </div>
    <div className={styles.loadingText}>
      {isGeneratedLoading
        ? "Generating your Brand Voice..."
        : isAnalysisLoading
        ? "Generating your Brand Voice..."
        : "Updating your Brand Voice..."}
    </div>
  </div>
);
