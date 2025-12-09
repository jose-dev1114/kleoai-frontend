import styles from "./post-cards.module.sass";
import cx from "classnames";

//---- ICON
import PinterestIcon from "../../public/icons/post-cards/pinterest.svg";
import PinterestComment from "../../public/icons/post-cards/pinterest-comment.svg";
import PinterestUpload from "../../public/icons/post-cards/pinterest-upload.svg";
import Button from "../button/button";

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
function PinterestPost({ className, date, imgs, poster, text, style }: Props) {
  return (
    <div className={cx(styles.postCard, styles.pinterestPost, className)}>
      {/* <div className={styles.platformType}>
        <PinterestIcon />
        <p>Pinterest</p>
      </div> */}
      <div
        style={{ height: !imgs.length ? "0px" : undefined }}
        className={styles.postImage}
      >
        <div
          className={styles.actualPostPhoto}
          style={{ background: `url(${imgs[0]})` }}
        ></div>
      </div>
      <div className={styles.flex}>
        <div className={styles.posterMan}>
          <img src={poster.avatar} alt="your pinterest avatar" />
          <div className={styles.nameAndUsername}>
            <h4>{poster.userName}</h4>
            <p>453 Followers</p>
          </div>
        </div>
        <Button variant="none" className={styles.followButton}>
          Follow
        </Button>
      </div>
      <div className={styles.postContent}>
        <h1>Lorem ipsum dolor sit amet consectetur</h1>
        <p>{text}</p>
      </div>
      <div className={styles.postActions}>
        <PinterestComment />
        <Button className={styles.saveBtn} variant="none">
          Save
        </Button>
        <PinterestUpload />
      </div>
    </div>
  );
}

export default PinterestPost;
