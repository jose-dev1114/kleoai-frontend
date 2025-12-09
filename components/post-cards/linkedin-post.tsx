import styles from "./post-cards.module.sass";
import cx from "classnames";

//---- icons
import LinkedInIcon from "../../public/icons/post-cards/linkedin.svg";
import CommentIcon from "../../public/icons/post-cards/linkedin-comment.svg";
import LikeIcon from "../../public/icons/post-cards/linkedin-like.svg";
import RepostIcon from "../../public/icons/post-cards/linkedin-repost.svg";
import SendIcon from "../../public/icons/post-cards/linkedin-send.svg";
import Button from "../button/button";
import ThreeDots from "../../public/icons/post-cards/horizontal-dots.svg";
import LikeAndHeart from "../../public/icons/post-cards/linkedin-likeheart.svg";
import { differenceInHours } from "date-fns";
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
function LinkedInPost({ className, date, imgs, poster, text, style }: Props) {
  return (
    <div className={cx(styles.postCard, styles.linkedInPost, className)}>
      {/* <div className={styles.platformType}>
        <LinkedInIcon />
        <p>LinkedIn</p>
      </div> */}
      <div className={styles.posterManRow}>
        <div className={styles.posterMan}>
          <img src={poster.avatar} alt="your twitter avatar" />
          <div className={styles.nameAndUsername}>
            <h4>
              {poster.userName} <span>• 3rd+</span>
            </h4>
            <p>{poster.name}</p>
            <p>{differenceInHours(new Date(), date)}h</p>
          </div>
        </div>
        <Button className={styles.followBtn} variant="none">
          + Follow{" "}
          <span>
            <ThreeDots />
          </span>
        </Button>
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
      <div className={styles.reactions}>
        <LikeAndHeart />
        <p>44 Comments</p>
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
          <RepostIcon />
          <p>Reposts</p>
        </div>
        <div>
          <SendIcon />
          <p>Send</p>
        </div>
      </div>
    </div>
  );
}

export default LinkedInPost;
