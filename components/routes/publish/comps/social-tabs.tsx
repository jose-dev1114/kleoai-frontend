import LogoRenderer from "@/utils/render-logo";
import styles from "../publish.module.sass";
import { socialBackgrounds } from "../../calendar/calendar-comps/post-popver";
import { SupportedSocialPlatforms } from "@/utils/api.service";
import cx from "classnames";
import TrashIcon from "@/icons/trash.svg";
import PlusIcon from "@/icons/plus.svg";
import { TheSocialsType } from "../publish-helpers";
import { useUserStore } from "../../../../store";
import FailedSvg from "@/icons/failed-exc.svg";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Button from "@/components/button/button";
import { useRouter } from "next/router";

type Props = {
  currentTab: SupportedSocialPlatforms | null;
  theSocials: TheSocialsType;
  handleClick: (socialClicked: SupportedSocialPlatforms) => void;
  handleRemoveEnable?: (socialClicked: SupportedSocialPlatforms) => void;
  posted: boolean;
  closeModal?: () => void;
  noTrash?: boolean;
  noneExpand?: boolean;
  isHighIndex?: boolean;
};
const SocialTabs = ({
  currentTab,
  noneExpand,
  posted,
  isHighIndex,
  theSocials,
  closeModal,
  handleClick,
  noTrash,
  handleRemoveEnable,
}: Props) => {
  const router = useRouter();
  const allConnectedSocials = useUserStore(({ globalUser }) =>
    globalUser?.allConnectedSocials?.sort((a, b) => {
      const order = {
        FACEBOOK: 1,
        INSTAGRAM: 2,
        X: 3,
        PINTEREST: 4,
        LINKEDIN: 5,
        BUSINESS: 6,
      };
      return (
        (order[a.socialName] || Infinity) - (order[b.socialName] || Infinity)
      );
    })
  );
  const socialsToShow = posted
    ? (allConnectedSocials || []).filter(
        ({ socialName }) => theSocials?.[socialName]?.enabled
      )
    : allConnectedSocials || [];

  console.log({ socialsToShow, theSocials });
  return (
    <div className={cx(styles.socialTabs, isHighIndex && styles.highIndex)}>
      {socialsToShow.map(({ socialName }) => (
        <div key={socialName} className={styles.eachSocialDivContainer}>
          {!!theSocials?.[socialName] &&
            theSocials?.[socialName]?.status === "FAILED" && (
              <FailedSvg className={styles.failedSvg} />
            )}
          <div
            key={socialName}
            onClick={(e) => {
              const target = e.target as HTMLElement;
              if (
                target.closest(`.${styles.trashIcon}`) || // Check if it is inside the TrashIcon
                target.classList.contains(styles.trashIcon) // Check if the TrashIcon itself
              ) {
                handleRemoveEnable?.(socialName);
                return;
              }
              handleClick(socialName);
            }}
            style={{
              backgroundColor: theSocials?.[socialName]?.enabled
                ? socialBackgrounds[socialName]?.background
                : undefined,
              width:
                currentTab === socialName && !noneExpand
                  ? socialBackgrounds[socialName].width +
                    (noTrash ? 0 : 20) +
                    "px"
                  : undefined,
            }}
            className={cx(
              currentTab === socialName &&
                !noneExpand &&
                styles.activeEachSocial,
              styles.eachSocialDiv
            )}
          >
            {LogoRenderer(socialName, !!theSocials?.[socialName]?.enabled)}
            {currentTab === socialName && !noneExpand && (
              <>
                <p>{socialName.toLowerCase().replace("_", " ")}</p>
                {!noTrash &&
                  (allConnectedSocials || []).filter(
                    ({ socialName }) => theSocials?.[socialName]?.enabled
                  ).length > 1 && <TrashIcon className={styles.trashIcon} />}
              </>
            )}
          </div>
        </div>
      ))}
      {(allConnectedSocials ?? []).length < 6 && !posted && (
        <Tooltip delayDuration={10}>
          <TooltipTrigger>
            <Button
              onClick={() => {
                router.push("/settings/socials");
                closeModal?.();
              }}
              className={styles.addSocial}
              btnCustomSize={[32, 32]}
              variant="none"
              icon={PlusIcon}
            ></Button>
          </TooltipTrigger>
          <TooltipContent
            style={{ zIndex: 999999 }}
            className={"tooltip"}
            sideOffset={5}
            side="top"
          >
            <p>Connect Channel</p>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
};

export default SocialTabs;
