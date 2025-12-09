import styles from "./post-cards.module.sass";
import cx from "classnames";

//---- ICON
import PinterestIcon from "../../public/icons/post-cards/pinterest.svg";
import PinterestComment from "../../public/icons/post-cards/pinterest-comment.svg";
import PinterestUpload from "../../public/icons/post-cards/pinterest-upload.svg";
import Button from "../button/button";

type Props = {
  className: string;
};
function PinterestPost({ className }: Props) {
  return (
    <div className={cx(styles.postCard, styles.pinterestPost, className)}>
      {/* <div className={styles.platformType}>
        <PinterestIcon />
        <p>Pinterest</p>
      </div> */}
      <div className={styles.postImage}>
        <img
          src="https://e0.pxfuel.com/wallpapers/1016/985/desktop-wallpaper-snow-mountain-night-landscape-minimalist-minimalism.jpg"
          alt="your twitter post"
        />
      </div>
      <div className={styles.flex}>
        <div className={styles.posterMan}>
          <img
            src="https://preview.redd.it/bcyq3rjk2w071.png?auto=webp&s=97c9b873f1b41a7b9ff31331fd92f2e3fafed92f"
            alt="your twitter avatar"
          />
          <div className={styles.nameAndUsername}>
            <h4>Rose</h4>
            <p>453 Followers</p>
          </div>
        </div>
        <Button variant="none" className={styles.followButton}>
          Follow
        </Button>
      </div>
      <div className={styles.postContent}>
        <h1>Lorem ipsum dolor sit amet consectetur</h1>
        <p>
          Lorem ipsum dolor sit amet consectetur. Commodo diam netus cursus
          aliquam faucibus sed quis habitasse. Pretium{" "}
        </p>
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
