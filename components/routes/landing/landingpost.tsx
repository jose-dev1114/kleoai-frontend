import TagIcon from "@/icons/tag.svg";
import ErrorIcon from "@/icons/error-red.svg";
import styles from "./pb.module.sass";
import HorizontalDots from "@/icons/horizontal-dots-padding.svg";
import cx from "classnames";
import CalendarEdit from "@/icons/calendar-edit.svg";
import Button from "@/components/button/button";
import ChevronDown from "@/icons/dropdown-arrow.svg";
// import Tag from "./tag";
import { add } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SupportedSocialPlatforms } from "@/utils/api.service";
import { useEffect, useRef, useState } from "react";
import LogoRenderer from "@/utils/render-logo";
import TwitterPost from "@/components/dummy-post-cards/twitter-post";
import InstaPost from "@/components/dummy-post-cards/insta-post";
import PinterestPost from "@/components/dummy-post-cards/pinterest-post";
import LinkedInPost from "@/components/dummy-post-cards/linkedin-post";
import GooglePost from "@/components/dummy-post-cards/google-post";
import FbCompare from "@/components/dummy-post-cards/fb-compare";
import { tags as allTags } from "../../../public/data.json";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
// import Dropdown from "../posts/calendar-comps/post-dropdown";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TimePicker12Demo } from "@/components/date-time-picker/date-time-picker";
export type PostStatus = "DRAFT" | "SCHEDULED" | "FAILED" | "POSTED";

export type EventType = {
  postId: string;
  postTime: string;
  status: PostStatus;
  allPosts: { social: SupportedSocialPlatforms; data: any }[];
  poster: {
    id: string;
    name: string;
    avatar: string;
  };
  tags: { name: string; hex: string; id: string; index: number }[];
};
export type EventsType = {
  [dayId: string]: {
    [hourId: string]: EventType[];
  };
};

type Props = {
  event: EventType;
  landingPage?: boolean;
};

const socialBackgrounds: {
  [key: string]: { width: number; background: string };
} = {
  FACEBOOK: {
    width: 84,
    background: "rgba(71, 100, 246, 0.15)",
  },
  INSTAGRAM: {
    width: 85.4,
    background: "rgba(255, 84, 62, 0.15)",
  },
  X: {
    width: 44,
    background: "rgba(3, 7, 18, 0.15)",
  },
  PINTEREST: {
    width: 80,
    background: "rgba(203, 31, 39, 0.15)",
  },
  LINKEDIN: {
    width: 77.55,
    background: "rgba(0, 118, 178, 0.15)",
  },
  BUSINESS: {
    width: 117.62,
    background: "rgba(76, 175, 80, 0.15)",
  },
};

