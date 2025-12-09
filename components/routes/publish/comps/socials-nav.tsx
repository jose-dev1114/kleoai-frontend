import LogoRenderer from "@/utils/render-logo";
import styles from "../publish.module.sass";
import { socialBackgrounds } from "../../calendar/calendar-comps/post-popver";
import { SupportedSocialPlatforms } from "@/utils/api.service";
import cx from "classnames";
import { usePublishStore } from "../../../../store";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { toastInfo } from "@/utils/toasters";

const NavSocials = () => {
  const { globalPosts, setGlobalPosts } = usePublishStore();
  const [enabledSocials, setEnabledSocials] = useState<
    Set<SupportedSocialPlatforms>
  >(new Set());

  // Extract the enabled states from globalPosts
  const enabledStates = useMemo(() => {
    const states: Record<SupportedSocialPlatforms, boolean> = {} as Record<
      SupportedSocialPlatforms,
      boolean
    >;
    globalPosts.forEach((post) => {
      Object.entries(post.theSocials).forEach(([socialName, socialData]) => {
        states[socialName as SupportedSocialPlatforms] =
          states[socialName as SupportedSocialPlatforms] || socialData.enabled;
      });
    });
    return states;
  }, [globalPosts]);

  // Update enabledSocials only when enabledStates change
  useEffect(() => {
    const newEnabledSocials = new Set<SupportedSocialPlatforms>(
      Object.keys(enabledStates).filter(
        (socialName) => enabledStates[socialName as SupportedSocialPlatforms]
      ) as SupportedSocialPlatforms[]
    );
    setEnabledSocials(newEnabledSocials);
  }, [enabledStates]);

  const handleClick = (socialName: SupportedSocialPlatforms) => {
    const isEnabled = enabledSocials.has(socialName);

    // Prevent deselecting the last enabled platform
    if (isEnabled && enabledSocials.size === 1) {
      return; // Do nothing if this is the last enabled platform
    }

    // Check if any post has any non-DRAFT social platform
    if (
      globalPosts.some((post) => {
        // Loop through all social platforms in theSocials
        return Object.values(post.theSocials).some((socialData) => {
          // Check if any social platform has a non-DRAFT status
          return socialData?.status !== "DRAFT";
        });
      })
    ) {
      return toastInfo(
        `You cannot ${isEnabled ? "deselect" : "select"} social channels here`,
        `Please select social channels within the individual post`,
        "OK",
        undefined
      );
    }

    // Update globalPosts for the specific socialName
    setGlobalPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (!post.theSocials[socialName]) return post; // Skip if the social doesn't exist
        let nearestEnabledSocial: SupportedSocialPlatforms | undefined;
        if (isEnabled) {
          //@ts-ignore
          for (const social of enabledSocials) {
            if (social !== socialName) {
              nearestEnabledSocial = social as SupportedSocialPlatforms;
              break;
            }
          }
        }
        return {
          ...post,
          currentTab:
            socialName === post.currentTab && isEnabled
              ? nearestEnabledSocial ?? "FACEBOOK"
              : post.currentTab,
          edited: true,
          theSocials: {
            ...post.theSocials,
            [socialName]: {
              ...post.theSocials[socialName],
              enabled: !isEnabled, // Toggle the enabled state
            },
          },
        };
      })
    );

    // Optimistically update the local state
    setEnabledSocials((prevSet) => {
      const newSet = new Set(prevSet);
      if (isEnabled) {
        newSet.delete(socialName);
      } else {
        newSet.add(socialName);
      }
      return newSet;
    });
  };

  const socialNames = useMemo(() => {
    const orderedSocials: SupportedSocialPlatforms[] = [
      "FACEBOOK",
      "INSTAGRAM",
      "X",
      "PINTEREST",
      "LINKEDIN",
      "BUSINESS",
    ];
    return orderedSocials.filter(
      (social) => globalPosts[0]?.theSocials?.[social]
    );
  }, [globalPosts]);

  return (
    <div className={styles.socialTabs}>
      {socialNames.map((socialName) => {
        const isLastEnabled =
          enabledSocials.has(socialName) && enabledSocials.size === 1;

        return (
          <div
            key={socialName}
            onClick={() => !isLastEnabled && handleClick(socialName)} // Disable interaction
            style={{
              backgroundColor: enabledSocials.has(socialName)
                ? socialBackgrounds[socialName]?.background
                : undefined,
              cursor: isLastEnabled ? "not-allowed" : "pointer", // Add visual feedback
              // opacity: isLastEnabled ? 0.6 : 1, // Add visual feedback for disabled state
            }}
            className={cx(styles.eachSocialDiv, {
              [styles.disabled]: isLastEnabled, // Optional: Add a class for further customization
            })}
          >
            {LogoRenderer(socialName, enabledSocials.has(socialName))}
          </div>
        );
      })}
    </div>
  );
};

export default NavSocials;
