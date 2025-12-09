import { cx } from "class-variance-authority";
import styles from "../publish.module.sass";
import Xmark from "@/icons/post-cards/fb-x.svg";

const Tag = ({
  hex,
  tagName,
  darkTheme,
  hideRemove,
  id,
  onRemove,
}: {
  hex: string;
  tagName: string;
  id: string;
  darkTheme?: boolean;
  hideRemove?: boolean;
  onRemove: (id: string) => void;
}) => {
  return (
    <div
      onClick={() => onRemove(id)}
      className={cx(
        styles.tag,
        styles.highIndex,
        darkTheme && styles.darkTheme,
        hideRemove && styles.hideRemove
      )}
    >
      <div className={styles.dotContainer}>
        <span style={{ backgroundColor: hex }}></span>
        <Xmark />
      </div>
      <p>{tagName}</p>
    </div>
  );
};
export default Tag;
