import styles from "./post-cards.module.sass";
import cx from "classnames";

//---- icons
import GoogleIcon from "../../public/icons/post-cards/google-logo.svg";
import GoogleShare from "../../public/icons/post-cards/google-share.svg";
import ThreeDots from "../../public/icons/post-cards/horizontal-dots.svg";

type Props = {
  className: string;
};

function GooglePost({ className }: Props) {
  return (
    <div className={cx(styles.postCard, styles.googleBusinessPost, className)}>
      {/* <div className={styles.platformType}>
        <GoogleIcon />
        <p>Business</p>
      </div> */}
      <div className={styles.posterManRow}>
        <div className={styles.posterMan}>
          <img src="/assets/social-avatar.png" alt="your twitter avatar" />
          <div className={styles.nameAndUsername}>
            <h4>BC.Partners</h4>
            <p>August 21, 2024</p>
          </div>
        </div>
        <ThreeDots />
      </div>
      <p className={styles.postContent}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla
        consectetur, justo eu ultricies lacinia, magna nunc fringilla mauris,
        eget ultricies nunc odio sit amet nulla. Nulla facilisi. Nullam
        malesuada, nunc nec tempor.
      </p>
      <div className={styles.postImage}>
        <img
          src="https://as1.ftcdn.net/v2/jpg/05/85/86/44/1000_F_585864419_kgIYUcDQ0yiLOCo1aRjeu7kRxndcoitz.jpg"
          alt="your twitter post"
        />
      </div>
      <div className={styles.shareContainer}>
        <GoogleShare />
      </div>
    </div>
  );
}

export default GooglePost;
