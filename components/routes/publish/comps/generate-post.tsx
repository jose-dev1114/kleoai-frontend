import React from "react";
import Button from "@/components/button/button";
import styles from "../publish.module.sass";
import PlusIcon from "@/icons/plus.svg";
import TagIcon from "@/icons/tag.svg";
import {
  PostDataType,
  PostType,
  TagType,
  cardsArray,
  generateRandomString,
} from "../publish-helpers";
import TrashIcon from "@/icons/publish/trash.svg";
import MinIcon from "@/icons/publish/min.svg";
import PinIcon from "@/icons/pin.svg";
import UnifiedCard from "@/components/unified-card/unified-card";
import DragHandleIcon from "@/icons/publish/drag.svg";
import LinkShortenIcon from "@/icons/publish/link-shorten.svg";
import BatchEditIcon from "@/icons/batch-edit.svg";
import HorizontalDots from "@/icons/horizontal-dots-padding.svg";
import PlusCircle from "@/icons/plus-circle.svg";
import EmojiIcon from "@/icons/publish/emoji.svg";
import ErrorIcon from "@/icons/error-red.svg";
import CloseIcon from "@/icons/close.svg";
import HashtagIcon from "@/icons/publish/hashtag.svg";
import Dropdown from "../../calendar/calendar-comps/post-dropdown";
import { images } from "../../../../public/data.json";
import CalendarIcon from "@/icons/publish/calendar-edit-fit.svg";
import EmojiPicker from "emoji-picker-react";
import { useSortable } from "@dnd-kit/sortable";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import cx from "classnames";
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
import { TimePicker12Demo } from "@/components/date-time-picker/date-time-picker";
import { Calendar } from "@/components/ui/calendar";
import {
  format,
  isAfter,
  addHours,
  setMinutes,
  setSeconds,
  setMilliseconds,
} from "date-fns";
import {
  characterMaxLength,
  getMainCityFromTimezone,
} from "../../calendar/calendar-helpers";
import SocialTabs from "./social-tabs";
import ClickDropdowns from "@/components/dropdown/click-dropdown";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import Tag from "../../calendar/calendar-comps/tag";
import CustomTextArea from "./custom-textarea";

import { useEffect, useRef, useState } from "react";
import {
  usePublishStore,
  useModalStore,
  useUserStore,
  useStylesStore
} from "../../../../store";
import {
  ConnectedSocial,
  deleteCluster,
  generateHashtags,
  moveToDraft,
  SupportedSocialPlatforms,
} from "@/utils/api.service";
import { LoaderLottie } from "@/utils/loading-lottie";
import toast from "react-hot-toast";
import { toastSuccess, toastError } from "@/utils/toasters";
import { Skeleton } from "@/components/ui/skeleton";
import AddPhoto from "./add-photo";
import DragAndDropUpload from "./dropzone-file";
import GoogleBusinessControls from "./google-controls";
import InputWithError from "@/components/input/Input";
import { DEFAULT_SOCIALS, isVideo } from "@/lib/utils";
import { handleErrorRequest } from "@/utils/error-handler";
import TagModal from "../../../../pages/tags/component/TagModal";
import useTagModals from "../../../../pages/tags/hooks/useTagModals";
import { capitalizeString } from "@/utils/handlers";

const staticCollapsedHeight = 154;
const supportedPostTypes: PostType[] = ["POST", "REEL", "STORY"];
type Props = {
  i: number;
  eachPostData: PostDataType;
  isDragged: boolean;
  isCopy?: true;
  isLoading?: boolean;
  allTags: TagType[];
  allConnectedSocials?: ConnectedSocial[];
  disableTrash?: boolean;
  fromCalendar: boolean;
  loadPosts?: () => Promise<void | boolean | undefined>;
  isGeneratingImages?: boolean;
  setPostsGeneratingImages?: (updater: (prev: Set<string>) => Set<string>) => void;
};

// Base maximum images per platform
const baseMaxImages: { [key: string]: number } = {
  FACEBOOK: 10,
  INSTAGRAM: 10,
  X: 9,
  PINTEREST: 1,
  BUSINESS: 1,
  LINKEDIN: 9,
};

// Get max images based on platform and post type
const getMaxImages = (platform: string, postType?: string): number => {
  // For REEL post type on Facebook or Instagram, limit to 1 image
  if (
    (platform === "FACEBOOK" || platform === "INSTAGRAM") &&
    postType === "REEL"
  ) {
    return 1;
  }

  // Otherwise use the base max images for the platform
  return baseMaxImages[platform] || 5; // Default to 5 if platform not found
};

