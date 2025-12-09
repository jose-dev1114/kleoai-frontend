import Button from "@/components/button/button";
import styles from "../publish.module.sass";
import InfoIcon from "@/icons/filled-info.svg";
import LogoRenderer from "@/utils/render-logo";
import { SupportedSocialPlatforms } from "@/utils/api.service";
import PlusIcon from "@/icons/plus.svg";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import cx from "classnames";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { useUserStore } from "../../../../store";
import { useRouter } from "next/router";
import { Loader2 } from "lucide-react";
type Props = {
  numberOfDays: number;
  handleCreatePosts: (
    socials: {
      social: SupportedSocialPlatforms;
      enabled: boolean;
    }[]
  ) => void;
  handleClear: () => void;
  newPostsLoading: boolean;
};
const availableSocials: SupportedSocialPlatforms[] = [
  "INSTAGRAM",
  "PINTEREST",
  "X",
  "FACEBOOK",
  "LINKEDIN",
  "BUSINESS",
];

type LinkedSocial = {
  social: SupportedSocialPlatforms;
  avatar: string;
  name: string;
  id: string;
  selected: boolean;
};
const FloatingBar = ({
  numberOfDays,
  handleClear,
  handleCreatePosts,
  newPostsLoading,
}: Props) => {
  const router = useRouter();
  const [linkedSocials, setLinkedSocials] = useState<LinkedSocial[]>([]);
  const allConnectedSocials = useUserStore(
    ({ globalUser }) => globalUser?.allConnectedSocials
  );

  useEffect(() => {
    const mappedSocials = (allConnectedSocials ?? []).map(
      ({ socialName, avatar, id, username, name }) => ({
        id,
        social: socialName,
        avatar: avatar,
        name: name ?? username,
        selected: false,
      })
    );
    
    // Sort the socials by the specified order
    const sortedSocials = mappedSocials.sort((a, b) => {
      const order = {
        FACEBOOK: 1,
        INSTAGRAM: 2,
        X: 3,
        PINTEREST: 4,
        LINKEDIN: 5,
        BUSINESS: 6,
      };
      const orderA = order[a.social as keyof typeof order] || 999;
      const orderB = order[b.social as keyof typeof order] || 999;
      return orderA - orderB;
    });
    
    setLinkedSocials(sortedSocials);
  }, [allConnectedSocials]);

  const handleSelection = (socialName: SupportedSocialPlatforms) => {
    setLinkedSocials((oldState) => {
      const cloned = [...oldState];
      const found = cloned.find(({ social }) => socialName === social);
      if (!found) return cloned;
      found.selected = !found.selected;
      return cloned;
    });
  };
  return (
    <div
      style={numberOfDays ? { bottom: "38px" } : { bottom: "-100px" }}
      className={styles.floatingBar}
    >
      <div className={styles.leftPart}>
        <Button
          onClick={handleClear}
          className={styles.clearBtn}
          variant="default"
        >
          Cancel
        </Button>
        <div className={styles.selectedContainer}>
          <p>
            {numberOfDays} slot{numberOfDays > 1 && "s"} selected
          </p>
          <Tooltip delayDuration={10}>
            <TooltipTrigger>
              <div
                className={cx(
                  styles.eachNavigatoin,
                  styles.upperEachNavigation
                )}
              >
                <InfoIcon style={{ cursor: "pointer" }} />
              </div>
            </TooltipTrigger>
            <TooltipContent className={"tooltip"} sideOffset={5} side="top">
              <p>{"You can only select 30 slots at a time"}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
      <div className={styles.rightPart}>
        <div className={styles.socials}>
          {linkedSocials.map(({ avatar, name, social, selected, id }, i) => (
            <Tooltip key={i} delayDuration={10}>
              <TooltipTrigger>
                <a
                  onClick={() => handleSelection(social)}
                  className={cx(
                    styles.eachSocial,
                    !selected && styles.inactiveSocial
                  )}
                >
                  <img src={avatar} />
                  {LogoRenderer(social, selected)}
                </a>
              </TooltipTrigger>
              <TooltipContent className={"tooltip"} sideOffset={5} side="top">
                <p>{name}</p>
              </TooltipContent>
            </Tooltip>
          ))}
          {linkedSocials.length < 6 && (
            <Tooltip delayDuration={10}>
              <TooltipTrigger>
                <Button
                  onClick={() => router.push("/settings/socials")}
                  className={styles.addSocial}
                  btnCustomSize={[32, 32]}
                  variant="none"
                  icon={PlusIcon}
                ></Button>
              </TooltipTrigger>
              <TooltipContent className={"tooltip"} sideOffset={5} side="top">
                <p>Connect Channel</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
        <Tooltip delayDuration={10}>
          <TooltipTrigger>
            <Button
              disabled={
                !linkedSocials.length ||
                !linkedSocials.some(({ selected }) => selected) ||
                newPostsLoading
              }
              className={styles.createPostBtn}
              icon={newPostsLoading ? Loader2 : PlusIcon}
              iconClassName={
                newPostsLoading ? `${styles.loader} animate-spin` : undefined
              }
              variant="purple"
              onClick={() =>
                handleCreatePosts(
                  linkedSocials.map(({ social, selected }) => ({
                    social,
                    enabled: selected,
                  }))
                )
              }
            >
              Create Posts
            </Button>
          </TooltipTrigger>
          {!linkedSocials.length && (
            <TooltipContent className={"tooltip"} sideOffset={5} side="top">
              <p>Connect a Channel to Post</p>
            </TooltipContent>
          )}
        </Tooltip>
      </div>
    </div>
  );
};

export default FloatingBar;
