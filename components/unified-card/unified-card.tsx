import { SupportedSocialPlatforms } from "@/utils/api.service";
import styles from "./unified-cards.module.sass";
import React, { useEffect, useRef, useState, useMemo } from "react";
import HorizontalDots from "@/icons/horizontal-dots-padding.svg";
import IgRingIcon from "@/icons/unified-cards/instagram-ring.svg";
import { format } from "date-fns";
import LinkedinBottom from "@/icons/unified-cards/lowers/x-lower.svg";
import FbBottom from "@/icons/unified-cards/lowers/fb-lower.svg";
import FbBottomLarge from "@/icons/unified-cards/lowers/fb-lower-large.svg";
import IgBottom from "@/icons/unified-cards/lowers/ig-lower.svg";
import IgBottomLarge from "@/icons/unified-cards/lowers/ig-lower-large.svg";
import ThreadBottom from "@/icons/unified-cards/lowers/thread-lower.svg";
import ThreadBottomLarge from "@/icons/unified-cards/lowers/thread-lower-large.svg";
import LinkedBottomLarge from "@/icons/unified-cards/lowers/linked-lower-large.svg";
import PintControls from "@/icons/unified-cards/lowers/pin-batch.svg";
import GoogleWhatsNewBottom from "@/icons/unified-cards/lowers/google-new.svg";
import GoogleWhatsNewBottomLarge from "@/icons/unified-cards/lowers/google-new-large.svg";
import IgBottomMedium from "@/icons/unified-cards/lowers/medium/ig-m.svg";
import XBottomMedium from "@/icons/unified-cards/lowers/medium/x-m.svg";
import FbBottomMedium from "@/icons/unified-cards/lowers/medium/fb-m.svg";
import InstagramStoryControls from "@/icons/unified-cards/lowers/ig-story-controls.svg";
import FbStoryControls from "@/icons/unified-cards/lowers/fb-story.svg";
import InstagramReelControls from "@/icons/unified-cards/lowers/ig-reel-controls.svg";
import CouponBackground from "@/icons/unified-cards/lowers/google-copuon.svg";
import GlobeIcon from "@/icons/unified-cards/globe.svg";
import cx from "classnames";
import Image from "next/image";
import { Button } from "../ui/button";
import { Share, Share2 } from "lucide-react";
import { isVideo } from "@/lib/utils";
import InstaSwiper from "./insta-swiper";
import { useRouter } from "next/router";

// Loading Image Component with smooth animation
const LoadingImage: React.FC<{
  src: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  onLoad?: () => void;
}> = ({ src, alt, className, style, onLoad }) => {
  const [loadingState, setLoadingState] = useState<'placeholder' | 'skeleton' | 'loaded'>(() => {
    // Always start with placeholder, even for cached images
    return 'placeholder';
  });
  const [hasError, setHasError] = useState(false);
  const router = useRouter();
  const isCalendar = router.pathname === '/calendar';
  useEffect(() => {
    if (!src) {
      setLoadingState('loaded');
      setHasError(true);
      return;
    }

    // Reset states when src changes
    setLoadingState('placeholder');
    setHasError(false);

    // Check if image is already cached
    let isCached = false;
    if (typeof window !== 'undefined') {
      const img = new window.Image();
      img.src = src;
      isCached = img.complete && img.naturalWidth > 0;
    }

    if (isCached) {
      // If cached, show immediately
      setLoadingState('loaded');
    } else {
      // If not cached, show skeleton animation immediately
      setLoadingState('skeleton');
    }
  }, [src]);

  const handleLoad = () => {
    setLoadingState('loaded');
    onLoad?.();
  };

  const handleError = () => {
    setLoadingState('loaded');
    setHasError(true);
  };

  // Add timeout fallback to prevent infinite loading
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      if (loadingState !== 'loaded') {
        setLoadingState('loaded');
        setHasError(true);
      }
    }, 10000); // 10 second fallback timeout

    return () => clearTimeout(fallbackTimer);
  }, [src, loadingState]);

  return (
    <div className={styles.imageContainer} style={{...style, background:`${isCalendar ? 'black' : 'transparent'}`}}>
      {/* Always render the image element to prevent layout shifts */}
      <img
        src={hasError ? "/imgs/image-placeholder.png" : src}
        alt={alt || "Image"}
        className={cx(
          className,
          styles.loadingImage,
          loadingState === 'loaded' && styles.imageLoaded
        )}
        style={{
          opacity: loadingState === 'loaded' ? 1 : 0,
          ...style
        }}
        onLoad={handleLoad}
        onError={handleError}
      />
      
      {/* Overlay states */}
      {loadingState === 'placeholder' && (
        <div className={cx(styles.imagePlaceholder, className)}>
          <div className={styles.placeholderContent}></div>
        </div>
      )}
      
      {loadingState === 'skeleton' && (
        <div className={cx(styles.imageSkeleton, className)}>
          <div className={styles.shimmer}></div>
        </div>
      )}
    </div>
  );
};

