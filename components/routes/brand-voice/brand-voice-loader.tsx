import React from "react";
import styles from "./styles/brand-voice-list.module.sass";
import KleoWhiteIcon from "@/imgs/kleo-logo-white.svg";

interface BrandVoiceLoaderProps {
  mode: "edit" | "create" | "done" | "generated" | "isGenerating" | null;
}

const BrandVoiceLoader: React.FC<BrandVoiceLoaderProps> = ({ mode }) => {
  return (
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
        {mode === "isGenerating"
          ? "Generating your Brand Voice..."
          : "Finalizing your Brand Voice..."}
      </div>
    </div>
  );
};

export default BrandVoiceLoader;
