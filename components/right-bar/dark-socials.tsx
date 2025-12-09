import LogoRenderer from "@/utils/render-logo";
import styles from "./right-bar.module.sass";
import { SupportedSocialPlatforms } from "@/utils/api.service";
import cx from "classnames";
import { usePublishStore, useUserStore } from "../../store";
import { useEffect, useState } from "react";
import SwitchIcon from "@/icons/switch.svg";
import Button from "@/components/button/button";

const socialBackgrounds: {
  [key: string]: {
    width: number;
    innerBackground: string;
    background: string;
    withoutTrashWidth: number;
  };
} = {
  FACEBOOK: {
    width: 87.3,
    withoutTrashWidth: 87,
    background: "#E3E8FE",
    innerBackground: "rgba(71, 100, 246, 0.20)",
  },
  INSTAGRAM: {
    width: 88.59,
    withoutTrashWidth: 2,
    background: "#FFE5E2",
    innerBackground: "rgba(255, 84, 62, 0.20)",
  },
  X: {
    width: 58,
    withoutTrashWidth: 2,
    background: "#D9DADB",
    innerBackground: "rgba(31, 41, 55, 0.20)",
  },
  PINTEREST: {
    width: 55,
    withoutTrashWidth: 2,
    background: "#F7DDDF",
    innerBackground: "rgba(255, 100, 100, 0.20)",
  },
  LINKEDIN: {
    width: 58,
    withoutTrashWidth: 2,
    background: "#D9EAF3",
    innerBackground: "rgba(255, 100, 100, 0.20)",
  },
  BUSINESS: {
    width: 122,
    withoutTrashWidth: 2,
    background: "#E4F3E5",
    innerBackground: "rgba(76, 175, 80, 0.20)",
  },
};

type PostType = "Post" | "Story" | "Reel";

const POST_TYPES: { [key: string]: string[] } = {
  INSTAGRAM: ["Post", "Reel", "Story"],
  FACEBOOK: ["Post", "Reel", "Story"],
  LINKEDIN: ["Post"],
  X: ["Post"],
  PINTEREST: ["Pin"],
  BUSINESS: ["WHATS_NEW", "OFFER", "EVENT"],
};

const DarkSocialTabs = ({
  updatePlatforms,
  platforms,
}: {
  updatePlatforms: (platforms: { [key: string]: string }) => void;
  platforms: { [key: string]: string };
}) => {
  const { globalUser } = useUserStore();
  const [hoveredSocial, setHoveredSocial] =
    useState<SupportedSocialPlatforms | null>(null);

  const handleRotateTypes = (socialName: SupportedSocialPlatforms) => {
    const currentType = platforms[socialName];
    const currentIndex = POST_TYPES[socialName].indexOf(
      currentType as PostType
    );
    const nextIndex = (currentIndex + 1) % POST_TYPES[socialName].length;
    const nextType = POST_TYPES[socialName][nextIndex];

    updatePlatforms({
      ...platforms,
      [socialName]: nextType,
    });
  };
  const [oneItemSelected, setOneItemSelected] = useState(false);
  useEffect(() => {
    if (Object.keys(platforms).length <= 1) setOneItemSelected(true);
    else setOneItemSelected(false);
  }, [platforms]);

  const handleClick = (socialName: SupportedSocialPlatforms) => {
    if (platforms[socialName]) {
      if (oneItemSelected) return;
      const { [socialName]: _, ...restPlatforms } = platforms;
      updatePlatforms(restPlatforms);
    } else {
      updatePlatforms({
        ...platforms,
        [socialName]: POST_TYPES[socialName][0],
      });
    }
  };

  useEffect(() => {
    if (globalUser?.allConnectedSocials) {
      const initialPlatforms: { [key: string]: string } = {};
      globalUser.allConnectedSocials.forEach((social) => {
        initialPlatforms[social.socialName] = POST_TYPES[social.socialName][0];
      });
      updatePlatforms(initialPlatforms);
    }
  }, [globalUser?.allConnectedSocials]);

  // Define the order of social platforms
  const socialOrder = [
    "FACEBOOK",
    "INSTAGRAM",
    "X", // Twitter
    "PINTEREST",
    "LINKEDIN",
    "BUSINESS", // Google Business
  ];

  return (
    <div className={cx(styles.socialTabs, styles.darkSocialTabs)}>
      {globalUser?.allConnectedSocials
        .map((social) => social.socialName)
        .sort((a, b) => {
          // Sort based on the predefined order
          return socialOrder.indexOf(a) - socialOrder.indexOf(b);
        })
        .map((socialName) => {
          return (
            <div
              key={socialName}
              onClick={() => handleClick(socialName)}
              onMouseEnter={() => setHoveredSocial(socialName)}
              onMouseLeave={() => setHoveredSocial(null)}
              style={{
                backgroundColor: platforms[socialName]
                  ? socialBackgrounds[socialName]?.background
                  : undefined,
                width: platforms[socialName]
                  ? hoveredSocial === socialName
                    ? socialBackgrounds[socialName].width + "px"
                    : "46px"
                  : "32px",
              }}
              className={cx(
                styles.eachSocialDiv,
                oneItemSelected &&
                  platforms[socialName] &&
                  styles.disalbedSocial
              )}
            >
              {LogoRenderer(socialName, !!platforms[socialName], true)}
              {platforms[socialName] &&
                (hoveredSocial === socialName ? (
                  <>
                    <span>
                      {platforms[socialName] === "WHATS_NEW"
                        ? "What's new"
                        : platforms[socialName].toLowerCase()}
                    </span>
                    {!["PINTEREST", "LINKEDIN", "X"].includes(socialName) && (
                      <Button
                        style={{
                          background:
                            socialBackgrounds[socialName]?.innerBackground,
                        }}
                        className={styles.switchButton}
                        icon={SwitchIcon}
                        variant="none"
                        btnCustomSize={[20, 20]}
                        iconCustomSize={[16, 16]}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRotateTypes(socialName);
                        }}
                      />
                    )}
                  </>
                ) : (
                  <>
                    <span>{platforms[socialName].charAt(0)}</span>
                  </>
                ))}
            </div>
          );
        })}
    </div>
  );
};

export default DarkSocialTabs;
