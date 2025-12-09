import styles from "./right-bar.module.sass";
import Mascot from "../../public/imgs/kleo-face.png";
import ChatX from "../../public/icons/chat-x.svg";
import cx from "classnames";
//icons
import HelpIcon from "../../public/icons/right-bar/help.svg";
import InviteMemberIcon from "../../public/icons/right-bar/invite-member.svg";
import KeyboardIcon from "../../public/icons/right-bar/keyboard.svg";
import LinkIcon from "../../public/icons/right-bar/link.svg";
import LiveSupportIcon from "../../public/icons/right-bar/live-support.svg";
import MediaGalleryIcon from "../../public/icons/right-bar/media-gallery.svg";
import TagsIcon from "../../public/icons/right-bar/tags.svg";
import CompaignsIcon from "../../public/icons/right-bar/compaigns.svg";
import VoiceLineIcon from "../../public/icons/right-bar/voice-line.svg";
import HistoryIcon from "../../public/icons/historyIcon.svg";
import Tilt from "react-parallax-tilt";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useEffect } from "react";
import ChatBar from "./chat";
import { useRouter } from "next/router";
import {
  useOnboardStore,
  useModalStore,
  useUserStore,
  useChatStore,
} from "../../store";
import ShortcutModal from "../modals/shortcuts-modal";
import Image from "next/image";
import { useHotkeys } from "react-hotkeys-hook";
import { initIntercom, showIntercom } from "../../lib/intercomclient";

const RightBar = () => {
  const { globalUser, globalStats } = useUserStore();
  const {
    chatWidth,
    setChatWidth,
    setHistoryMode,
    historyMode,
    initializeFromLocalStorage,
  } = useChatStore();
  const { setShowModal } = useModalStore();
 const router = useRouter();
 const {pathname} = router
  // Initialize chat state from localStorage on component mount
  useEffect(() => {
    initializeFromLocalStorage();
  }, [initializeFromLocalStorage]);

  useEffect(() => {
    setShowModal("chatOpened", chatWidth !== 0);
  }, [chatWidth, setShowModal]);
 useEffect(() => {
  if (pathname.includes("/ai-gallery")  ) {
    setChatWidth(0);
    setShowModal("chatOpened", false);
  }
}, [pathname]);
  useEffect(() => {
    if (!globalUser || !globalStats) return;
    initIntercom({
      id: globalUser?.id || "",
      name: globalUser?.firstName || "",
      email: globalUser?.email || "",
      createdAt: Number(globalUser?.joinedAt),
      globalDetails: globalStats,
    });
  }, [globalUser, globalStats]);

  const handleClick = () => {
    if (!globalUser) return;
    showIntercom();
  };
  const topNavigations = [
    {
      Icon: <HistoryIcon />,
      tooltip: "Post History",
      onClick: () => {
        setChatWidth(424);
        setHistoryMode(true);
      },
      path: null,
      newTab: null,
    },
    {
      Icon: <VoiceLineIcon />,
      tooltip: "Brand Kit",
      onClick: () => {
        router.push("/brand-kit");
      },
      path: null,
      newTab: null,
    },

    {
      Icon: <CompaignsIcon />,
      tooltip: "Campaigns",
      onClick: () => {
        router.push("/campaigns");
      },
      newTab: null,
    },
    {
      Icon: <TagsIcon />,
      tooltip: "Tags",
      onClick: () => {
        router.push("/tags");
      },
      newTab: null,
    },
    {
      Icon: <LinkIcon />,
      tooltip: "Manage Channels",
      onClick: () => {
        router.push("/settings/socials");
      },
      path: null,
      newTab: null,
    },
    {
      Icon: <InviteMemberIcon />,
      tooltip: "Invite Members",
      onClick: () => {
        router.push("/settings/organization#/organization-members");
      },
      path: null,
      newTab: null,
    },
  ];

  const bottomNavigations = [
    {
      Icon: <KeyboardIcon />,
      tooltip: "Shortcuts",
      onClick: () => {
        setShowModal("showShortcutsModal", true);
      },
      path: null,
      newTab: null,
    },
    {
      Icon: <HelpIcon />,
      tooltip: "Help Center",
      onClick: () => {
        window.open("https://support.mykleo.ai", "_blank");
      },
      path: null,
      newTab: null,
    },
    {
      Icon: <LiveSupportIcon />,
      tooltip: "Live Support",
      onClick: handleClick,
      path: null,
      newTab: null,
    },
  ];
  useHotkeys(
    ["meta+k", "ctrl+k"],
    () => {
      setChatWidth(chatWidth > 0 ? 0 : 424);
      return false; // Prevents default browser behavior
    },
    {
      enableOnFormTags: ["INPUT", "TEXTAREA", "SELECT"],
      preventDefault: true,
      enableOnContentEditable: true,
    }
  );
  return (
    <div className={styles.rightBarContainer}>
      <div
        style={{ width: chatWidth + "px", overflow: "hidden" }}
        className={styles.chatParentContainer}
      >
        <ChatBar isOpened={chatWidth > 0} />
      </div>
      <div className={styles.rightBar}>
        <div
          onClick={() => {
            setChatWidth(chatWidth > 0 ? 0 : 424);
          }}
          className="cursor-pointer absolute top-[20px]"
        >
          <ChatX style={{ opacity: chatWidth === 0 ? "0" : "1" }} />
        </div>
        <div className={styles.upperPart}>
          <Tilt
            perspective={50}
            tiltReverse
            glareEnable={false}
            glareColor="transparent"
            trackOnWindow={true}
          >
            <div
              onClick={() => {
                setChatWidth(chatWidth > 0 ? 0 : 424);
                setHistoryMode(false);
              }}
              className={styles.mascotContainer}
            >
              <Image
                src={Mascot}
                width={34}
                height={34}
                className={styles.mascotSvg}
                style={{ opacity: chatWidth === 0 ? "1" : "0" }}
                alt="Kleo Logo"
              />
            </div>
          </Tilt>
          <div className={styles.upperNavigations}>
            {topNavigations.map(
              ({ Icon, newTab, path, tooltip, onClick }, i) => (
                <Tooltip key={i} delayDuration={10}>
                  <TooltipTrigger>
                    <div
                      className={cx(
                        styles.eachNavigatoin,
                        styles.upperEachNavigation
                      )}
                      onClick={() => (onClick ? onClick?.() : void 0x0)}
                    >
                      {Icon}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent
                    className={"tooltip"}
                    sideOffset={20}
                    side="left"
                  >
                    <p>{tooltip}</p>
                  </TooltipContent>
                </Tooltip>
              )
            )}
          </div>
        </div>
        <div className={styles.lowerPart}>
          {bottomNavigations.map(
            ({ Icon, newTab, onClick, path, tooltip }, i) => (
              <Tooltip key={i} delayDuration={10}>
                <TooltipTrigger onClick={() => (onClick ? onClick() : void 0)}>
                  <div
                    key={i}
                    className={cx(
                      styles.eachNavigatoin,
                      styles.lowerEachNavigation,
                      tooltip === "Live Support" && styles.liveSupport
                    )}
                  >
                    {Icon}
                  </div>
                </TooltipTrigger>
                <TooltipContent
                  className={"tooltip"}
                  sideOffset={20}
                  side="left"
                >
                  <p>{tooltip}</p>
                </TooltipContent>
              </Tooltip>
            )
          )}
        </div>
      </div>
      <ShortcutModal classNameOverlay={styles.overlayModal} />
    </div>
  );
};
//temp
export default RightBar;