// Loading Avatar Component
const LoadingAvatar: React.FC<{
  src: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
}> = ({ src, alt, className, style }) => {
  const [loadingState, setLoadingState] = useState<'placeholder' | 'skeleton' | 'loaded'>(() => {
    // Always start with placeholder, even for cached images
    return 'placeholder';
  });
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!src) {
      setLoadingState('loaded');
      setHasError(true);
      return;
    }

    // Reset states when src changes
    setLoadingState('placeholder');
    setHasError(false);

    // Check if image is already cached
    let isCached = false;
    if (typeof window !== 'undefined') {
      const img = new window.Image();
      img.src = src;
      isCached = img.complete && img.naturalWidth > 0;
    }

    if (isCached) {
      // If cached, show immediately
      setLoadingState('loaded');
    } else {
      // If not cached, show skeleton animation immediately
      setLoadingState('skeleton');
    }
  }, [src]);

  const handleLoad = () => {
    setLoadingState('loaded');
  };

  const handleError = () => {
    setLoadingState('loaded');
    setHasError(true);
  };

  // Add timeout fallback to prevent infinite loading
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      if (loadingState !== 'loaded') {
        setLoadingState('loaded');
        setHasError(true);
      }
    }, 10000); // 10 second fallback timeout

    return () => clearTimeout(fallbackTimer);
  }, [src, loadingState]);

  return (
    <div className={styles.avatarContainer} style={style}>
      {/* Always render the image element to prevent layout shifts */}
      <img
        src={hasError ? "/imgs/image-placeholder.png" : src}
        alt={alt || "Avatar"}
        className={cx(
          className,
          styles.loadingAvatar,
          loadingState === 'loaded' && styles.avatarLoaded
        )}
        style={{
          opacity: loadingState === 'loaded' ? 1 : 0,
          ...style
        }}
        onLoad={handleLoad}
        onError={handleError}
      />
      
      {/* Overlay states */}
      {loadingState === 'placeholder' && (
        <div className={cx(styles.avatarPlaceholder, className)}>
          <div className={styles.placeholderContent}></div>
        </div>
      )}
      
      {loadingState === 'skeleton' && (
        <div className={cx(styles.avatarSkeleton, className)}>
          <div className={styles.shimmer}></div>
        </div>
      )}
    </div>
  );
};
type Props = {
  variant: SupportedSocialPlatforms;
  content: string;
  date: Date;
  username: string;
  imgs?: string[];
  avatar: string;
  postType: "POST" | "REEL" | "STORY" | "EVENT" | "WHATS_NEW" | "OFFER";
  googleDates?: { from: Date; to: Date };
  title?: string;
  couponCode?: string;
  isThread?: boolean;
  buttonText?: string;
  buttonLink?: string;
  threads?: {
    photos: string[];
    text: string;
    height: number;
    active: boolean;
    id: string;
  }[];
  componentSize?: "small" | "large" | "medium";
};

