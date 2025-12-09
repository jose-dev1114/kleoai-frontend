import React from "react";
import { useUserStore } from "../../../store";
import SocialTabs from "../../routes/publish/comps/social-tabs";
import { PostDataType } from "../../routes/publish/publish-helpers";
import { SupportedSocialPlatforms } from "@/utils/api.service";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ArrowIcon from "@/icons/dropdown-arrow.svg";
import { cn } from "@/lib/utils";
import styles from "./posts-preview.module.scss";
import { Check } from "lucide-react";
import cx from "classnames";
import CrossSvg from "@/icons/cross.svg";
import Button from "@/components/button/button";

type Props = {
  closeModal: () => void;
  setFilter: (filter: string) => void;
  filter: string;
  currentTab: SupportedSocialPlatforms;
  setCurrentTab: (tab: SupportedSocialPlatforms) => void;
};

const PostsPreviewHeader = ({
  closeModal,
  setFilter,
  filter,
  currentTab,
  setCurrentTab,
}: Props) => {
  const { globalUser } = useUserStore((g) => g);

  const statusFilter = ["ALL_POSTS", "DRAFT", "SCHEDULED", "POSTED", "FAILED"];
  const socialTabs: any = {};

  globalUser?.allConnectedSocials.forEach(({ socialName }) => {
    socialTabs[socialName] = {
      enabled: true,
      failedReason: null,
    };
  });

  return (
    <>
      <div className={styles.postsPreviewLeftSide}>
        <h2>Posts Preview</h2>

        {/* Posts Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger
            style={{
              border: "none",
              height: "100%",
              outline: "none",
            }}
          >
            <div className={styles.statusFilterContainer}>
              <p className={styles.statusFilterP}>
                {filter.toLowerCase().replaceAll("_", " ")}
              </p>
              <ArrowIcon />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            style={{
              border: "none",
              outline: "none",
              minWidth: "100px!important",
              width: "114px",
              background: "none",
              padding: 0,
              zIndex: 999999,
              position: "relative",
            }}
            align="end"
          >
            <ul className={styles.moreActions}>
              {statusFilter.map((status) => (
                <DropdownMenuItem
                  style={{}}
                  key={status}
                  onSelect={() => {
                    setFilter(status);
                  }}
                  noStyle
                >
                  <li className={cx(styles.eachAction)}>
                    <span>{status.toLowerCase().replaceAll("_", " ")}</span>
                    {filter === status && <Check className={cn("h-4 w-4")} />}
                  </li>
                </DropdownMenuItem>
              ))}
            </ul>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className={styles.rightPart}>
        {/* Social Tabs */}
        <SocialTabs
          posted={false}
          noTrash={true}
          closeModal={closeModal}
          currentTab={currentTab}
          theSocials={socialTabs}
          handleClick={(socialTab) => {
            setCurrentTab(socialTab);
          }}
        />

        <Button
          variant="none"
          className={styles.closebutton}
          onClick={closeModal}
        >
          <CrossSvg />
        </Button>
      </div>
    </>
  );
};

export default PostsPreviewHeader;