const GeneratePost = ({
  eachPostData,
  isDragged,
  i,
  disableTrash,
  isLoading: isLoadingLocal,
  allTags,
  allConnectedSocials,
  fromCalendar,
  loadPosts,
  isGeneratingImages,
  setPostsGeneratingImages,
}: Props) => {
  const {
    date,
    tags,
    id,
    archived,
    linkShorten,
    theSocials,
    currentTab,
    isCollapsed,
  } = eachPostData;
  //---- STATES
  const [isGenHashtagExpanded, setIsGenHashtagExpanded] = useState(false);
  const [linkShortenEnabled, setLinkShortenEnable] = useState(false);
  const globalUser = useUserStore((state) => state.globalUser);
  const [batchEdit, setBatchEdit] = useState(true);
  // const [removeFromDom, setRemoveFromDom] = useState(false);
  const [moreActionsOpened, setMoreActionsOpened] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [generatingHash, setGeneratingHash] = useState(false);
  const [emojiPickerOpen, setOpenEmojiPicker] = useState(false);
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  const [savePercentage, setSavePercentage] = useState(0);

  // Function to get the next top of the hour from current time
  const getNextTopOfHour = () => {
    const now = new Date();
    const nextHour = new Date(now);
    nextHour.setHours(now.getHours() + 1);
    nextHour.setMinutes(0);
    nextHour.setSeconds(0);
    nextHour.setMilliseconds(0);
    return nextHour;
  };

  // Check if date is in the past on component mount and adjust if needed
  useEffect(() => {
    if (fromCalendar) {
      console.log("skipping auto adjust because user came from calendar");
      return;
    }
    // Only proceed if we have a date and it's not a special status
    if (date && status !== "POSTED" && status !== "FAILED") {
      const now = new Date();
      // If the date is in the past, set it to the next top of the hour
      if (!isAfter(date, now)) {
        const nextHour = getNextTopOfHour();
        console.log("Date was in the past, adjusted to next hour:", nextHour);
        // Update the post with the new date
        setPost((post) => ({
          ...post,
          date: nextHour,
        }));
      }
    }
  }, []); // Empty dependency array ensures this runs only once on mount

  const [currentEmoji, setCurrentEmoji] = useState<{
    trigger: boolean;
    emojiString: string | null;
  }>({
    trigger: false,
    emojiString: null,
  });
  const status = theSocials[currentTab]?.status;
  const notEditible = status === "POSTED" || status === "FAILED";
  const [activeThread, setActiveThread] = useState(0);
  const [buttonLoading, setIsButtonLoading] = useState(false);
  const isXPrem = allConnectedSocials?.find(
    (s) => s.socialName === "X" && s?.isPremium
  );
  // const isXPrem = true;

  const charLimit =
    characterMaxLength[currentTab === "X" && isXPrem ? "X_PREM" : currentTab] -
    (currentTab === "X" && theSocials.X?.threads?.length
      ? theSocials.X?.threads?.[activeThread]?.text?.length
      : theSocials?.[currentTab]?.text?.length + 1);

  const moreActions = [
    {
      actionName: "Move to Drafts",
      actionShortcut: "⌘M",
      actionHandler: async () => {
        console.log(eachPostData);
        try {
          setIsButtonLoading(true);
          await moveToDraft(eachPostData.id);
          usePublishStore.getState().setGlobalPosts(
            (clusters) =>
              // @ts-ignore
              clusters &&
              clusters.map((previous) =>
                previous.id === eachPostData.id
                  ? {
                      ...previous,
                      status: "DRAFT",
                      theSocials: Object.assign(
                        // @ts-ignore
                        ...Object.keys(previous.theSocials).map((l) => ({
                          [l]: {
                            // @ts-ignore
                            ...(previous?.theSocials?.[l] ?? {}),
                            status: "DRAFT",
                          },
                        }))
                      ),
                    }
                  : previous
              )
          );
          // if (refreshClusters) {
          //   await refreshClusters("REFRESH_CLUSTERS");
          // } else {
          //   setEvent((prev) => ({
          //     ...prev,
          //     status: "DRAFT",
          //   }));
          // }
          toastSuccess(
            "Post moved to Drafts",
            `Post was moved to drafts successfully`
          );
          setIsButtonLoading(false);
        } catch (error) {
          toastError(`Failed to move post to drafts`);
          setIsButtonLoading(false);
        }
      },
    },
    {
      actionName: "Delete",
      actionShortcut: "⌘D",
      actionHandler: () => {
        toast.success("Moved post to drafts");
      },
    },
  ];
  const { setGlobalPosts, postsLoading, saveLoading } = usePublishStore((g) => g);
 
  const isLoading = isLoadingLocal  || postsLoading ;
  // const isLoading = true;
  const { setShowExternalUpload, setShowModal } = useModalStore((g) => ({
    setShowExternalUpload: g.setShowExternalUpload,
    setShowModal: g.setShowModal,
  }));

  // Handle fake percentage counter for saveLoading
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (saveLoading) {
      setSavePercentage(1);
      interval = setInterval(() => {
        setSavePercentage(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 1;
        });
      }, 90); // Increment every 50ms to reach 100% in ~5 seconds
    } else {
      setSavePercentage(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [saveLoading]);
  const setPost = (updateFn: (post: PostDataType) => PostDataType) => {
    setGlobalPosts((prevPosts) =>
      prevPosts.map((mapPost, index) => {
        if (index === i) {
          // Fully clone the post and its nested structures for safe updates
          const updatedPost = {
            ...mapPost,
            theSocials: {
              ...mapPost.theSocials,
            },
          };
          return updateFn(updatedPost); // Pass the cloned post to the update function
        }
        return mapPost; // Return other posts unchanged
      })
    );
  };

  const cantEdit = () => {
    if (status === "SCHEDULED") {
      // Check if user has chosen to not show the modal again
      const dontShowAgain =
        typeof window !== "undefined" &&
        localStorage.getItem("kleo_move_to_drafts_dont_show") === "true";

      if (dontShowAgain) {
        // If user chose not to show again, directly update the post status
        setPost((prev) => {
          const updatedSocials: any = { ...prev.theSocials };
          Object.keys(updatedSocials).forEach((socialName) => {
            updatedSocials[socialName] = {
              ...updatedSocials[socialName],
              status: "DRAFT",
            };
          });
          return {
            ...prev,
            theSocials: updatedSocials,
          };
        });
        toastSuccess(
          "Post moved to drafts",
          undefined,
          "OK",
          undefined,
          "moveToDrafts"
        );
        return false;
      } else {
        // Otherwise show the modal and pass the cluster ID
        // @ts-ignore
        setShowModal("showMoveToDraftsModal", { id, currentTab });
        return true;
      }
    }
    return false;
  };

  const detectEdit = () => {
    setPost((prev) => ({
      ...prev,
      edited: true,
    }));
  };

  const [tempError, setTempError] = useState("");

  const checkValidity = (link: string) => {
    const urlRegex = /^(https?:\/\/)?([\w\d-]+\.)+[\w-]+(\/[\w- ./?%&=]*)?$/i;
    if (urlRegex.test(link) || !link.length) setTempError("");
    else setTempError("URL is not valid");
  };

  //------ DRAG AND DROP
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id,
      data: {
        i,
      },
    });

  const firstRender = useRef(0);
  firstRender.current += 1;
  const style = {
    margin: archived ? "0" : undefined,
    height: archived
      ? "0px"
      : isCollapsed
      ? status === "FAILED"
        ? staticCollapsedHeight + 25 + "px"
        : staticCollapsedHeight + "px"
      : "484px",
    opacity: isDragged && status !== "POSTED" ? "0" : "1",
    transform:
      status !== "POSTED"
        ? transform
          ? `translateY(${transform?.y}px)`
          : "translateY(0)"
        : "translate(0)",
    animation: `bottomTop ${0.2 + i * 0.15}s`,
    transition:
      firstRender.current < 20
        ? "0.2s"
        : transition && transform
        ? transition
        : transform
        ? "none"
        : `${isDragged ? "" : "height"} 0.2s`,
  };

  useEffect(() => {
    if (archived) {
      setTimeout(async () => {
        try {
          const data = await deleteCluster(id);
          console.log(data);
          setGlobalPosts((prev) => prev.filter(({ id: _id }) => _id !== id));
        } catch (err) {
          window.location.reload();
        }
      }, 500);
    }
  }, [archived]);

  //----- METHODS
  const handlePostTypeSelect = (PostType: string) => {
    if (cantEdit()) return;
    setPost((post) => {
      // Create a copy of the current social platform data
      const updatedSocial = { ...post.theSocials[currentTab] };

      // Update the post type - cast to PostType to satisfy TypeScript
      updatedSocial.postType = PostType as PostType;

      // For Facebook and Instagram REEL posts, limit to 1 image
      if (
        (currentTab === "FACEBOOK" || currentTab === "INSTAGRAM") &&
        PostType === "REEL" &&
        updatedSocial.photos &&
        updatedSocial.photos.length > 1
      ) {
        // Keep only the first image
        updatedSocial.photos = [updatedSocial.photos[0]];

        // Show a toast notification to inform the user
        setTimeout(() => {
          toastSuccess("Media removed", "Reels can have only one image.");
        }, 100);
      }

      return {
        ...post,
        theSocials: {
          ...post.theSocials,
          [currentTab]: updatedSocial,
        },
      };
    });
    detectEdit();
  };
  const handleSelect = (newDay: Date | undefined) => {
    if (cantEdit()) return;
    if (!newDay) return;
    setPost((post) => {
      // Create a new date object with the selected day but preserve the time
      const currentDate = post.date;
      const updatedDate = new Date(newDay);

      // Preserve hours and minutes from the current date
      updatedDate.setHours(currentDate.getHours());
      updatedDate.setMinutes(currentDate.getMinutes());
      updatedDate.setSeconds(currentDate.getSeconds());

      return {
        ...post,
        date: updatedDate,
      };
    });
    detectEdit();
  };
  const handleSelectHourMin = (newTime: Date | undefined) => {
    if (cantEdit()) return;
    if (!newTime) return;
    console.log(newTime);
    setPost((post) => ({
      ...post,
      date: newTime,
    }));
    detectEdit();
  };

  const handleTextChange = (newText: string, emoji?: string, i?: number) => {
    if (cantEdit()) return;
    if (batchEdit) {
      setPost((post) => ({
        ...post,
        theSocials: Object.fromEntries(
          Object.entries(post.theSocials).map(([socialName, social]) => [
            socialName,
            {
              ...social,
              text: emoji
                ? (social as { text: string }).text + emoji.trim()
                : newText,
            },
          ])
        ) as typeof post.theSocials,
      }));
    } else {
      setPost((post) => ({
        ...post,
        theSocials: {
          ...post.theSocials,
          [currentTab]: {
            ...post.theSocials[currentTab],
            text: emoji
              ? post.theSocials[currentTab].text + emoji.trim()
              : newText,
          },
        },
      }));
    }
    detectEdit();
  };

  const handleArchive = () => {
    setGlobalPosts((allPosts) => {
      if (allPosts.filter(({ archived }) => !archived).length <= 1)
        return allPosts;
      return allPosts.map((mapPost, index) => {
        if (index === i) {
          return {
            ...mapPost,
            theSocials: {
              ...mapPost.theSocials,
            },
            archived: true,
          };
        }
        return mapPost;
      });
    });
  };
  const setCollapsed = () => {
    setPost((post) => ({ ...post, isCollapsed: false }));
  };
  const toggleCollapsed = () => {
    firstRender.current = 0;
    setPost((post) => ({ ...post, isCollapsed: !post.isCollapsed }));
  };

  const removeTag = (id: string) => {
    setPost((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag.id !== id), // Remove tag by id
    }));
    detectEdit();
  };

  const changeEnabled = (
    socialName: SupportedSocialPlatforms,
    value: boolean
  ) => {
    if (cantEdit()) return;
    let editDetected = false;
    setPost((prev) => {
      const enabledSocials = Object.keys(prev.theSocials).filter(
        (social) => prev.theSocials[social as SupportedSocialPlatforms]?.enabled
      );

      // Prevent disabling the last enabled social
      if (!value && enabledSocials.length === 1) {
        return prev;
      }

      // Update the socials
      const updatedSocials = {
        ...prev.theSocials,
        [socialName]: { ...prev.theSocials[socialName], enabled: value },
      };

      if (prev.theSocials[socialName].enabled !== value) {
        editDetected = true;
      }
      // If disabling, set the current tab to the nearest enabled social
      if (!value) {
        const nearestEnabledSocial = enabledSocials.find(
          (social) => social !== socialName
        ) as SupportedSocialPlatforms;
        if (nearestEnabledSocial) {
          setTimeout(() => {
            setCurrentTab(nearestEnabledSocial);
          });
        }
      }

      return {
        ...prev,
        theSocials: updatedSocials,
      };
    });
    if (editDetected) {
      detectEdit();
    }
  };

  const setCurrentTab = (tab: SupportedSocialPlatforms) => {
    console.log(tab, theSocials[tab]);
    if (!theSocials[tab]) {
      if (!allConnectedSocials) return;
      const defaultSocials: any = {};
      allConnectedSocials
        .filter(({ socialName }) => socialName !== currentTab)
        .forEach(({ socialName }) => {
          defaultSocials[socialName] = {
            ...DEFAULT_SOCIALS.SOCIAL_LEVEL_DEFAULTS,
            ...DEFAULT_SOCIALS[socialName],
            enabled: tab === socialName,
          };
        });
      return setPost((post) => ({
        ...post,
        currentTab: tab,
        theSocials: {
          ...post.theSocials,
          ...defaultSocials,
        },
      }));
    } else setPost((post) => ({ ...post, currentTab: tab }));
  };

  const handleAddPhoto = (threadIndex?: number, isSingle?: boolean) => {
    if (cantEdit()) return;
    setShowExternalUpload((photoLink: string) => {
      if (theSocials[currentTab].postType === "REEL" && !isVideo(photoLink)) {
        return toastError(
          capitalizeString(currentTab) + " Reels can only have videos",
          "Please select a video instead"
        );
      }

      if (
        currentTab === "FACEBOOK" ||
        currentTab === "INSTAGRAM" ||
        currentTab === "X" ||
        currentTab === "LINKEDIN"
      ) {
        if (
          theSocials[currentTab].photos.length &&
          (theSocials[currentTab].photos.find((l) => isVideo(l)) ||
            isVideo(photoLink))
        ) {
          return toastError(
            `You can only add 1 video or up to ${
              currentTab === "FACEBOOK" || currentTab === "INSTAGRAM" ? 10 : 9
            } images`,
            "Please remove your images to add a video."
          );
        }
      }

      setPost((prev) => {
        const clone = { ...prev };

        // Handle thread photos (X platform only)
        if (threadIndex !== undefined) {
          if (!clone.theSocials?.["X"]?.threads) return clone;
          const newThreads = [...clone.theSocials["X"].threads];
          newThreads[threadIndex] = {
            ...newThreads[threadIndex],
            photos: [...newThreads[threadIndex].photos, photoLink],
          };
          clone.theSocials["X"] = {
            ...clone.theSocials["X"],
            threads: newThreads,
          };
          return clone;
        }

        // Handle batch edit mode
        if (batchEdit) {
          // Add photo to all social platforms if batch edit is on
          // Create a new object to avoid mutating the original
          const updatedSocials = { ...clone.theSocials };

          // Process each social platform
          Object.keys(updatedSocials).forEach((socialName) => {
            // Type assertion to ensure TypeScript compatibility
            const platform = socialName as keyof typeof updatedSocials;
            const social = updatedSocials[platform];
            const maxImageCount = getMaxImages(
              platform,
              updatedSocials[platform]?.postType
            );

            // Skip if the platform has reached its max image count
            if (social.photos?.length >= maxImageCount) return;

            // Create a new photos array with the added photo
            if (isSingle) {
              // Replace with a single photo
              //@ts-ignore
              updatedSocials[platform] = {
                ...social,
                photos: [photoLink],
              };
            } else {
              // Add to existing photos
              const updatedPhotos = [...(social.photos || []), photoLink];
              //@ts-ignore
              updatedSocials[platform] = {
                ...social,
                photos: updatedPhotos,
              };
            }
          });

          // Update the clone with the new socials
          clone.theSocials = updatedSocials;
        } else {
          // Add photo only to current tab if batch edit is off
          const maxImageCount = getMaxImages(
            currentTab,
            clone.theSocials[currentTab]?.postType
          );
          if (clone.theSocials[currentTab]?.photos?.length >= maxImageCount) {
            return clone;
          }

          // Get the current social platform
          const social = clone.theSocials[currentTab];
          const updatedPhotos = isSingle
            ? [photoLink]
            : [...(social.photos || []), photoLink];

          // Apply platform-specific handling to maintain type compatibility
          switch (currentTab) {
            case "INSTAGRAM":
            case "LINKEDIN":
              // These platforms require a firstComment property
              clone.theSocials[currentTab] = {
                ...social,
                photos: updatedPhotos,
                firstComment: (social as any).firstComment || "",
              };
              break;
            case "BUSINESS":
            case "PINTEREST":
            case "X":
            case "FACEBOOK":
            default:
              // For all other platforms
              clone.theSocials[currentTab] = {
                ...social,
                photos: updatedPhotos,
              };
          }
        }

        console.log(clone);
        return clone;
      });
      detectEdit();
    });
  };

  const handleCreateNewThread = () => {
    if (cantEdit()) return;
    setPost((prev) => {
      const clone = { ...prev };
      const newThread = {
        photos: [],
        text: "",
        active: true,
        height: 149,
        id: generateRandomString(10),
      };
      if (!clone.theSocials.X?.threads) {
        clone.theSocials.X.threads = [
          {
            photos: clone.theSocials.X.photos,
            text: clone.theSocials.X.text,
            active: false,
            height: 149,
            id: generateRandomString(10),
          },
          newThread,
        ];
      } else {
        clone.theSocials.X.threads.forEach((_, i) => {
          if (!clone.theSocials.X.threads) return;
          clone.theSocials.X.threads[i].active = false;
        });
        clone.theSocials.X.threads?.push(newThread);
        setActiveThread(clone.theSocials.X?.threads.length - 1);
      }
      return clone;
    });
    detectEdit();
  };

  const handleThreadTextChange = (newVal: string, i: number) => {
    if (cantEdit()) return;
    setPost((prev) => {
      const clone = { ...prev };
      if (clone.theSocials.X.threads)
        clone.theSocials.X.threads[i].text = newVal;
      return clone;
    });
    detectEdit();
  };
  const handleTitleChange = (
    platform: "PINTEREST" | "BUSINESS",
    newVal: string
  ) => {
    if (cantEdit()) return;
    setPost((prev) => {
      const clone = { ...prev };
      clone.theSocials[platform].title = newVal;
      return clone;
    });
    detectEdit();
  };

  const handleLinkChange = (newVal: string) => {
    if (cantEdit()) return;
    setPost((prev) => {
      const clone = { ...prev };
      clone.theSocials.PINTEREST.link = newVal;
      return clone;
    });
    detectEdit();
  };
  const handleFirstCommentChange = (
    platform: "LINKEDIN" | "INSTAGRAM",
    newVal: string
  ) => {
    if (cantEdit()) return;
    setPost((prev) => {
      const clone = { ...prev };
      clone.theSocials[platform].firstComment = newVal;
      return clone;
    });
    detectEdit();
  };

  const handleDeleteThread = (indexToDelete: number, e: any) => {
    if (cantEdit()) return;
    e.stopPropagation();
    setPost((prev) => {
      const clone = { ...prev };
      const threads = clone.theSocials.X.threads;
      if (!threads) return clone;
      if (threads.length === 2) {
        const remainingThread = threads.find(
          (t) => t.id !== threads[indexToDelete].id
        );
        if (!remainingThread) return clone;
        delete clone.theSocials.X.threads;
        clone.theSocials.X.text = remainingThread?.text ?? "";
        clone.theSocials.X.photos = remainingThread?.photos ?? [];
      }
      threads.splice(indexToDelete, 1);
      // Handle thread activation
      if (threads.length > 0) {
        if (indexToDelete === threads.length) {
          threads[threads.length - 1].active = true;
          setActiveThread(threads.length - 1);
        } else {
          threads[indexToDelete].active = true;
        }
      }

      return clone;
    });
    detectEdit();
  };

  // const threadRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleSetActiveThread = (i: number) => {
    setTimeout(() => {
      setPost((prev) => {
        const clone = { ...prev };
        if (clone.theSocials.X.threads && clone.theSocials.X.threads.length > 1)
          clone.theSocials.X.threads.forEach((_, ii) => {
            if (!clone.theSocials.X.threads) return;
            if (i === ii) {
              clone.theSocials.X.threads[ii].active = true;
              setActiveThread(ii);
            } else clone.theSocials.X.threads[ii].active = false;
          });
        return clone;
      });
    });
  };

  const handleAddThreadPhoto = (photo: string, i: number) => {
    if (cantEdit()) return;
    setPost((prev) => {
      const clone = { ...prev };
      if (clone.theSocials.X.threads)
        clone.theSocials.X.threads[i].photos.push(photo);
      return clone;
    });
    detectEdit();
  };

  const handleRemoveThreadPhoto = (photoIndex: number, i: number) => {
    if (cantEdit()) return;
    setPost((prev) => {
      const clone = { ...prev };
      if (clone.theSocials.X.threads) {
        // Remove the photo at the specified index
        clone.theSocials.X.threads[i].photos = clone.theSocials.X.threads[
          i
        ].photos.filter((_, index) => index !== photoIndex);
      }
      return clone;
    });
    detectEdit();
  };

  const removePhoto = (photoIndex: number, tab: SupportedSocialPlatforms) => {
    if (cantEdit()) return;

    setPost((prev) => {
      const clone = { ...prev };

      if (batchEdit) {
        // Remove the photo from all social media platforms if batch edit is on
        const updatedSocials = { ...clone.theSocials };

        Object.keys(updatedSocials).forEach((socialName) => {
          // Type assertion to ensure TypeScript compatibility
          const platform = socialName as keyof typeof updatedSocials;
          const social = updatedSocials[platform];

          // Skip if the platform doesn't have this photo index
          if (!social.photos || social.photos.length <= photoIndex) return;

          // Remove the photo at the specified index
          let newLinks = social.photos.filter(
            (_, index) => index !== photoIndex
          );

          if (!newLinks || !newLinks.length) {
            let socialName: keyof typeof updatedSocials;
            for (socialName in updatedSocials ?? {}) {
              if (
                updatedSocials[socialName].photos &&
                updatedSocials[socialName].photos.length
              ) {
                let toUpdateLink = updatedSocials[socialName].photos.filter(
                  (_, index) => index !== photoIndex
                )?.[0x0];

                if (toUpdateLink) {
                  newLinks = [toUpdateLink];
                }
              }
            }
          }
          //@ts-ignore
          updatedSocials[platform] = {
            ...social,
            photos: newLinks,
          };
        });

        // Update the clone with the new socials
        clone.theSocials = updatedSocials;
      } else {
        // Remove photo only from the specified tab if batch edit is off
        if (clone.theSocials[tab]) {
          // Get the current social platform
          const social = clone.theSocials[tab];
          const updatedPhotos = social.photos.filter(
            (_, index) => index !== photoIndex
          );

          // Apply platform-specific handling to maintain type compatibility
          switch (tab) {
            case "INSTAGRAM":
            case "LINKEDIN":
              // These platforms require a firstComment property
              clone.theSocials[tab] = {
                ...social,
                photos: updatedPhotos,
                firstComment: (social as any).firstComment || "",
              };
              break;
            default:
              // For all other platforms
              clone.theSocials[tab] = {
                ...social,
                photos: updatedPhotos,
              };
          }
        }
      }

      return clone;
    });
    detectEdit();
  };

  const handleGenerateHashtags = async () => {
    try {
      if (cantEdit() || !theSocials[currentTab]) return;
      if (theSocials[currentTab].text.length < 50) return;
      setGeneratingHash(true);
      const newContent = await generateHashtags(theSocials[currentTab].text);
      setPost((prev) => ({
        ...prev,
        theSocials: {
          ...prev.theSocials,
          [currentTab]: {
            ...prev.theSocials[currentTab],
            text: newContent,
          },
        },
      }));
      detectEdit();
      setGeneratingHash(false);
    } catch (err) {
      console.log(err);
      setGeneratingHash(false);
      toastError("Failed to generate hashtags", handleErrorRequest(err));
    }
  };

  const handleSelectPinBoard = (newBoard: { id: string; name: string }) => {
    setPost((prev) => {
      const clone = { ...prev };
      clone.theSocials.PINTEREST.board = newBoard.id;
      return clone;
    });
    detectEdit();
  };

  const handleSelectGoogleBusinessType = (newType: any) => {
    if (cantEdit()) return;
    setPost((prev) => {
      const clone = { ...prev };
      clone.theSocials.BUSINESS.postType = newType;
      return clone;
    });
    detectEdit();
  };

  const handleSelectbutton = (newType: any) => {
    if (cantEdit()) return;
    setPost((prev) => {
      const clone = { ...prev };
      clone.theSocials.BUSINESS.button = newType;
      return clone;
    });
    detectEdit();
  };
  const {
    showCreateTagModal,
    closeCreate,
    createTag: originalCreateTag,
    createLoading,
    openCreate,
    dataTags: allTagsData,
  } = useTagModals();

  const handleCreateTag = async (name: string, color: string) => {
    const newTag: any = await originalCreateTag(name, color);
    if (newTag) {
      // If tag was created successfully, add it to the post's tags
      // Make sure the structure matches TagType in publish-helpers.ts (id, hex, name)
      setPost((prev) => ({
        ...prev,
        tags: [
          ...prev.tags,
          {
            id: newTag.id,
            name: newTag.name,
            hex: newTag.color, // Convert color to hex as expected by the UI
          },
        ],
      }));
    }
    return newTag;
  };

  const getErrorMessage = () => {
    let message = null;

    if (status === "FAILED") {
      message = theSocials[currentTab].errorPost ?? "";
    }
    // } else if (
    //   Object.values(theSocials).some((social) => social.status === "FAILED")
    // ) {
    //   let platformError = Object.keys(theSocials).find(
    //     (social) =>
    //       theSocials?.[social as keyof typeof theSocials] &&
    //       theSocials[social as keyof typeof theSocials].status === "FAILED"
    //   );

    //   if (platformError) {
    //     message = `${capitalizeString(platformError)} Error: ${
    //       theSocials?.[platformError as keyof typeof theSocials]?.errorPost ??
    //       ""
    //     }`;
    //   }
    // }

    return typeof message === "string"
      ? message && message.length
        ? message
        : "Error: We couldn't post your content due to an unexpected error, Please try again later."
      : null;
  };

  return (
    <>
      <div
        // ref={setNodeRef}
        ref={status !== "POSTED" ? setNodeRef : null}
        style={style}
        {...attributes}
        className={cx(styles.genPostRow, styles["genPost" + status])}
      >
        {isLoading && <span className={styles.layerForDisabling} />}
        {isCollapsed && (
          <span
            onClick={toggleCollapsed}
            className={styles.collapsedLayer}
          ></span>
        )}
        <div className={styles.genPostRowLeft}>
          <div className={styles.sideControls}>
            <Button
              btnCustomSize={[32, 32]}
              className={cx(styles.index, styles["gen" + status])}
              variant="none"
              {...(status !== "POSTED" ? listeners : {})}
              disabled={status === "POSTED"}
            >
              {i + 1}
            </Button>
            <div
              className={cx(
                styles.extraControlsContainer,
                isCollapsed ? styles.invisibleControls : undefined
              )}
              style={
                theSocials[currentTab].status === "POSTED"
                  ? { height: "66px" }
                  : {}
              }
            >
              <Button
                btnCustomSize={[32, 32]}
                iconCustomSize={[32, 32]}
                variant={"none"}
                className={styles.minIcon}
                icon={MinIcon}
                onClick={toggleCollapsed}
              ></Button>
              <Button
                btnCustomSize={[32, 32]}
                iconCustomSize={[32, 32]}
                variant={"none"}
                className={styles.dragHandle}
                icon={DragHandleIcon}
                disabled={status === "POSTED"}
                {...(status !== "POSTED" ? listeners : {})} // Conditionally spread listeners
              ></Button>
              <Button
                disabled={disableTrash}
                btnCustomSize={[32, 32]}
                iconCustomSize={[32, 32]}
                variant={"none"}
                className={styles.trashIcon}
                icon={TrashIcon}
                onClick={handleArchive}
              ></Button>
            </div>
          </div>
          <div
            style={{ position: "relative" }}
            className={styles.actualMainContent}
          >
            {status === "POSTED" && (
              <span className={styles.layerForDisabling} />
            )}
            <div className={styles.firstRow}>
              <div className={styles.leftPart}>
                {!isLoading && (
                  <div className={cx(styles.statusTag)}>
                    {status.toLocaleLowerCase()}
                  </div>
                )}
                <Popover
                  open={datePopoverOpen}
                  onOpenChange={setDatePopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <div draggable className={styles.postDate}>
                      <CalendarIcon />
                      <p>
                        <span>{format(date, "h:mm a")}</span>{" "}
                        {format(date, "MMM dd")}
                      </p>
                    </div>
                  </PopoverTrigger>
                  {!notEditible && !isLoading && (
                    <PopoverContent align="start" className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={handleSelect}
                        initialFocus
                      />
                      <TimePicker12Demo
                        setDate={handleSelectHourMin}
                        date={date}
                      />
                      <Button
                        className={"confirmDate"}
                        variant="purple"
                        onClick={() => setDatePopoverOpen(false)}
                      >
                        Confirm
                      </Button>
                      <p className={"timezone"}>{getMainCityFromTimezone()}</p>
                    </PopoverContent>
                  )}
                </Popover>
                {(status === "FAILED" || status === "SCHEDULED") && (
                  <div className={styles.iconContainer}>
                    <DropdownMenu
                      open={moreActionsOpened}
                      onOpenChange={setMoreActionsOpened}
                    >
                      <DropdownMenuTrigger style={{ width: "fit-content" }}>
                        <HorizontalDots className={styles.horizontalDotsIcon} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        style={{ padding: 0, width: "161px", border: "none" }}
                        align="start"
                        side="bottom"
                      >
                        <ul className={styles.moreActions}>
                          {moreActions.map(
                            (
                              { actionName, actionShortcut, actionHandler },
                              index
                            ) => (
                              <li
                                className={cx(
                                  styles.eachAction,
                                  actionName === "Delete" && styles.deleteAction
                                )}
                                key={index}
                                onClick={() => {
                                  setMoreActionsOpened(false);
                                  actionHandler();
                                }}
                              >
                                <span>{actionName}</span>{" "}
                                {/* <span className={styles.shortCut}>
                                  {actionShortcut}d
                                </span> */}
                              </li>
                            )
                          )}
                        </ul>{" "}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>
              <SocialTabs
                isHighIndex={!isLoading}
                posted={status === "POSTED"}
                noTrash={status === "POSTED"}
                currentTab={currentTab}
                theSocials={theSocials}
                handleClick={(socialTab) => {
                  if (theSocials?.[socialTab]?.text === undefined) {
                    //most likely won't happen but just in case cuz throws an eror otherwise
                    return;
                  }
                  console.log("ran the if state didn't trigger");
                  if (!theSocials[socialTab].enabled) {
                    if (cantEdit()) return;
                  }
                  setCurrentTab(socialTab);
                  isCollapsed && toggleCollapsed();
                  if (!theSocials[socialTab].enabled) {
                    changeEnabled(socialTab, true);
                  }
                }}
                handleRemoveEnable={(socialTab) => {
                  changeEnabled(socialTab, false);
                  // setCurrentTab(
                  //   Object.keys(theSocials)[0] as SupportedSocialPlatforms
                  // );
                }}
              />
            </div>
            {getErrorMessage() && (
              <div className={styles.errorContainer}>
                <ErrorIcon />
                <p>{getErrorMessage()}</p>
              </div>
            )}
            <div
              style={{ gap: notEditible || isLoading ? "15px" : "32px" }}
              className={styles.secondRow}
            >
              {currentTab === "PINTEREST" && (
                <ClickDropdowns
                  Icon={PinIcon}
                  width={121}
                  //@ts-ignore
                  availableValues={theSocials.PINTEREST.allBoards ?? []}
                  isObject={["name"]}
                  //@ts-ignore
                  currentValue={
                    // theSocials.PINTEREST.board ?? { name: "", id: "" }
                    (theSocials.PINTEREST.allBoards ?? []).find(
                      (board) => board.id === theSocials.PINTEREST.board
                    ) ??
                    theSocials.PINTEREST?.allBoards?.[0] ?? { name: "", id: "" }
                  }
                  //@ts-ignore
                  handleSelect={handleSelectPinBoard}
                />
              )}
              {["LINKEDIN", "X"].includes(currentTab) && (
                <p className={styles.notEditibleDropdown}>
                  {theSocials?.[currentTab]?.postType.toLowerCase()}
                </p>
              )}
              {currentTab === "BUSINESS" && (
                <ClickDropdowns
                  width={121}
                  availableValues={["EVENT", "WHATS_NEW", "OFFER"]}
                  currentValue={theSocials.BUSINESS.postType ?? ""}
                  handleSelect={handleSelectGoogleBusinessType}
                />
              )}
              {["LINKEDIN", "BUSINESS", "X", "PINTEREST"].includes(
                currentTab
              ) ? (
                <></>
              ) : notEditible ? (
                <p className={styles.notEditibleDropdown}>
                  {theSocials?.[currentTab]?.postType.toLowerCase()}
                </p>
              ) : isLoading ? (
                <Skeleton
                  style={{ width: "117px", height: "32px" }}
                  className={styles.skeleton}
                />
              ) : (
                <ClickDropdowns
                  width={85}
                  availableValues={supportedPostTypes}
                  currentValue={theSocials?.[currentTab]?.postType ?? "STORY"}
                  handleSelect={handlePostTypeSelect}
                />
              )}
              <div className={styles.rightPart}>
                <DropdownMenu open={tagOpen} onOpenChange={setTagOpen}>
                  <DropdownMenuTrigger style={{ width: "fit-content" }}>
                    <div
                      className={cx(styles.iconContainer, styles.highIndex)}
                      style={{ pointerEvents: isLoading ? "none" : "auto" }}
                    >
                      <TagIcon className={styles.tagIcon} />
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    side="bottom"
                    style={{
                      width: "fit-content",
                      padding: 0,
                      zIndex: 50,
                    }}
                  >
                    <Dropdown
                      openCreate={() => {
                        setTagOpen(false);
                        openCreate();
                      }}
                      onClick={(theTag) => {
                        setPost((prev) => ({
                          ...prev,
                          tags: prev.tags.some((tag) => tag.id === theTag.id)
                            ? prev.tags.filter((tag) => tag.id !== theTag.id) // Remove if exists
                            : [...prev.tags, theTag], // Add if not exists
                        }));
                        detectEdit();
                      }}
                      setData={() => {}}
                      data={allTagsData || []}
                      selecteds={tags}
                      type={"Tags"}
                    />
                  </DropdownMenuContent>
                </DropdownMenu>
                {!isLoading && (
                  <div className={cx(styles.tagsRow, styles.highIndex)}>
                    {tags.slice(0, 3).map(({ hex, name, id }) => (
                      <Tag
                        id={id}
                        onRemove={removeTag}
                        key={id}
                        hex={hex}
                        tagName={name}
                      />
                    ))}
                    {tags.length > 3 && (
                      <div className={styles.moreTagsIndicator}>
                        +{tags.length - 3} more
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            {["FACEBOOK", "INSTAGRAM"].includes(currentTab) &&
            theSocials[currentTab].postType == "STORY" &&
            status === "DRAFT" ? (
              <DragAndDropUpload
                handleRemoveSelectedStory={() => removePhoto(0, currentTab)}
                image={theSocials[currentTab]?.photos?.[0]}
                handleAddPhoto={() => handleAddPhoto(undefined, true)}
                hideOutline={isCollapsed}
              />
            ) : (
              <>
                {currentTab === "PINTEREST" && !isCollapsed && (
                  <div
                    className={cx(
                      styles.pinterestForm,
                      notEditible && styles.readOnlyPinterestForm
                    )}
                  >
                    <div className={styles.fieldSet}>
                      <label>Title</label>
                      <input
                        disabled={notEditible}
                        onChange={(e) =>
                          handleTitleChange("PINTEREST", e.target.value)
                        }
                        value={theSocials.PINTEREST.title}
                        className="simple-input"
                        maxLength={100}
                        placeholder="Your Pin title"
                      />
                    </div>
                    <div className={styles.fieldSet}>
                      <label>Destination Link</label>
                      <InputWithError
                        placeholder="Your Link"
                        value={theSocials.PINTEREST.link ?? ""}
                        checkValidity={checkValidity}
                        onChange={(e) => handleLinkChange(e.target.value)}
                        disabled={notEditible}
                        errorMessage={tempError}
                      />
                    </div>
                  </div>
                )}

                {currentTab === "X" && theSocials.X?.threads?.length ? (
                  <div className={styles.threadsContainer}>
                    {theSocials.X.threads.map(
                      ({ photos, text, active, id }, i) => (
                        <div
                          key={id}
                          className={cx(
                            styles.eachThreadOverflowContainer,
                            active && styles.open
                          )}
                          onClick={() => handleSetActiveThread(i)}
                        >
                          <div className={styles.eachTreadContainer}>
                            {/* @ts-ignore */}
                            {active && theSocials.X?.threads?.length > 1 && (
                              <CloseIcon
                                className={styles.closeSvg}
                                onClick={(e: any) => handleDeleteThread(i, e)}
                              />
                            )}
                            <div className={styles.thirdRow}>
                              <CustomTextArea
                                postIndex={i}
                                cantEdit={cantEdit}
                                currentTab={currentTab}
                                currentEmoji={currentEmoji}
                                maxLength={
                                  characterMaxLength[
                                    currentTab === "X" && isXPrem
                                      ? "X_PREM"
                                      : currentTab
                                  ]
                                }
                                globalText={text}
                                linkShortenEnabled={linkShortenEnabled}
                                hideUseKleoBtn={true}
                                onChange={(newVal) =>
                                  handleThreadTextChange(newVal, i)
                                }
                                isThread={true}
                                isCollapsed={!active}
                                disabled={notEditible}
                                isActiveThread={activeThread === i}
                              />
                            </div>
                            <AddPhoto
                              isPosted={status === "POSTED"}
                              maxImages={
                                photos.length >=
                                getMaxImages(
                                  currentTab,
                                  theSocials?.[currentTab]?.postType
                                )
                              }
                              className={styles.addphotoComp}
                              isCollapsed={isCollapsed}
                              notEditible={notEditible}
                              isLoading={isLoading ?? false}
                              photos={photos}
                              isDragged={isDragged}
                              currentTab={currentTab}
                              removePhoto={(photoIndex) =>
                                handleRemoveThreadPhoto(photoIndex, i)
                              }
                              handleAddPhoto={() => handleAddPhoto(i)}
                            />
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : currentTab === "BUSINESS" ? (
                  <GoogleBusinessControls
                    detectEdit={detectEdit}
                    cantEdit={cantEdit}
                    currentTab={currentTab}
                    currentEmoji={currentEmoji}
                    key={"google-business"}
                    handleTitleChange={(str) =>
                      handleTitleChange("BUSINESS", str)
                    }
                    isLoading={isLoading}
                    onChange={handleTextChange}
                    handleSelectbutton={handleSelectbutton}
                    isCollapsed={isCollapsed}
                    notEditible={notEditible}
                    isDragged={isDragged}
                    removePhoto={removePhoto}
                    handleAddPhoto={handleAddPhoto}
                    info={theSocials.BUSINESS}
                    setPost={setPost}
                  />
                ) : (
                  <>
                    <div className={styles.thirdRow}>
                      {!isLoading ? (
                        <CustomTextArea
                          postIndex={i}
                          cantEdit={cantEdit}
                          currentTab={currentTab}
                          currentEmoji={currentEmoji}
                          maxLength={
                            characterMaxLength[
                              currentTab === "X" && isXPrem
                                ? "X_PREM"
                                : currentTab
                            ]
                          }
                          globalText={theSocials?.[currentTab]?.text ?? ""}
                          onChange={handleTextChange}
                          hideUseKleoBtn={isCollapsed}
                          isCollapsed={isCollapsed}
                          disabled={notEditible}
                          linkShortenEnabled={linkShortenEnabled}
                        />
                      ) : (
                        <div className={styles.skeletonContainer}>
                          <Skeleton
                            style={{ width: "70%", height: "16px" }}
                            className={styles.skeleton}
                          />
                          <Skeleton
                            style={{ width: "30%", height: "16px" }}
                            className={styles.skeleton}
                          />
                        </div>
                      )}
                    </div>
                    {["INSTAGRAM", "LINKEDIN"].includes(currentTab) && (
                      <div
                        className={cx(
                          styles.firtComment,
                          notEditible &&
                            !(
                              currentTab === "INSTAGRAM"
                                ? theSocials.INSTAGRAM.firstComment
                                : theSocials.LINKEDIN.firstComment
                            ).length &&
                            "invisble",
                          notEditible && styles.readOnlyFirstComment
                        )}
                      >
                        <label>First Comment{notEditible && ":"}</label>
                        <input
                          value={
                            currentTab === "INSTAGRAM"
                              ? theSocials.INSTAGRAM.firstComment
                              : theSocials.LINKEDIN.firstComment
                          }
                          onChange={(e) => {
                            if (currentTab === "INSTAGRAM") {
                              handleFirstCommentChange(
                                "INSTAGRAM",
                                e.target.value
                              );
                            } else if (currentTab === "LINKEDIN") {
                              handleFirstCommentChange(
                                "LINKEDIN",
                                e.target.value
                              );
                            }
                          }}
                          disabled={notEditible}
                          className={cx("simple-input")}
                          placeholder="Write your first comment"
                        />
                      </div>
                    )}
                    <AddPhoto
                      isPosted={status === "POSTED"}
                      maxImages={
                        theSocials?.[currentTab]?.photos?.length >=
                        getMaxImages(
                          currentTab,
                          theSocials?.[currentTab]?.postType
                        )
                      }
                      isCollapsed={isCollapsed}
                      notEditible={notEditible}
                      isLoading={isLoading ?? false}
                      photos={theSocials?.[currentTab]?.photos}
                      currentTab={currentTab}
                      isDragged={isDragged}
                      removePhoto={removePhoto}
                      handleAddPhoto={handleAddPhoto}
                      onRefreshImages={loadPosts}
                      isGeneratingImages={isGeneratingImages}
                      postId={id}
                      setPostsGeneratingImages={setPostsGeneratingImages}
                    />
                  </>
                )}

                {!notEditible && (
                  <div className={styles.lastRow}>
                    <div className={styles.leftPart}>
                      <DropdownMenu
                        open={emojiPickerOpen}
                        onOpenChange={(e) => setOpenEmojiPicker(e)}
                      >
                        <DropdownMenuTrigger
                          style={{
                            border: "none",
                            height: "100%",
                            outline: "none",
                          }}
                        >
                          <div
                            className={cx(
                              styles.emoji,
                              styles.expandable,
                              styles.expanded,
                              emojiPickerOpen && styles.opened
                            )}
                          >
                            <EmojiIcon />
                          </div>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          sideOffset={5}
                          style={{
                            border: "none",
                            outline: "none",
                            minWidth: "100px!important",
                            // width: "84px",
                            background: "none",
                            padding: 0,
                          }}
                          side="right"
                          align="center"
                        >
                          <EmojiPicker
                            style={{ zoom: "0.8" }}
                            onEmojiClick={(d) => {
                              setOpenEmojiPicker(false);
                              setCurrentEmoji((prev) => ({
                                trigger: !prev.trigger,
                                emojiString: d.emoji,
                              }));
                            }}
                          />
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <Tooltip delayDuration={10}>
                        <TooltipTrigger>
                          <div
                            onClick={handleGenerateHashtags}
                            className={cx(
                              styles.hastag,
                              styles.expandable,
                              theSocials?.[currentTab]?.text?.length < 50 &&
                                styles.hashtagDisabled,
                              generatingHash && styles.loadingHashtag
                            )}
                          >
                            {generatingHash ? (
                              <LoaderLottie />
                            ) : (
                              <>
                                <HashtagIcon
                                  className={cx(
                                    isGenHashtagExpanded && styles.expanded
                                  )}
                                />
                                <p>Generate hashtags</p>
                              </>
                            )}
                          </div>
                        </TooltipTrigger>
                        {theSocials?.[currentTab]?.text?.length < 50 && (
                          <TooltipContent
                            className={"tooltip"}
                            sideOffset={8}
                            side="top"
                            align="center"
                          >
                            <p>Write more content first</p>
                          </TooltipContent>
                        )}
                      </Tooltip>

                      {["LINK_SHORTEN", "BATCH_EDIT"].map((type, i) => (
                        <div
                          key={type}
                          style={{
                            background:
                              type === "LINK_SHORTEN"
                                ? linkShortenEnabled
                                  ? "#F3F4F6"
                                  : undefined
                                : batchEdit
                                ? "#F3F4F6"
                                : undefined,
                          }}
                          onClick={() => {
                            if (type === "LINK_SHORTEN") {
                              setLinkShortenEnable((boolean) => {
                                return !boolean;
                              });
                            } else {
                              setBatchEdit((boolean) => {
                                return !boolean;
                              });
                            }
                          }}
                          className={cx(
                            [type === "LINK_SHORTEN" && styles.linkShorten],
                            [type === "BATCH_EDIT" && styles.batchEdit],
                            styles.expandable,
                            styles.expanded
                          )}
                        >
                          {type === "LINK_SHORTEN" ? (
                            <LinkShortenIcon />
                          ) : (
                            <BatchEditIcon />
                          )}
                          {type === "LINK_SHORTEN" ? (
                            <p>
                              Link shortening{" "}
                              {linkShortenEnabled ? "ON" : "OFF"}
                            </p>
                          ) : (
                            <p>Batch Edit {batchEdit ? "ON" : "OFF"}</p>
                          )}
                        </div>
                      ))}
                      {/* <div
                      className={cx(
                        styles.location,
                        styles.expandable,
                        styles.expanded
                      )}
                    >
                      <LocationIcon />
                      <p>Location on</p>
                    </div> */}
                    </div>
                    <div className={styles.wholeRightSide}>
                      {currentTab === "X" && (
                        <Button
                          onClick={handleCreateNewThread}
                          variant="none"
                          icon={PlusCircle}
                          btnCustomSize={[24, 24]}
                          iconCustomSize={[24, 24]}
                        ></Button>
                      )}
                      <div
                        onClick={() =>
                          setIsGenHashtagExpanded((state) => !state)
                        }
                        style={{
                          background: isLoading ? "transparent" : undefined,
                        }}
                        className={cx(
                          styles.rightPart,
                          charLimit < 0 && styles.charLimitReached
                        )}
                      >
                        {isLoading ? (
                          <Skeleton
                            style={{
                              width: "31px",
                              background: "#F3F4F6",
                              height: "20px",
                            }}
                          />
                        ) : (
                          <p>{charLimit + 1}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div
          className={cx(
            styles.genPostRowRight,
            currentTab === "X" &&
              theSocials.X.threads &&
              styles.genPostRowRightX,
            !theSocials[currentTab]?.photos?.length &&
              !theSocials?.X?.threads?.length &&
              styles.transparentBg
          )}
        >
          {!isLoading && !isGeneratingImages ? (
            <UnifiedCard
              content={theSocials[currentTab]?.text.trim() ?? ""}
              date={date}
              threads={currentTab === "X" ? theSocials.X.threads : undefined}
              username={
                currentTab === "PINTEREST"
                  ? theSocials.PINTEREST.allBoards?.find(
                      ({ id }) => theSocials.PINTEREST.board === id
                    )?.name ??
                    theSocials.PINTEREST.allBoards?.[0]?.name ??
                    ""
                  : globalUser?.connectedSocialsByName?.[currentTab]
                      ?.username || ""
              }
              isThread={
                currentTab === "X" &&
                theSocials.X.threads &&
                theSocials.X.threads.length > 0
              }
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
              buttonText={theSocials.BUSINESS?.button}
              buttonLink={
                currentTab === "BUSINESS"
                  ? theSocials.BUSINESS?.buttonLinks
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
              avatar={
                globalUser?.connectedSocialsByName?.[currentTab]?.avatar || ""
              }
            />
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
              <div className={styles.imageSkeletonContainer}>
        
                <Skeleton className={styles.imageSkeleton}  />
            
                  
              
              </div>
            </div>
          )}
        </div>
      </div>
      <TagModal
        mode="create"
        visible={showCreateTagModal}
        onClose={closeCreate}
        onSubmit={handleCreateTag}
        defaultName=""
        defaultColor="#7C3AED"
        loading={createLoading}
      />
    </>
  );
};
export default GeneratePost;
