import styles from "./post-cards.module.sass";
import cx from "classnames";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore from "swiper";
import { Navigation, Pagination, Scrollbar, A11y } from "swiper/modules";
import "swiper/swiper-bundle.css";

//---- icons
import CommentIcon from "../../public/icons/post-cards/insta-comment.svg";
import SmileEmojiIcon from "../../public/icons/post-cards/insta-emoji-smile.svg";
import HeartIcon from "../../public/icons/post-cards/insta-heart.svg";
import InstaLogo from "../../public/icons/post-cards/insta-logo.svg";
import SaveIcon from "../../public/icons/post-cards/insta-save.svg";
import ShareIcon from "../../public/icons/post-cards/insta-share.svg";
import ThreeDotsIcon from "../../public/icons/post-cards/horizontal-dots.svg";
import InstaRightArrow from "../../public/icons/post-cards/insta-right-arrow.svg"; // Custom right arrow icon
import toast from "react-hot-toast";

// Initialize Swiper's Navigation and Pagination modules
SwiperCore.use([Navigation, Pagination]);

type Props = {
  className?: string;
  style?: any;
};

const images = [
  {
    url: "https://img.wallscloud.net/uploads/thumb/2071758811/windows-11-1-63232-1024x576-MM-80.webp",
    alternativeText: "Sweden Photo One",
  },
  {
    url: "https://images8.alphacoders.com/133/1336966.jpeg",
    alternativeText: "Sweden Photo Two",
  },
  {
    url: "https://wallpapercave.com/wp/wp4566581.jpg",
    alternativeText: "Sweden Photo Three",
  },
];

const showAndHideArrows = (swiper: any) => {
  const prevEl = document.querySelector(".custom-prev");
  const nextEl = document.querySelector(".custom-next");
  if (prevEl && nextEl) {
    if (swiper.isBeginning) {
      prevEl.classList.add(styles.hidden);
    } else {
      prevEl.classList.remove(styles.hidden);
    }

    if (swiper.isEnd) {
      nextEl.classList.add(styles.hidden);
    } else {
      nextEl.classList.remove(styles.hidden);
    }
  }
};

function InstaPost({ className, style }: Props) {
  return (
    <div
      className={cx(styles.postCard, styles.instaPost, className)}
      style={style}
    >
      {/* <div className={styles.platformType}>
        <InstaLogo />
        <p>Instagram</p>
      </div> */}
      <div className={styles.posterManRow}>
        <div className={styles.posterMan}>
          <img src="/assets/social-avatar.png" alt="your twitter avatar" />
          <div className={styles.nameAndUsername}>
            <h4>
              BC.Partners <span>• 1d</span>
            </h4>
          </div>
        </div>
        <ThreeDotsIcon />
      </div>
      <div className={styles.postImage}>
        <Swiper
          navigation={{
            prevEl: ".custom-prev", // Custom left arrow element
            nextEl: ".custom-next", // Custom right arrow element
          }}
          pagination={{
            el: ".custom-pagination",
            clickable: true, // Enable clickable dots
          }}
          spaceBetween={0}
          slidesPerView={1}
          onInit={showAndHideArrows}
          onSlideChange={showAndHideArrows}
          onReachEnd={() => console.log("Swiper end reached")}
        >
          {images.map((photo, index) => (
            <SwiperSlide key={index}>
              <img src={photo.url} alt={photo.alternativeText} />
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Custom navigation buttons */}
        <div className="custom-prev">
          <InstaRightArrow className={styles.leftArrow} />
        </div>
        <div className="custom-next">
          <InstaRightArrow />
        </div>

        {/* Custom pagination dots */}
        <div className="custom-pagination"></div>
      </div>

      {/* Actions section */}
      <div className={styles.actions}>
        <div className={styles.leftActions}>
          <HeartIcon />
          <CommentIcon />
          <ShareIcon />
        </div>
        <div className={styles.rightActions}>
          <SaveIcon />
        </div>
      </div>

      <b>432 Likes</b>
      <p className={styles.captions}>
        <label>BC.Partners</label>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla
        consectetur, justo eu ultricies lacinia, magna nunc fringilla mauris,
        eget ultricies nunc odio sit amet nulla. Nulla facilisi. Nullam
        malesuada, nunc nec tempor.
      </p>
      <div className={styles.commentSection}>
        <p>Add a comment...</p>
        <SmileEmojiIcon />
      </div>
    </div>
  );
}

export default InstaPost;
