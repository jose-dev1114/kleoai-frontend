import styles from "@/components/routes/publish/publish.module.sass";
import SocialTabs from "./social-tabs";
import Button from "@/components/button/button";
import EyeSvg from "@/icons/eye.svg";
import MinSvg from "@/icons/minimize.svg";
import ExpandSvg from "@/icons/expand.svg";
import ChevronDown from "@/icons/dropdown-arrow.svg";
import cx from "classnames";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { TheSocialsType } from "../publish-helpers";
import CampaignDropdown from "./campaign";
import NavSocials from "./socials-nav";
import { useEffect, useState } from "react";
import { useModalStore, usePublishStore } from "../../../../store";
import { Loader2 } from "lucide-react";

interface Props {
  handleScheduleClick: (postNow: boolean) => void;
  publishing: boolean;
  selectedCampaignId: string;
  setSelectedCampaignId: (id: string) => void;
  isGeneratingImages?: boolean;
}

function PublishNavbar({
  handleScheduleClick,
  publishing,
  selectedCampaignId,
  setSelectedCampaignId,
  isGeneratingImages = false,
}: Props) {
  const [allCollapsed, setAllCollapsed] = useState(true);
  const { globalPosts, setGlobalPosts, saveLoading } = usePublishStore();

  useEffect(() => {
    setAllCollapsed(globalPosts.every((post) => post.isCollapsed));
  }, [globalPosts]);

  const collapseAll = () => {
    setGlobalPosts((posts) =>
      posts.map((post) => ({ ...post, isCollapsed: true }))
    );
  };

  const expandAll = () => {
    setGlobalPosts((posts) =>
      posts.map((post) => ({ ...post, isCollapsed: false }))
    );
  };

  const toggleAll = () => {
    if (allCollapsed) {
      expandAll();
    } else {
      collapseAll();
    }
  };

  const { setShowModal } = useModalStore((state) => ({
    setShowModal: state.setShowModal,
  }));

  const isSinglePost =
    globalPosts.filter(({ status }) => status !== "POSTED").length === 1;
  const allPosted = globalPosts.every(
    ({ status }) => status === "POSTED" || status === "SCHEDULED"
  );

  return (
    <div className={styles.publishNavbar}>
      <div className={styles.container}>
        <div className={styles.leftPart}>
          <NavSocials />
          <CampaignDropdown
            selectedCampaignId={selectedCampaignId}
            onSelectCampaign={(id) => {
              setSelectedCampaignId(id);
            }}
          />
        </div>
        <div className={styles.rightPart}>
          <Tooltip delayDuration={10}>
            <TooltipTrigger>
              <Button
                className={styles.minAndEyeBtns}
                iconCustomSize={[32, 32]}
                btnCustomSize={[32, 32]}
                variant="none"
                icon={allCollapsed ? ExpandSvg : MinSvg}
                onClick={toggleAll}
              ></Button>
            </TooltipTrigger>
            <TooltipContent className={"tooltip"} sideOffset={4} side="bottom">
              <p> {allCollapsed ? "Expand All" : "Collapse All"}</p>
            </TooltipContent>
          </Tooltip>
          {/* <Tooltip delayDuration={10}>
            <TooltipTrigger>
              <Button
                className={styles.minAndEyeBtns}
                iconCustomSize={[32, 32]}
                btnCustomSize={[32, 32]}
                variant="none"
                icon={EyeSvg}
                onClick={() => setShowModal("showPostsPreviewModal", true)}
              ></Button>
            </TooltipTrigger>
            <TooltipContent className={"tooltip"} sideOffset={4} side="bottom">
              <p>Preview</p>
            </TooltipContent>
          </Tooltip> */}

          <div
            style={
              !isSinglePost || publishing
                ? { padding: "0 1em" }
                : { padding: 0 }
            }
            className={cx(
              styles.buttonWithDropdown,
              (publishing || allPosted || saveLoading || isGeneratingImages) &&
                styles.disabledButtonWithDropdown
            )}
          >
            {(publishing || isGeneratingImages) && (
              <Loader2 style={{ height: "16px" }} className="animate-spin" />
            )}
            <button
              disabled={publishing || allPosted || saveLoading || isGeneratingImages}
              style={{
                padding: publishing ? "0 4px 0 5px " : "0 14px",
                minWidth: "82px",
              }}
              onClick={() => handleScheduleClick(false)}
            >
              {saveLoading ? "Saving..." : isGeneratingImages ? "Generating..." : "Schedule"}
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger
                style={{
                  padding: 0,
                  margin: 0,
                  border: "none",
                  height: "100%",
                  outline: "none",
                }}
              >
                {isSinglePost && !publishing && !isGeneratingImages && (
                  <div className={styles.btnDropdownTrigger}>
                    <span></span>
                    <ChevronDown />
                  </div>
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent
                style={{
                  padding: 0,
                  border: "none",
                  outline: "none",
                  minWidth: "100px!important",
                  width: "118.66px",
                }}
                align="end"
              >
                <DropdownMenuItem
                  style={{
                    padding: 0,
                    minWidth: "118.66px!important",
                    maxWidth: "118.66px!important",
                  }}
                  onSelect={() => handleScheduleClick(true)}
                  noStyle
                >
                  <ul className={styles.moreActions}>
                    <li className={styles.eachAction}>
                      <span>Post Now</span>
                      {/* <span className={styles.shortCut}>{"⌘P"}</span> */}
                    </li>
                    {/* <li className={styles.eachAction}>
                      <span>Save Draft</span>
                      <span className={styles.shortCut}>{"⌘P"}</span>
                    </li> */}
                  </ul>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PublishNavbar;
