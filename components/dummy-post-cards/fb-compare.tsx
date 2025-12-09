import styles from "./post-cards.module.sass";
import cx from "classnames";
//---- icons
import CommentIcon from "../../public/icons/post-cards/fb-comment.svg";
import LikeIcon from "../../public/icons/post-cards/fb-like.svg";
import FbLogo from "../../public/icons/post-cards/fb-logo.svg";
import ReactionsIcon from "../../public/icons/post-cards/fb-reactions.svg";
import SendIcon from "../../public/icons/post-cards/fb-send.svg";
import ShareIcon from "../../public/icons/post-cards/fb-share.svg";
import ThreeDots from "../../public/icons/post-cards/horizontal-dots.svg";
import FbXIcon from "../../public/icons/post-cards/fb-x.svg";
type Props = {
  className: string;
};
interface ImgGridProps {
  imgs: string[];
}

const ImgGrid: React.FC<ImgGridProps> = ({ imgs }) => {
  const maxImages = imgs.length > 4 ? 4 : imgs.length;
  const extraCount = imgs.length > 4 ? imgs.length - 4 : 0;
  return (
    <div className={`${styles.imgGrid} ${styles[`img${maxImages}`]}`}>
      {imgs.slice(0, maxImages).map((img, index) => (
        <div
          key={index}
          className={`${styles.imgPart} ${
            index === 3 && extraCount > 0 ? styles.extraOverlay : ""
          }`}
          style={{ backgroundImage: `url(${img})` }}
        >
          {index === 3 && extraCount > 0 && (
            <div className={styles.extraCount}>+{extraCount}</div>
          )}
        </div>
      ))}
    </div>
  );
};

function FbCompare({ className }: Props) {
  return (
    <div className={cx(styles.postCard, styles.fbPost, className)}>
      {/* <div className={styles.platformType}>
        <FbLogo />
        <p>Facebook</p>
      </div> */}
      <div className={styles.posterManRow}>
        <div className={styles.posterMan}>
          <img src="/assets/social-avatar.png" alt="your twitter avatar" />
          <div className={styles.nameAndUsername}>
            <h4>
              GreenAndy <span className={styles.dot}>•</span>{" "}
              <span className={styles.followBtn}>Follow</span>
            </h4>
            <p>6 August</p>
          </div>
        </div>
        <div className={styles.leftPart}>
          <ThreeDots className={styles.threeDotsSvg} />
          <FbXIcon className={styles.fbIcon} />
        </div>
      </div>
      <p className={styles.postContent}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla
        consectetur, justo eu ultricies.
      </p>
      <div className={styles.postImage}>
        {/*  */}
        <ImgGrid
          imgs={[
            "https://4kwallpapers.com/images/wallpapers/windows-11-dark-mode-blue-stock-official-1920x1080-5630.jpg",
            "https://4kwallpapers.com/images/wallpapers/windows-11-dark-mode-blue-stock-official-1920x1080-5630.jpg",
            "https://4kwallpapers.com/images/wallpapers/windows-11-dark-mode-blue-stock-official-1920x1080-5630.jpg",
            "https://4kwallpapers.com/images/wallpapers/windows-11-dark-mode-blue-stock-official-1920x1080-5630.jpg",
            "https://4kwallpapers.com/images/wallpapers/windows-11-dark-mode-blue-stock-official-1920x1080-5630.jpg",
            "https://4kwallpapers.com/images/wallpapers/windows-11-dark-mode-blue-stock-official-1920x1080-5630.jpg",
            // "https://4kwallpapers.com/images/wallpapers/windows-11-dark-mode-blue-stock-official-1920x1080-5630.jpg",
          ]}
        />
      </div>
      <div className={styles.reactions}>
        <ReactionsIcon />
        <div className={styles.commmentsAndShares}>
          <p>44 Comments</p>
          <p>66 Shares</p>
        </div>
      </div>
      <div className={styles.postActions}>
        <div>
          <LikeIcon />
          <p>Likes</p>
        </div>
        <div>
          <CommentIcon />
          <p>Comments</p>
        </div>
        <div>
          <SendIcon />
          <p>Send</p>
        </div>
        <div>
          <ShareIcon />
          <p>Share</p>
        </div>
      </div>
    </div>
  );
}

export default FbCompare;
