import { Skeleton } from "@/components/ui/skeleton";
import React, { useEffect, useRef, useState } from "react";
import { usePublishStore } from "../../../store";
import UnifiedCard from "../../unified-card/unified-card";
import styles from "./posts-preview.module.scss";
import { PostDataType } from "@/components/routes/publish/publish-helpers";
import MagicStickIcon from "@/icons/feed/magicStick.svg";
import cx from "classnames";
import secondStyles from "@/components/routes/publish/publish.module.sass";

type Props = {
  theIndex: number;
  eachPostData: PostDataType;
};

const PostsList = ({ eachPostData, theIndex }: Props) => {
  const { theSocials, currentTab } = eachPostData;
  const { postsLoading } = usePublishStore((g) => g);

  const isLoading = false || postsLoading;

  const avatar =
    "data:image/webp;base64,UklGRkYDAABXRUJQVlA4TDkDAAAvRoAREPfCqG0kSS7tuwrB8qd5g2DQto0gVw/gy+D5g/yVgdu2cdjDQbvt/89dGEOSJCgNtpHO/zUIewY9BFsHwFtjLW2sJaC1sZY2AgajjUBa3xJcaef3aWONoA2GNdZwB4M73MFg2GG4g0Fwh/Ej3PEN/ioz7mDgr12GDCbyX2v2MhAhetwLudYQDIrFw+Jhr3XRa91r3WR8SDKCIDjHswbFxY+iKCQIANs2kdQce++h1Md1QKh7zOTuyoZeKDMNeyT2///RZdkfiOj/BACnSu5a8clxFEaNuHn3mIGLOrm52K1tCurplzbrUfNRWZbd/JUlMiiC/TixKGvulsi4CE6/lB1Zs+4Tb3D6ZYH+DAXxy/OMKzuvkJVi54vnIfTJVnmtzOkbSRaL0ydTOg7IatFom9HXAVkuom8TOg7I+mL0ZKC1TQ6KhhroQZKT4lwP0N4nR6ut/tSJcIXqj33dBORssaH7yHfJ4fJNH9fCJQqzHskuOV1u9oiFWxRmXdJdcrx80+Wm5BodagDQx+R87REAkm33ik0AuNlwj0INcEKMq57njXWb9Tzvx7ox2Yb8gAURh7osICLOk/HyK7S3rVhGRJwm88Um3JZsWPUQcYo4/0FL2OAhorfOsqdismAcEb01Yt3JTy2YRURcJl7ZPuZbREScJ+ZaErIVPEQcJe4tC7qv8B1b4q0z1ZIjC2YKiDjBJNvnfNM0h4i4xFPPWj6XR0QjiOits+zlbxtcQ0S0WkDECZYIHgMbaA4RcYkjhrRuBY0gordu7uc76D92rBYQccJckAB8+BzDw8OTXWhueHh4eM3YXg7wEjDYew4AKnSvegMA8OE7t5N3PErXRAyd+tI1mXSBl8AtcQrddcN3SiY94EW6JM6gtz4XDu0kfUAauhPcQN+v266IU9Uf/P/lSJTDgOpEOFG/h4Hzhu+AvAeD7ci3Tr6B0eRYWCbfwHDeEFbVX8G4Og/sEeEzMKq3374llbMUeJOTwAax/6qBW73tCi5fnqVgo3rbLXH48vIZbFVvx4Ew45fCqwRsVslHKEv+ABu1/fPXFKzX7dePv+GurG1tbUn6bnR+86jAWZ2mSWeqgBsA";

  // Adjust the width of the edit with kleo tab based on the index length
  const firstChildRef = useRef<HTMLParagraphElement | null>(null);
  const [width, setWidth] = useState(42);

  useEffect(() => {
    if (firstChildRef.current) {
      setWidth(firstChildRef.current.offsetWidth + 20);
    }
  }, []);

  return (
    <>
      <div key={theIndex} className={styles.previewListContainer}>
        {!isLoading ? (
          <div className={styles.previewCardContainer}>
            <div className={styles.editWithKleo} style={{ width: width }}>
              <div className={styles.editWithKleoInner}>
                <p ref={firstChildRef}>
                  {theIndex + 1} <MagicStickIcon />
                </p>
                <p>
                  <MagicStickIcon /> Edit with Kleo
                </p>
              </div>
            </div>
            <div
              className={cx(
                secondStyles.genPostRowRight,
                currentTab === "X" &&
                  theSocials?.X?.threads &&
                  secondStyles.genPostRowRightX,
                !theSocials[currentTab]?.photos?.length &&
                  !theSocials?.X?.threads?.length &&
                  secondStyles.transparentBg,
                styles.xThreadContainer
              )}
            >
              <UnifiedCard
                content={theSocials[currentTab]?.text.trim() ?? ""}
                date={new Date()}
                threads={
                  currentTab === "X" && theSocials.X?.threads
                    ? theSocials.X.threads
                    : undefined
                }
                isThread={
                  currentTab === "X" && theSocials.X?.threads ? true : false
                }
                username="Kleo"
                googleDates={
                  currentTab === "BUSINESS" &&
                  theSocials.BUSINESS?.startDate &&
                  theSocials.BUSINESS?.endDate
                    ? {
                        from: theSocials.BUSINESS?.startDate,
                        to: theSocials.BUSINESS?.endDate,
                      }
                    : undefined
                }
                title={
                  currentTab === "PINTEREST"
                    ? theSocials.PINTEREST?.title
                    : theSocials.BUSINESS?.title
                }
                imgs={theSocials[currentTab]?.photos ?? []}
                variant={currentTab}
                postType={theSocials?.[currentTab]?.postType}
                avatar={avatar}
              />
            </div>
          </div>
        ) : (
          <div className={styles.socialCardSkeleton}>
            <div className={styles.socialCardSkeletonHeader}>
              <p>{currentTab.toLowerCase()}</p>
            </div>
            <Skeleton
              style={{ height: "24px", width: "24px" }}
              className={styles.avatarSkeleton}
            />
            <div className={styles.textSkeletonContainer}>
              <Skeleton style={{ width: "268px", height: "12px" }} />
              <Skeleton style={{ width: "302px", height: "12px" }} />
            </div>
            <Skeleton className={styles.imageSkeleton} />
          </div>
        )}
      </div>
    </>
  );
};

export default PostsList;