const PostPopover = ({ event, landingPage = false }: Props) => {
  const { poster, allPosts, postTime, status, tags } = event;
  const firstRender = useRef(true);
  const [date, setDate] = useState<Date>(new Date());
  const [tabs, setTabs] = useState(allPosts.map(({ social }) => social));
  const [currentTab, setCurrentTab] = useState(tabs[0]);
  const [open, setOpen] = useState(false);
  const formattedDate = new Date(postTime as any).toLocaleString("en-US", {
    weekday: "long", // "Wednesday"
    year: "numeric",
    month: "long", // "September"
    day: "numeric", // "30"
    hour: "numeric", // "4"
    minute: "numeric", // "00"
    hour12: true, // Use 12-hour format
  });
  const [datePart, timePart] = formattedDate.split(" at ");
  const dateWithoutYear = datePart.split(",").slice(0, 2).join(",");
  const handleDuplicate = (status: PostStatus) => {
    toast.success(`Duplicate action triggered for ${status}`);
  };
  const handleSelect = (newDay: Date | undefined) => {
    if (!newDay) return;
    if (!date) {
      setDate(newDay);
      return;
    }
    const diff = newDay.getTime() - date.getTime();
    const diffInDays = diff / (1000 * 60 * 60 * 24);
    const newDateFull = add(date, { days: Math.ceil(diffInDays) });
    setDate(newDateFull);
  };

  const handleDelete = (status: PostStatus) => {
    toast.success(`Delete action triggered for ${status}`);
  };

  const handleMoveToDrafts = (status: PostStatus) => {
    toast.success(`Move to Drafts action triggered for ${status}`);
  };
  const actionHandlers: { [key: string]: (status: PostStatus) => void } = {
    Duplicate: handleDuplicate,
    Delete: handleDelete,
    "Move to Drafts": handleMoveToDrafts,
  };
  const shortcuts: { [key: string]: string } = {
    Duplicate: "⌘1",
    Delete: "⌘2",
    "Move to Drafts": "⌘3",
    "Post Now": "⌘4",
  };

  const actions = {
    DRAFT: ["Duplicate", "Delete"],
    SCHEDULED: ["Duplicate", "Move to Drafts", "Delete"],
    POSTED: ["Duplicate"],
    FAILED: ["Delete"],
  };

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const isCmdPressed = event.metaKey || event.ctrlKey;
      if (isCmdPressed) {
        switch (event.key) {
          case "1":
            event.preventDefault();
            actions[status]?.includes("Duplicate") && handleDuplicate(status);
            break;
          case "2":
            event.preventDefault();
            actions[status]?.includes("Delete") && handleDelete(status);
            break;
          case "3":
            event.preventDefault();
            actions[status]?.includes("Move to Drafts") &&
              handleMoveToDrafts(status);
            break;
          case "4":
            event.preventDefault();
            handlePostNow();
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, [status, handleDuplicate, handleDelete, handleMoveToDrafts, actions]);

  const handlePostNow = () => {
    toast.success("Post Now action triggered");
  };

  const handleSchedule = () => {
    toast.success("Schedule action triggered");
  };

  const handleViewPost = () => {
    toast.success("View Post action triggered");
  };

  const returnClassNames = (socialName: SupportedSocialPlatforms) => {
    if (currentTab === socialName) {
      if (firstRender.current) {
        return styles.visibleTab;
      } else {
        return cx(styles.visibleTab, styles.animatedTab);
      }
    } else return styles.hiddenTab;
  };

  const buttonConfig = {
    DRAFT: {
      text: "Schedule",
      onClick: handleSchedule,
      hasDropdown: true,
      popOverThemeColor: "#374151",
    },
    SCHEDULED: {
      text: "Post Now",
      onClick: handlePostNow,
      hasDropdown: false,
      popOverThemeColor: "#0EA5E9",
    },
    POSTED: {
      text: "View Post",
      onClick: handleViewPost,
      hasDropdown: false,
      popOverThemeColor: "#22C55E",
    },
    FAILED: {
      text: "Move to Drafts",
      onClick: handleMoveToDrafts,
      hasDropdown: false,
      popOverThemeColor: "#E23636",
    },
  };
  const {
    text: buttonText,
    onClick: buttonOnClick,
    hasDropdown,
    popOverThemeColor,
  } = buttonConfig[status];
  return (
    <div className={styles.postPopover}>
      <div className={styles.socialTabs}>
        {tabs.map((socialName) => (
          <div
            key={socialName}
            onClick={() => {
              firstRender.current = false;
              setCurrentTab(socialName);
            }}
            style={
              currentTab === socialName
                ? {
                    backgroundColor: socialBackgrounds[socialName].background,
                    width: "100%",
                  }
                : {}
            }
            className={cx(
              currentTab === socialName && styles.activeEachSocial,
              styles.eachSocialDiv
            )}
          >
            {LogoRenderer(socialName, currentTab === socialName ? true : false)}
            {currentTab === socialName && (
              <p>{socialName.toLowerCase().replace("_", " ")}</p>
            )}
          </div>
        ))}
      </div>
      <FbCompare className={returnClassNames("FACEBOOK")} />
      <InstaPost className={returnClassNames("INSTAGRAM")} />
      <LinkedInPost className={returnClassNames("LINKEDIN")} />
      <PinterestPost className={returnClassNames("PINTEREST")} />
      <TwitterPost
        imgs={[
          "https://wallpapercave.com/wp/wp4566581.jpg",
          "https://wallpapercave.com/wp/wp4566581.jpg",
          "https://wallpapercave.com/wp/wp4566581.jpg",
          "https://wallpapercave.com/wp/wp4566581.jpg",
        ]}
        className={returnClassNames("X")}
      />
      <GooglePost className={returnClassNames("BUSINESS")} />
    </div>
  );
};

export default PostPopover;