interface PostTextProps {
  platformName: SupportedSocialPlatforms;
  lines: number;
  text: string;
  includeHashtag?: boolean;
  username?: string;
  style?: any;
  hasImage?: boolean;
}

interface ImgGridProps {
  imgs: string[];
  variant: SupportedSocialPlatforms;
}

const gridMapper = {
  X: null,
  FACEBOOK: "345px",
  LINKEDIN: null,
  PINTEREST: null,
  INSTAGRAM: null,
  BUSINESS: null,
};
const ImgGrid: React.FC<ImgGridProps> = ({ imgs, variant }) => {
  const [showLoadingForEmpty, setShowLoadingForEmpty] = useState(true);

  useEffect(() => {
    if (imgs.length === 0) {
      // If no images provided, show loading animation for 1 second
      setShowLoadingForEmpty(true);
      const timer = setTimeout(() => {
        setShowLoadingForEmpty(false);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // If images are provided, immediately hide loading and show images
      setShowLoadingForEmpty(false);
    }
  }, [imgs.length]);

  // Check if we have a video as the first item
  if (imgs.length > 0 && isVideo(imgs[0])) {
    return (
      <div
        style={{
          height: gridMapper[variant] ? gridMapper[variant] : undefined,
        }}
        className={`${styles.imgGrid} ${styles.img1}`}
      >
        <div className={styles.imgPart}>
          <video
            controls
            style={{
              width: "100%",
              height: "100%",
              // objectFit: "cover",
              borderRadius: "inherit",
            }}
          >
            <source type="video/mp4" src={imgs[0]} />
            Your browser does not support the video tag.
          </video>
        </div>
      </div>
    );
  }

  // Handle empty images case with loading animation
  if (imgs.length === 0) {
    if (showLoadingForEmpty) {
      return (
        <div
          style={{
            height: gridMapper[variant] ? gridMapper[variant] : undefined,
          }}
          className={`${styles.imgGrid} ${styles.img1}`}
        >
          <div className={styles.imgPart}>
            <div className={styles.imageContainer}>
              <div className={styles.imageSkeleton}>
                <div className={styles.shimmer}></div>
              </div>
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div
          style={{
            height: gridMapper[variant] ? gridMapper[variant] : undefined,
          }}
          className={`${styles.imgGrid} ${styles.img1}`}
        >
          <div className={styles.imgPart}>
            <LoadingImage
              src="/imgs/image-placeholder.png"
              alt="No image"
              className={styles.gridImage}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                borderRadius: "inherit"
              }}
            />
          </div>
        </div>
      );
    }
  }

  // Regular image grid rendering
  const maxImages = imgs.length > 4 ? 4 : imgs.length;
  const extraCount = imgs.length > 4 ? imgs.length - 4 : 0;
  return (
    <div
      style={
        {
          // height: gridMapper[variant] ? gridMapper[variant] : undefined,
        }
      }
      className={`${styles.imgGrid} ${styles[`img${maxImages}`]}`}
    >
      {imgs.slice(0, maxImages).map((img, index) =>
        isVideo(img) ? (
          <video
            src={img}
            key={index}
            className={`${styles.imgPart} ${
              index === 3 && extraCount > 0 ? styles.extraOverlay : ""
            }`}
            muted
            playsInline
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        ) : (
          <div
            key={index}
            className={`${styles.imgPart} ${
              index === 3 && extraCount > 0 ? styles.extraOverlay : ""
            }`}
          >
            <LoadingImage
              src={img}
              alt={`Image ${index + 1}`}
              className={styles.gridImage}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                borderRadius: "inherit"
              }}
            />
            {index === 3 && extraCount > 0 && (
              <div className={styles.extraCount}>+{extraCount}</div>
            )}
          </div>
        )
      )}
    </div>
  );
};

