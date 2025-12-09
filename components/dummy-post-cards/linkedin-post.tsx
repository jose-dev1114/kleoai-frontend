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
type Props = {
  className: string;
};
function LinkedInPost({ className }: Props) {
  return (
    <div className={cx(styles.postCard, styles.linkedInPost, className)}>
      {/* <div className={styles.platformType}>
        <LinkedInIcon />
        <p>LinkedIn</p>
      </div> */}
      <div className={styles.posterManRow}>
        <div className={styles.posterMan}>
          <img src="/assets/social-avatar.png" alt="your twitter avatar" />
          <div className={styles.nameAndUsername}>
            <h4>
              GreenAndy <span>• 3rd+</span>
            </h4>
            <p>Professional goober </p>
            <p>2h</p>
          </div>
        </div>
        <Button className={styles.followBtn} variant="none">
          + Follow{" "}
          <span>
            <ThreeDots />
          </span>
        </Button>
      </div>
      <p className={styles.postContent}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla
        consectetur, justo eu ultricies lacinia, magna nunc fringilla mauris,
        eget ultricies nunc odio sit amet nulla. Nulla facilisi. Nullam
        malesuada, nunc nec tempor.
      </p>
      <div className={styles.postImage}>
        <img
          src="https://images8.alphacoders.com/133/1336966.jpeg"
          alt="your twitter post"
        />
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
