import React from "react";
import styles from "./unified-cards.module.sass";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore from "swiper";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/swiper-bundle.css";
import { isVideo } from "@/lib/utils";

// Import custom arrow icon
import InstaRightArrow from "../../public/icons/post-cards/insta-right-arrow.svg";

// Initialize Swiper modules
SwiperCore.use([Navigation, Pagination]);

interface InstaSwiperProps {
  imgs: string[];
  variant: string;
}

/**
 * Show and hide navigation arrows based on swiper position
 */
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

const InstaSwiper: React.FC<InstaSwiperProps> = ({ imgs, variant }) => {
  // If no images provided, use a placeholder
  const mediaItems = imgs.length > 0 ? imgs : ["/imgs/image-placeholder.png"];

  return (
    <div className={styles.instaSwiperContainer}>
      <Swiper
        navigation={{
          prevEl: ".custom-prev",
          nextEl: ".custom-next",
        }}
        pagination={{
          el: ".custom-pagination",
          clickable: true,
        }}
        spaceBetween={0}
        slidesPerView={1}
        onInit={showAndHideArrows}
        onSlideChange={showAndHideArrows}
        className={styles.instaSwiper}
      >
        {mediaItems.map((item, index) => (
          <SwiperSlide key={index}>
            {isVideo(item) ? (
              <video controls className={styles.swiperMedia} muted playsInline>
                <source src={item} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : (
              <img
                src={item}
                alt={`Media ${index + 1}`}
                className={styles.swiperMedia}
              />
            )}
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom navigation buttons */}
      <div className={`custom-prev ${styles.customPrev}`}>
        <div className={styles.arrowWrapper}>
          <InstaRightArrow className={styles.leftArrow} />
        </div>
      </div>
      <div className={`custom-next ${styles.customNext}`}>
        <div className={styles.arrowWrapper}>
          <InstaRightArrow />
        </div>
      </div>

      {/* Custom pagination dots */}
      <div className={`custom-pagination ${styles.customPagination}`}></div>
    </div>
  );
};

export default InstaSwiper;