const PostText: React.FC<PostTextProps> = ({
  platformName,
  lines,
  text,
  username,
  includeHashtag = false,
  style,
  hasImage = false,
}) => {
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  // Calculate the maximum text length once during component initialization
  const maxTextLength = useMemo(() => {
    if (platformName === "BUSINESS") {
      return 280; // Shorter for BUSINESS
    }
    return hasImage ? 180 : 1000; // Different limits based on image presence
  }, [platformName, hasImage]);

  // Truncate text if it exceeds max length, but break at word boundaries
  const processedText = useMemo(() => {
    if (text.length <= maxTextLength) {
      return text;
    }

    // Find the last space before the max length
    const lastSpaceIndex = text.lastIndexOf(" ", maxTextLength);

    // If no space found, use max length, otherwise use last space position
    const breakPoint = lastSpaceIndex > 0 ? lastSpaceIndex : maxTextLength;

    // Add ellipsis to the truncated text to make it look more natural
    return text.substring(0, breakPoint) + "...";
  }, [text, maxTextLength]);

  useEffect(() => {
    const element = textRef.current;
    if (element) {
      setIsTruncated(element.scrollHeight > element.clientHeight);
    }
  }, [processedText, lines]);

  const isBusiness = platformName === "BUSINESS";
  // For Business posts, we always apply truncation regardless of image
  const shouldTruncate = isBusiness || hasImage;
  // For Business posts, use lines directly from the mapper
  const effectiveLines = shouldTruncate
    ? isBusiness
      ? 4
      : Math.max(2, lines)
    : "none";

  const containerStyle: React.CSSProperties = {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    WebkitLineClamp: effectiveLines,
    position: "relative",
    textOverflow: "ellipsis",
    wordBreak: "break-word",
    whiteSpace: "pre-wrap",
    ...style,
  };

  const fadeStyle: React.CSSProperties = {
    position: "absolute",
    bottom: 0,
    transform: "translateX(-100%)",
    left: 0,
    width: "50px",
    height: "100%",
    background: "linear-gradient(to left, white, rgba(255, 255, 255, 0))", // White to transparent fade
    pointerEvents: "none", // Prevents blocking interactions
  };

  const parseTextWithHashtags = (text: string) => {
    const words = text.split(/(\s+)/); // Keep spaces as tokens too

    return words.map((word, index) => {
      if (word.startsWith("https://") || word.startsWith("http://")) {
        return (
          <a
            key={index}
            href={word}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#0077B6" }}
          >
            {word + " "}
          </a>
        );
      }

      if (word.startsWith("#")) {
        return (
          <span key={index} className={styles.hashtag}>
            {word}
          </span>
        );
      }

      // Return space or regular text as a span to avoid HTML collapsing
      return word;
    });
  };

  return (
    <div
      className={cx(
        styles.postText,
        !text.length && styles.textPlaceholder,
        styles["postText_" + platformName]
      )}
      ref={textRef}
      style={containerStyle}
    >
      {username && <span>{username + " "}</span>}
      {processedText.length
        ? parseTextWithHashtags(processedText)
        : "Your preview text goes here!"}
      {isTruncated && shouldTruncate && (
        <span>
          <div style={fadeStyle}></div>
        </span>
      )}
    </div>
  );
};
type Props2 = {
  variant: SupportedSocialPlatforms;
  date: Date;
  avatar: string;
  username: string;
  isThread?: boolean;
};
const UpperCardPart = ({
  variant,
  avatar,
  username,
  date,
  isThread,
}: Props2) => {
  return (
    <div className={cx(styles.row1)}>
      <div
        style={{
          transform:
            variant === "X" && isThread
              ? "translateX(-37px)"
              : "translateX(0px)",
        }}
        className={styles.leftPart}
      >
        <div className={styles.avatarContainer}>
          {variant === "INSTAGRAM" && <IgRingIcon />}
          <LoadingAvatar src={avatar} alt={"user avatar"} />
        </div>
        <div className={styles.usernameContainer}>
          <p className={styles.actualUsername}>{username}</p>
          {["FACEBOOK", "LINKEDIN"].includes(variant) && (
            <div className={styles.dateContainer}>
              <p>{format(date, "MMMM dd, yyyy")}</p>
              {variant === "FACEBOOK" && (
                <>
                  <span className={styles.dot}>•</span>
                  <div className={styles.globeContainer}>
                    <GlobeIcon />
                  </div>
                </>
              )}
            </div>
          )}
          {variant === "X" && <p className={styles.xUsername}>@{username}</p>}
        </div>
      </div>

      <div className={styles.rightPart}>
        <HorizontalDots />
      </div>
    </div>
  );
};
const linesMapper: { [key: string]: number } = {
  X: 1,
  FACEBOOK: 1,
  LINKEDIN: 1,
  PINTEREST: 1,
  INSTAGRAM: 3,
  BUSINESS: 4,
};

