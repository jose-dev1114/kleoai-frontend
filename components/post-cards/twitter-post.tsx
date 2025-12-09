import styles from "./post-cards.module.sass";
import cx from "classnames";

//---- icons
import TwitterIcon from "../../public/icons/post-cards/twitter-x.svg";
import HeartIcon from "../../public/icons/post-cards/twitter-heart.svg";
import CommentIcon from "../../public/icons/post-cards/twitter-comment.svg";
import RetweetIcon from "../../public/icons/post-cards/retweet.svg";
import ShareIcon from "../../public/icons/post-cards/twitter-upload.svg";
import AnalyticsIcon from "../../public/icons/post-cards/twitter-analytics.svg";
import SaveIcon from "../../public/icons/post-cards/twitter-save.svg";
import { format } from "date-fns";

const ImgSplit = ({ imgs, height }: { imgs: string[]; height: number }) => {
  const imgCount = imgs.length;

  return (
    <div
      style={{ height: height + "px" }}
      className={cx(styles.imgSplit, styles[`img${imgCount}`])}
    >
      {imgs.map((img, index) => (
        <div
          key={index}
          style={{ backgroundImage: `url(${img})` }}
          className={cx(styles.imgPart, styles[`part${index + 1}`])}
        />
      ))}
    </div>
  );
};

const TwitterStatus = ({ imgs }: { imgs?: string[] }) => {
  return (
    <div className={cx(styles.twitterStatus)}>
      <img
        src="/assets/social-avatar.png"
        className={styles.avatar}
        alt="your twitter avatar"
      />
      <div className={styles.rightContent}>
        <div className={styles.horizontalPosterMan}>
          <h4>BC.Partners</h4>
          <p>@Bc.Partners · Sep 20</p>
        </div>
        <p className={styles.postContentThread}>
          Lorem ipsum dolor sit amet consectetur. Commodo diam netus cursus
          aliquam faucibus sed quis habitasse.
        </p>
        {imgs?.length && <ImgSplit height={106} imgs={imgs} />}
        <div className={styles.postActionsThread}>
          <CommentIcon />
          <RetweetIcon />
          <HeartIcon />
          <AnalyticsIcon />
          <span>
            <ShareIcon />
            <SaveIcon />
          </span>
        </div>
      </div>
    </div>
  );
};

type Props = {
  imgs: string[];
  className: string;
  poster: {
    avatar: string;
    name: string;
    userName?: string;
  };
  date: Date;
  text: string;
};
function TwitterPost({ imgs, className, date, poster, text }: Props) {
  return (
    <div className={cx(styles.postCard, styles.twitterPost, className)}>
      {/* <div className={styles.platformType}>
        <TwitterIcon />
        <p>Twitter/X</p>
      </div> */}
      <div className={styles.posterMan}>
        <img src={poster.avatar} alt="your twitter avatar" />
        <div className={styles.nameAndUsername}>
          <h4>{poster.name}</h4>
          <p>@{poster.userName}</p>
        </div>
      </div>
      <p className={styles.postContent}>{text} </p>
      <div
        style={{ display: !imgs.length ? "none" : undefined }}
        className={styles.postImage}
      >
        {imgs && <ImgSplit height={220} imgs={imgs} />}
      </div>
      <p className={styles.postDate}>
        {format(date, "h:mm a '•' MMM d, yyyy")}
      </p>
      <div className={styles.postActions}>
        <CommentIcon />
        <RetweetIcon />
        <HeartIcon />
        <SaveIcon />
        <ShareIcon />
      </div>
      <div className={styles.threads}>
        <TwitterStatus />
        <TwitterStatus imgs={imgs} />
        <TwitterStatus />
        <TwitterStatus imgs={imgs} />
      </div>
    </div>
  );
}

export default TwitterPost;
