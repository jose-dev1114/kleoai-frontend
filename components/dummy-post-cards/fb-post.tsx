import styles from "./post-cards.module.sass";
import cx from "classnames";
import Temp from "../../public/temp.svg";

type Props = {};

function FbPost({}: Props) {
  return (
    // <div className={cx(styles.postCard, styles.fbPost)}>
    <div
      style={{ borderRadius: "10px", overflow: "hidden" }}
      className={styles.fbPost}
    >
      <Temp style={{ zoom: 1.1 }} />
    </div>
  );
}

export default FbPost;