const googleBusinessMapper: { [key: string]: number } = {
  WHATS_NEW: 1,
  Event: 1,
  Offer: 1,
};
type VideoProps = {
  username: string;
  content: string;
  file?: string;
  video?: string;
  avatar: string;
  variant: SupportedSocialPlatforms;
  postType: "POST" | "REEL" | "STORY" | "EVENT" | "WHATS_NEW" | "OFFER";
};
const VideoComponent = ({
  avatar,
  content,
  postType,
  username,
  variant,
  file,
  video,
}: VideoProps) => {
  return (
    <div className={styles.videoContainer}>
      <div
        className={styles.actualContentContainer}
        style={
          postType === "STORY" 
            ? { maxWidth: "320px" } 
            : postType === "REEL" 
            ? { maxWidth: "280px" } 
            : {}
        }
      >
        {file ? (
          isVideo(file) ? (
            <video controls>
              <source type="video/mp4" src={file} />
              Your browser does not support the video tag.
            </video>
          ) : (
            <LoadingImage
              src={file}
              alt="Video preview"
              className={styles.videoPreview}
              style={{
                objectFit: "contain",
                width: "100%",
                height: "100%",
              }}
            />
          )
        ) : (
          <LoadingImage
            src={"/imgs/image-placeholder.png"}
            alt="Video preview"
            className={styles.videoPreview}
            style={{
              objectFit: "cover",
              width: "100%",
              height: "100%",
            }}
          />
        )}

        <div className={styles.infoLayer}>
          {postType == "STORY" && (
            <div className={styles.row1}>
              <div className={styles.left}>
                <div className={styles.avatarContainer}>
                  <LoadingAvatar src={avatar} alt={"user avatar"} />
                </div>
                <p>{username}</p>
              </div>
              <HorizontalDots />
            </div>
          )}
          {postType === "STORY" && (
            <div className={styles.bottomPartStory}>
              {variant === "INSTAGRAM" ? (
                <InstagramStoryControls className={styles.igStoryControls} />
              ) : (
                <FbStoryControls className={styles.fbStoryControls} />
              )}
            </div>
          )}
          {postType === "REEL" && (
            <div className={styles.reelContainer}>
              <div className={styles.leftPart}>
                <div className={styles.user}>
                  <div className={styles.avatarContainer}>
                    <LoadingAvatar src={avatar} alt={"user avatar"} />
                  </div>
                  <p>{username}</p>
                </div>
                <PostText
                  lines={2}
                  text={content}
                  platformName={variant}
                  hasImage={true}
                />
              </div>
              <InstagramReelControls />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const PostComponent = (l: Props) => {
  const {
    variant,
    content,
    date,
    username,
    googleDates,
    threads,
    couponCode,
    title,
    postType,
    avatar,
    imgs,
    isThread = false,
    buttonText = "none",
    buttonLink,
    componentSize = "small",
  } = l;
  if (threads && isThread) {
    return (
      <div className={styles.threadContainer}>
       
        <span
          style={{
            left:
              componentSize === "large"
                ? "24px"
                : componentSize === "medium"
                ? "19px"
                : "12px",
          }}
          className={styles.threadPole}
        ></span>
        {threads.map((thread) => (
          <PostComponent
            isThread={true}
            variant={variant}
            content={thread.text}
            date={date}
            username={username}
            postType={postType}
            componentSize={componentSize}
            avatar={avatar}
            key={thread.id}
            imgs={thread.photos}
          />
        ))}
      </div>
    );
  }
  if (
    (variant === "INSTAGRAM" && ["STORY", "REEL"].includes(postType)) ||
    (variant === "FACEBOOK" && postType === "STORY")
  )
    return (
      <VideoComponent
        avatar={avatar}
        content={content}
        postType={postType}
        username={username}
        file={imgs?.[0]}
        variant={variant}
      />
    );
  else {
    return (
      <div
        style={{
          maxWidth:
            componentSize === "large"
              ? "468px"
              : componentSize === "medium"
              ? "410px"
              : "345px",
          // height: variant === "X" ? "auto" : "fit-content",
          // width:
          //   componentSize === "large"
          //     ? "468px"
          //     : componentSize === "medium"
          //     ? "410px"
          //     : "345px",
          // overflowY: componentSize === "large" ? "auto" : "visible",
          overflowX: isThread ? "visible" : "hidden",
          // maxHeight:
          //   componentSize === "large"
          //     ? "470px"
          //     : componentSize === "medium"
          //     ? "474px"
          //     : "460px",
        }}
        className={cx(
          styles.unifiedPost,
          styles["post_" + variant],
          isThread && styles.threadPost
        )}
      >
        
        <div className={styles.upperPart}>
          {!["BUSINESS", "PINTEREST"].includes(variant) && (
            <UpperCardPart
              variant={variant}
              avatar={avatar}
              date={date}
              username={username}
              isThread={isThread}
            />
          )}
          {!["INSTAGRAM", "BUSINESS", "PINTEREST"].includes(variant) && (
            <PostText
              lines={linesMapper[variant]}
              text={content}
              platformName={variant}
              hasImage={imgs && imgs.length > 0}
            />
          )}
          {imgs && imgs.length ? (
            variant === "INSTAGRAM" &&
            imgs.length > 1 &&
            !imgs.some((img) => isVideo(img)) ? (
              <InstaSwiper variant={variant} imgs={imgs} />
            ) : (
              <ImgGrid variant={variant} imgs={imgs} />
            )
          ) : ["INSTAGRAM", "PINTEREST"].includes(variant) ? (
            variant === "INSTAGRAM" ? (
              <ImgGrid
                variant={variant}
                imgs={["/imgs/image-placeholder.png"]}
              />
            ) : (
              <ImgGrid
                variant={variant}
                imgs={["/imgs/image-placeholder.png"]}
              />
            )
          ) : (
            <></>
          )}
          {variant === "FACEBOOK" &&
            (componentSize === "large" ? (
              <FbBottomLarge />
            ) : componentSize === "medium" ? (
              <FbBottomMedium />
            ) : (
              <FbBottom />
            ))}
          {variant === "X" &&
            (isThread ? (
              <ThreadBottom />
            ) : componentSize === "large" ? (
              <ThreadBottomLarge />
            ) : componentSize === "medium" ? (
              <XBottomMedium />
            ) : (
              <LinkedinBottom />
            ))}
          {variant === "LINKEDIN" &&
            (componentSize === "large" ? (
              <LinkedBottomLarge />
            ) : componentSize === "medium" ? (
              <LinkedBottomLarge />
            ) : (
              <LinkedinBottom />
            ))}
          {variant === "INSTAGRAM" &&
            (componentSize === "large" ? (
              <IgBottomLarge />
            ) : componentSize === "medium" ? (
              <IgBottomMedium />
            ) : (
              <IgBottom />
            ))}
          {variant === "PINTEREST" && (
            <div className={styles.pint}>
              <div className={styles.row1}>
                <div className={styles.left}>
                  {/* <LoadingAvatar src={avatar} alt={"user avatar"} /> */}
                  <p>{username}</p>
                </div>
                <PintControls />
              </div>
              <h2>{title && title.length ? title : "Title"}</h2>
            </div>
          )}
          {variant === "BUSINESS" && (
            <>
              {imgs && imgs.length ? (
                <div className={styles.dateShadow}>
                  <p>{format(date, "MMMM dd, yyyy")}</p>
                </div>
              ) : (
                <></>
              )}
              {["EVENT", "OFFER"].includes(postType) && (
                <div
                  className={cx(
                    styles.googleInfo,
                    postType === "EVENT" ? styles.eventDate : styles.offerDate
                  )}
                >
                  <p className={styles.title}>
                    {title && title.length ? title : "Title"}
                  </p>
                  {googleDates && (
                    <p className={cx(styles.date)}>
                      {format(googleDates.from, "MMM d, h:mma") +
                        " - " +
                        format(googleDates.to, "MMM d, h:mma")}
                    </p>
                  )}
                </div>
              )}
            </>
          )}
          {variant === "INSTAGRAM" && (
            <div style={componentSize !== "large" ? { minHeight: "57px" } : {}}>
              <PostText
                platformName={variant}
                username={username}
                includeHashtag
                lines={linesMapper[variant]}
                text={content}
                style={{
                  marginTop: "10px",
                }}
                hasImage={true}
              />
            </div>
          )}
          {["BUSINESS", "PINTEREST"].includes(variant) && (
            <PostText
              platformName={variant}
              username={variant === "INSTAGRAM" ? username : undefined}
              includeHashtag={variant === "INSTAGRAM"}
              lines={
                variant === "BUSINESS"
                  ? googleBusinessMapper[postType]
                  : linesMapper[variant]
              }
              text={content}
              style={{
                marginTop: postType === "OFFER" ? "5px" : "10px",
              }}
              hasImage={true}
            />
          )}

          {variant === "BUSINESS" && postType === "OFFER" ? (
            <>
              <div className={styles.couponContainer}>
                <CouponBackground />
                <p>Show this code at the store</p>
                <h1>{couponCode}</h1>
                <p>
                  Valid {format(googleDates?.from as Date, "MM/dd yyyy")} -{" "}
                  {format(googleDates?.to as Date, "MM/dd yyyy")}
                </p>
              </div>
              <div className={styles.lastRow}>
                <p className={styles.redeem}>Redeem Online</p>
                <p className={styles.terms}>Terms and Conditions</p>
              </div>
            </>
          ) : (
            variant === "BUSINESS" && (
              <div
                // className={styles.eventBottomSvg}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0 12px",
                  marginBottom: "1em",
                }}
              >
                <Button
                  size="sm"
                  className="min-w-[55px] h-[23px] p-0 px-2 text-[10px] bg-[#1A73E8] hover:bg-[#1558b3] rounded-sm whitespace-nowrap"
                  onClick={() =>
                    buttonLink && window.open(buttonLink, "_blank")
                  }
                  style={{
                    cursor: buttonLink ? "pointer" : "default",
                    opacity:
                      buttonText === "Event" ||
                      buttonText.toLowerCase() === "none"
                        ? 0
                        : 1,
                  }}
                >
                  {buttonText}
                </Button>
                <div
                  style={{
                    transform:
                      componentSize === "large" ? "scale(1.1)" : "scale(1)",
                  }}
                  className="rounded-full bg-[#1A73E8] flex items-center justify-center p-2 w-6 h-6"
                >
                  <Share2 className="text-white" />
                </div>
              </div>
            )
          )}
        </div>
      </div>
    );
  }
};

export default PostComponent;
