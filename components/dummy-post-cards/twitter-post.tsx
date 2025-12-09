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

type Props = {};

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
        {imgs && <ImgSplit height={106} imgs={imgs} />}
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

function TwitterPost({
  imgs,
  className,
}: {
  imgs: string[];
  className: string;
}) {
  return (
    <div className={cx(styles.postCard, styles.twitterPost, className)}>
      {/* <div className={styles.platformType}>
        <TwitterIcon />
        <p>Twitter/X</p>
      </div> */}
      <div className={styles.posterMan}>
        <img src="/assets/social-avatar.png" alt="your twitter avatar" />
        <div className={styles.nameAndUsername}>
          <h4>{}</h4>
          <p>@Bc.Partners</p>
        </div>
      </div>
      <p className={styles.postContent}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla
        consectetur, justo eu ultricies lacinia, magna nunc fringilla mauris,
        eget ultricies nunc odio sit amet nulla. Nulla facilisi. Nullam
        malesuada, nunc nec tempor.
      </p>
      <div className={styles.postImage}>
        {imgs && <ImgSplit height={213} imgs={imgs} />}
      </div>
      <p className={styles.postDate}>1:45 AM • Sep 20, 2024</p>
      <div className={styles.postActions}>
        <CommentIcon />
        <RetweetIcon />
        <HeartIcon />
        <SaveIcon />
        <ShareIcon />
      </div>
      <div className={styles.threads}>
        <TwitterStatus />
        <TwitterStatus
          imgs={[
            "https://wallpapercave.com/wp/wp4566581.jpg",
            "https://wallpapercave.com/wp/wp4566581.jpg",
          ]}
        />
        <TwitterStatus />
        <TwitterStatus
          imgs={[
            "https://i.pinimg.com/736x/aa/e6/da/aae6dae2d565887a0e9cc4c87f03f435.jpg",
            "https://i.pinimg.com/736x/aa/e6/da/aae6dae2d565887a0e9cc4c87f03f435.jpg",
            "https://i.pinimg.com/736x/aa/e6/da/aae6dae2d565887a0e9cc4c87f03f435.jpg",
          ]}
        />
      </div>
    </div>
  );
}

export default TwitterPost;
