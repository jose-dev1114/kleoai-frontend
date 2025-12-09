import styles from "./post-cards.module.sass";
import cx from "classnames";

//---- icons
import GoogleIcon from "../../public/icons/post-cards/google-logo.svg";
import GoogleShare from "../../public/icons/post-cards/google-share.svg";
import ThreeDots from "../../public/icons/post-cards/horizontal-dots.svg";
import { format } from "date-fns";

type Props = {
  imgs: string[];
  style?: any;
  className: string;
  poster: {
    avatar: string;
    name: string;
    userName?: string;
  };
  date: Date;
  text: string;
};

function GooglePost({ className, date, imgs, poster, text, style }: Props) {
  return (
    <div className={cx(styles.postCard, styles.googleBusinessPost, className)}>
      {/* <div className={styles.platformType}>
        <GoogleIcon />
        <p>Business</p>
      </div> */}
      <div className={styles.posterManRow}>
        <div className={styles.posterMan}>
          <img src={poster.avatar} alt="your twitter avatar" />
          <div className={styles.nameAndUsername}>
            <h4>{poster.userName}</h4>
            <p>{format(date, "MMMM d, yyyy")}</p>
          </div>
        </div>
        <ThreeDots />
      </div>
      <p className={styles.postContent}>{text}</p>
      <div
        style={{ height: !imgs.length ? "0px" : undefined }}
        className={styles.postImage}
      >
        <div
          className={styles.actualPostPhoto}
          style={{ background: `url(${imgs[0]})` }}
        ></div>
      </div>
      <div className={styles.shareContainer}>
        <GoogleShare />
      </div>
    </div>
  );
}

export default GooglePost;
