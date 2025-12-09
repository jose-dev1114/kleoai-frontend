import { FC } from "react";
import styles from "./index.module.scss";

export const FooterOnBoard: FC = () => {
  return (
    <div className={styles.footer}>
      <div className={styles.title}>&copy; 2024 Kleosi Inc.</div>
      <div className={styles.right}>
        <a
          onClick={(e) => {
            e.preventDefault();
            window.open("support.mykleo.ai");
          }}
        >
          Support
        </a>
        <a
          onClick={(e) => {
            e.preventDefault();
            window.open("/terms");
          }}
        >
          Terms
        </a>
        <a
          onClick={(e) => {
            e.preventDefault();
            window.open("/privacy");
          }}
        >
          Privacy
        </a>
      </div>
    </div>
  );
};
