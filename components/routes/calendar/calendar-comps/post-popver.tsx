import TagIcon from "@/icons/tag.svg";
import ErrorIcon from "@/icons/error-red.svg";
import styles from "../publish.module.sass";
import HorizontalDots from "@/icons/horizontal-dots-padding.svg";
import cx from "classnames";
import CalendarEdit from "@/icons/calendar-edit.svg";
import Button from "@/components/button/button";
import ChevronDown from "@/icons/dropdown-arrow.svg";
import Tag from "./tag";
import { Calendar } from "@/components/ui/calendar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import FailedSvg from "@/icons/failed-exc.svg";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  moveToDraft,
  reSchedulePost,
  scheudlePost,
  SupportedSocialPlatforms,
  removeTagFromCluster,
  deleteCluster,
  addTagToCluster,
  deleteSocialInCluster,
} from "@/utils/api.service";
import { useEffect, useRef, useState } from "react";
import LogoRenderer from "@/utils/render-logo";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import Dropdown from "./post-dropdown";
import { toast } from "sonner";
import {
  EventType,
  PostStatus,
  TagType,
  convertDateToHourId,
  convertDateToDayId,
  convertHourIdToDateString,
  updateEventInCalendar,
} from "../calendar-helpers";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TimePicker12Demo } from "@/components/date-time-picker/date-time-picker";
import UnifiedPost from "@/components/unified-card/unified-card";
import { simpleSuccessToast, toastError, toastSuccess } from "@/utils/toasters";
import { handleErrorRequest } from "@/utils/error-handler";
import { EventsType } from "../calendar-helpers";
import { Dispatch, SetStateAction } from "react";
import { useRouter } from "next/router";
import { Loader2 } from "lucide-react";
import TagModal from "../../../../pages/tags/component/TagModal";
import useTagModals from "../../../../pages/tags/hooks/useTagModals";
import { useChatStore, useUserStore } from "../../../../store";
import { capitalizeString, sleep } from "@/utils/handlers";
import { revertButtonTexts } from "../../publish/publish-helpers";

type Props = {
  event: EventType;
  landingPage?: boolean;
  renderPostStatusBanner?: boolean;
  componentSize?: "large" | "medium" | "small";
  allTags: TagType[];
  setEvents: Dispatch<SetStateAction<EventsType>>;
  dayId: string;
  hourId: string;
  setPageLoading: Dispatch<SetStateAction<boolean>>;
  refreshClusters?: (
    action: "FETCH_SELF" | "REFRESH_CLUSTERS"
  ) => Promise<void>;
  handleClosePopover?: () => void;
};

export const socialBackgrounds: {
  [key: string]: {
    width: number;
    background: string;
    withoutTrashWidth: number;
  };
} = {
  FACEBOOK: {
    width: 87.3,
    withoutTrashWidth: 87,
    background: "rgba(71, 100, 246, 0.15)",
  },
  INSTAGRAM: {
    width: 88.59,
    withoutTrashWidth: 2,
    background: "rgba(255, 84, 62, 0.15)",
  },
  X: {
    width: 47.2,
    withoutTrashWidth: 2,
    background: "rgba(3, 7, 18, 0.15)",
  },
  PINTEREST: {
    width: 83.23,
    withoutTrashWidth: 2,
    background: "rgba(203, 31, 39, 0.15)",
  },
  LINKEDIN: {
    width: 80.76,
    withoutTrashWidth: 2,
    background: "rgba(0, 118, 178, 0.15)",
  },
  BUSINESS: {
    width: 87,
    withoutTrashWidth: 2,
    background: "rgba(76, 175, 80, 0.15)",
  },
};

const PostPopover = ({
  event,
  landingPage = false,
  renderPostStatusBanner = true,
  componentSize,
  allTags,
  setEvents,
  handleClosePopover,
  dayId,
  hourId,
  setPageLoading,
  refreshClusters,
}: Props) => {
  const { poster, postTime, tags, theSocials, id: clusterId } = event;

  const firstRender = useRef(true);
  // Validate postTime before creating Date object to prevent "invalid time value" errors
  const validateDate = (dateStr: string): Date => {
    try {
      const date = new Date(dateStr);
      return !isNaN(date.getTime()) ? date : new Date();
    } catch (e) {
      return new Date();
    }
  };

  const [date, setDate] = useState<Date>(validateDate(postTime));
  const [tabs, setTabs] = useState<SupportedSocialPlatforms[]>(
    Object.keys(theSocials).sort((a, b) => {
      const order = {
        FACEBOOK: 1,
        INSTAGRAM: 2,
        X: 3,
        PINTEREST: 4,
        LINKEDIN: 5,
        BUSINESS: 6,
      };
      const orderA = order[a as keyof typeof order] || 999;
      const orderB = order[b as keyof typeof order] || 999;
      return orderA - orderB;
    }) as SupportedSocialPlatforms[]
  );
  const [globalUser] = useUserStore((state) => [state.globalUser]);
  const [currentTab, setCurrentTab] = useState(tabs[0]);
  const { handleTriggerChat } = useChatStore();
  const status = theSocials[currentTab as SupportedSocialPlatforms]?.status;
  const [open, setOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [isButtonLoading, setIsButtonLoading] = useState(false);
  const formattedDate = validateDate(postTime).toLocaleString("en-US", {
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
  const {
    showCreateTagModal,
    closeCreate,
    createTag,
    createLoading,
    openCreate,
    // dataTags: allTagsData,
  } = useTagModals();
  const handleSelect = (newDay: Date | undefined) => {
    if (!newDay) return;

    // Get the time portion from the current date
    const currentDate = validateDate(postTime);
    const hours = currentDate.getHours();
    const minutes = currentDate.getMinutes();

    // Set the time portion on the new date
    const newDateFull = new Date(newDay);
    newDateFull.setHours(hours);
    newDateFull.setMinutes(minutes);

    // Update the local date state for the calendar UI
    setDate(newDateFull);

    // Optionally, you could update the post date immediately on selection
    // but we're choosing to wait for the user to click "Schedule Post"
    // updatePostDate(event.id, newDateFull);
  };

  const handleDelete = async ({
    deleteType,
    clusterId,
    socialtype,
  }: {
    clusterId: string;
    deleteType: "Delete Post" | "Delete Post Cluster";
    socialtype: SupportedSocialPlatforms;
  }) => {
    try {
      setPageLoading(true);
      if (deleteType === "Delete Post Cluster") {
        //deletes everything at a time whole cluster
        await deleteCluster(clusterId);
      } else {
        //deletes per soocial only
        await deleteSocialInCluster({ clusterId, socialtype });
      }
      if (refreshClusters) {
        await refreshClusters("FETCH_SELF");
      } else {
        setEvents((prevEvents) => {
          const updatedEvents = { ...prevEvents };

          // Find the event in the current day/hour
          const eventIndex = updatedEvents[dayId][hourId].findIndex(
            (eventItem) => eventItem.id === event.id
          );

          if (eventIndex !== -1) {
            if (deleteType === "Delete Post Cluster") {
              // For cluster deletion, remove the entire event
              updatedEvents[dayId][hourId] = updatedEvents[dayId][
                hourId
              ].filter((eventItem) => eventItem.id !== event.id);
              handleTriggerChat();
            } else {
              // For single social deletion, update theSocials
              // Create a copy of the event
              const updatedEvent = {
                ...updatedEvents[dayId][hourId][eventIndex],
              };

              // Remove the specific social platform from theSocials
              if (
                updatedEvent.theSocials &&
                updatedEvent.theSocials[socialtype]
              ) {
                const updatedSocials = { ...updatedEvent.theSocials };
                delete updatedSocials[socialtype];

                // If there are still other social platforms, update the event
                if (Object.keys(updatedSocials).length > 0) {
                  updatedEvent.theSocials = updatedSocials;
                  updatedEvents[dayId][hourId][eventIndex] = updatedEvent;
                } else {
                  // If no social platforms left, remove the entire event
                  updatedEvents[dayId][hourId] = updatedEvents[dayId][
                    hourId
                  ].filter((eventItem) => eventItem.id !== event.id);
                  handleTriggerChat();
                }
              }
            }

            // Clean up empty arrays and days
            if (updatedEvents[dayId][hourId].length === 0) {
              delete updatedEvents[dayId][hourId];
            }
            if (Object.keys(updatedEvents[dayId]).length === 0) {
              delete updatedEvents[dayId];
            }
          }
          return updatedEvents;
        });
      }
      if (deleteType === "Delete Post") {
        let socialName = socialtype.toLowerCase();
        if (socialtype == "BUSINESS") {
          socialName = "google business";
        }
        simpleSuccessToast(`${capitalizeString(socialName)} post deleted`);
      } else {
        simpleSuccessToast(`Post cluster deleted`);
      }
      setPageLoading(false);
    } catch (error) {
      toastError(`Failed to delete post`);
      setPageLoading(false);
    }
  };

  const handleMoveToDrafts = async (clusterId: string) => {
    try {
      setPageLoading(true);
      setIsButtonLoading(true);
      await moveToDraft(clusterId);
      if (refreshClusters) {
        await refreshClusters("REFRESH_CLUSTERS");
      } else {
        setEvent((prev) => ({
          ...prev,
          status: "DRAFT",
        }));
      }
      toastSuccess(
        "Post moved to Drafts",
        `Post was moved to drafts successfully`
      );
      setPageLoading(false);
      setIsButtonLoading(false);
    } catch (error) {
      toastError(`Failed to move post to drafts`);
      setPageLoading(false);
      setIsButtonLoading(false);
    }
  };

  const actionHandlers: { [key: string]: (clusterId: string) => void } = {
    //@ts-ignore
    Delete: handleDelete,
    "Move to Drafts": handleMoveToDrafts,
  };
  // const shortcuts: { [key: string]: string } = {
  //   Delete: "⌘2",
  //   "Move to Drafts": "⌘3",
  //   "Post Now": "⌘4",
  // };
  const router = useRouter();

  const actions = {
    DRAFT: ["Delete Post", "Delete Post Cluster"],
    SCHEDULED: ["Move to Drafts", "Delete Post", "Delete Post Cluster"],
    POSTED: ["Delete Post Cluster"],
    FAILED: ["Delete Post", "Delete Post Cluster"],
  };
  const setEvent = (updateFn: (newEvent: EventType) => EventType) => {
    setEvents((prevEvents) => {
      const prevEventsCopy = { ...prevEvents };
      prevEventsCopy[dayId][hourId] = prevEventsCopy[dayId][hourId].map(
        (eventItem) =>
          eventItem.id === event.id ? updateFn(eventItem) : eventItem
      );
      return prevEventsCopy;
    });
  };

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const isCmdPressed = event.metaKey || event.ctrlKey;
      if (isCmdPressed) {
        switch (event.key) {
          case "2":
            event.preventDefault();
            actions[status]?.includes("Delete Post") &&
              handleDelete({
                clusterId: clusterId,
                socialtype: currentTab,
                deleteType: "Delete Post",
              });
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
  }, [status, handleDelete, handleMoveToDrafts, actions]);

  const handlePostNow = async () => {
    try {
      const currentDate = new Date();
      setPageLoading(true);
      setIsButtonLoading(true);
      const d = await scheudlePost(event.generationStageId, true, [event.id]);
      if (refreshClusters) {
        await refreshClusters("REFRESH_CLUSTERS");
      } else {
        const resultsSocials: any[] = Object.values(d);
        const newSocialsData: any = {};

        for (const platformsResult of resultsSocials) {
          const socialsFinal: any = Object.values(platformsResult);

          for (const social of socialsFinal) {
            newSocialsData[social.content.platform] = {
              status: social.status,
              postUrl: social.content.postUrl,
            };
          }
        }

        const firstResult = Object.values(d)[0] as any;
        const firstPlatform = Object.keys(firstResult)[0];
        const updatedStatus = firstResult[firstPlatform].status as PostStatus;
        // Calculate the new dayId and hourId based on the current date
        const newDayId = convertDateToDayId(currentDate);
        const newHourId = convertDateToHourId(currentDate);
        const oldDayId = dayId;
        const oldHourId = hourId;

        // Only update the events structure if the date has actually changed
        if (newDayId !== oldDayId || newHourId !== oldHourId) {
          // Use the helper function to update the events structure with the status from the API
          setEvents((prevEvents) =>
            updateEventInCalendar(
              {
                ...prevEvents,
                // theSocials: Object.assign(
                //   {},
                //   ...Object.values(prevEvents.theSocials ?? {}).map((l: any) => ({
                //     [l.platform]: {
                //       ...l,
                //       ...(newSocialsData?.[l.platform] ?? {}),
                //     },
                //   }))
                // ),
              },
              {
                ...event,
                theSocials: Object.assign(
                  {},
                  ...Object.values(event.theSocials).map((l: any) => ({
                    [l.platform]: {
                      ...l,
                      ...(newSocialsData?.[l.platform] ?? {}),
                    },
                  }))
                ),
              },
              oldDayId,
              oldHourId,
              currentDate,
              updatedStatus
            )
          );
        } else {
          // If the day/hour hasn't changed, just update the event's properties
          setEvent((prevEvent) => ({
            ...prevEvent,
            postTime: currentDate.toISOString(),
            status: updatedStatus,
            theSocials: Object.assign(
              {},
              ...Object.values(prevEvent.theSocials).map((l: any) => ({
                [l.platform]: {
                  ...l,
                  ...(newSocialsData?.[l.platform] ?? {}),
                },
              }))
            ),
          }));
        }
        // Update the date picker state to match
        setDate(currentDate);
      }

      toastSuccess("Post Shared Successfully!", "Your content is now live.");
      setPageLoading(false);
      setIsButtonLoading(false);
    } catch (err: any) {
      console.log(err);
      setIsButtonLoading(false);
      setPageLoading(false);
      const errors = err?.response?.data?.errors;
      if (errors && errors.length) {
        toastError("Failed to schedule post!", errors[0].error);
      } else {
        toastError("Failed to schedule post!", handleErrorRequest(err));
      }
    }
  };

  const handleSchedule = async () => {
    try {
      setPageLoading(true);
      setIsButtonLoading(true);

      // Call the API function to reschedule the post and get the response
      await reSchedulePost(event.id, date);
      await sleep(500);
      if (status === "DRAFT") {
        await scheudlePost(event.generationStageId, false, [event.id]);
      }

      if (refreshClusters) {
        await refreshClusters("REFRESH_CLUSTERS");
      } else {
        // in this case the status is always scheduled
        const updatedStatus = "SCHEDULED";

        // Calculate the new dayId and hourId based on the selected date
        const newDayId = convertDateToDayId(date);
        const newHourId = convertDateToHourId(date);
        const oldDayId = dayId;
        const oldHourId = hourId;

        // Only update the events structure if the date has actually changed
        if (newDayId !== oldDayId || newHourId !== oldHourId) {
          // Use the helper function to update the events structure with the status from the API
          setEvents((prevEvents) =>
            updateEventInCalendar(
              prevEvents,
              event,
              oldDayId,
              oldHourId,
              date,
              updatedStatus
            )
          );
        } else {
          // If the day/hour hasn't changed, just update the event's properties
          setEvent((prevEvent) => ({
            ...prevEvent,
            postTime: date.toISOString(),
            status: updatedStatus,
          }));
        }
      }

      toastSuccess(
        "Posts Scheduled!",
        "Your content has been successfully scheduled."
      );
      setCalendarOpen(false); // Close the calendar popover
      setPageLoading(false);
      setIsButtonLoading(false);
    } catch (err: any) {
      setIsButtonLoading(false);
      setPageLoading(false);
      const errors = err?.response?.data?.errors;
      if (errors && errors.length) {
        toastError("Failed to schedule post!", errors[0].error);
      } else {
        toastError("Failed to schedule post!", handleErrorRequest(err));
      }
    }
  };

  const handleViewPost = (postUrl: string) => {
    window.open(postUrl, "_blank");
  };

  const handleAddTag = async (tagId: string) => {
    const tagToAdd = allTags.find(({ id }) => tagId === id);
    if (!tagToAdd) return;
    try {
      setEvent((prevEvent) => ({
        ...prevEvent,
        tags: [...prevEvent.tags, { ...tagToAdd, index: 0 }],
      }));
      if (refreshClusters) {
        setPageLoading(true);
      }
      await addTagToCluster(event.id, tagId);
      if (refreshClusters) {
        await refreshClusters("FETCH_SELF");
        toastSuccess("Tag added successfully!");
        setPageLoading(false);
      }
    } catch (error: any) {
      setPageLoading(false);
      setEvent((prev) => ({
        ...prev,
        tags: prev.tags.filter((tag) => tag.id !== tagId),
      }));
      const errors = error?.response?.data?.errors;
      if (errors && errors.length) {
        toastError("Failed to add tag!", errors[0].error);
      } else {
        toastError("Failed to add tag!", handleErrorRequest(error));
      }
    }
  };

  const handleRemoveTag = async (tagId: string) => {
    const theTag = event.tags.find(({ id }) => tagId === id);
    try {
      setPageLoading(true);
      setEvent((prevEvent) => ({
        ...prevEvent,
        tags: prevEvent.tags.filter((tag) => tag.id !== tagId),
      }));
      if (refreshClusters) {
        setPageLoading(true);
      }
      await removeTagFromCluster(event.id, tagId);
      if (refreshClusters) {
        await refreshClusters("FETCH_SELF");
      }
      toastSuccess("Tag removed", "Tag removed successfully");
      setPageLoading(false);
    } catch (error: any) {
      setPageLoading(false);
      setEvent((prev) => ({
        ...prev,
        tags: [...prev.tags, ...(theTag ? [theTag] : [])],
      }));
      const errors = error?.response?.data?.errors;
      if (errors && errors.length) {
        toastError("Failed to remove tag!", errors[0].error);
      } else {
        toastError("Failed to remove tag!", handleErrorRequest(error));
      }
    }
  };

  const buttonConfig = {
    DRAFT: {
      text: "Schedule",
      onClick: () => handleSchedule(),
      hasDropdown: true,
      popOverThemeColor: "#374151",
    },
    SCHEDULED: {
      text: "Post Now",
      onClick: () => handlePostNow(),
      hasDropdown: false,
      popOverThemeColor: "#0EA5E9",
    },
    POSTED: {
      text: "View Post",
      onClick: (postUrl: string) => handleViewPost(postUrl),
      hasDropdown: false,
      popOverThemeColor: "#22C55E",
    },
    FAILED: {
      text: "Delete post",
      onClick: () =>
        handleDelete({
          clusterId: event.id,
          socialtype: currentTab,
          deleteType: "Delete Post",
        }),
      hasDropdown: false,
      popOverThemeColor: "#E23636",
    },
  };

  const {
    text: buttonText,
    onClick: buttonOnClick,
    popOverThemeColor,
  } = buttonConfig[status];

  return (
    <>
      <div id="postPopover" className={styles.postPopover}>
        {(!landingPage && (
          <>
            {renderPostStatusBanner && (
              <div
                style={{ background: popOverThemeColor }}
                className={styles.postStatusBanner}
              >
                <b className={styles.postStatus}>{status}</b>
                {/* {status !== "DRAFT" && ( */}
                <p>
                  {dateWithoutYear}
                  <span>{timePart}</span>
                </p>
                {/* )} */}
              </div>
            )}
            <div className={styles.controlsRow}>
              <div className={styles.leftPart}>
                <Tooltip delayDuration={10}>
                  <TooltipTrigger>
                    <img
                      src={poster.avatar}
                      alt={"Created by " + poster.name}
                    />
                  </TooltipTrigger>
                  <TooltipContent
                    align="start"
                    className={"tooltip"}
                    // sideOffset={20}
                    side="top"
                  >
                    <p>Created by {poster.name}</p>
                  </TooltipContent>
                </Tooltip>

                <DropdownMenu open={tagOpen} onOpenChange={setTagOpen}>
                  <DropdownMenuTrigger style={{ width: "fit-content" }}>
                    <div className={styles.iconContainer}>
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
                      selecteds={allTags.filter(({ id }) =>
                        event.tags.find((tag) => tag.id === id)
                      )}
                      openCreate={() => {
                        setTagOpen(false);
                        handleClosePopover?.();
                        openCreate();
                      }}
                      onClick={(dd) => {
                        // Extract just the id from the dropdown item
                        console.log({ tagInfo: dd });
                        const { id } = dd;
                        const tagExists = event.tags.some(
                          (tag) => tag.id === id
                        );
                        if (tagExists) {
                          handleRemoveTag(id);
                        } else {
                          handleAddTag(id);
                        }
                      }}
                      setData={() => {}}
                      data={allTags.map(({ id, name, hex }) => ({
                        id,
                        name,
                        color: hex,
                      }))}
                      type={"Tags"}
                    />
                  </DropdownMenuContent>
                </DropdownMenu>
                {status !== "POSTED" && (
                  <div className={styles.iconContainer}>
                    <DropdownMenu
                      open={open}
                      onOpenChange={(newOpen) => {
                        document.body.style.pointerEvents = "all";
                        setOpen(newOpen);
                      }}
                    >
                      <DropdownMenuTrigger style={{ width: "fit-content" }}>
                        <HorizontalDots className={styles.horizontalDotsIcon} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        id="postPopover"
                        style={{ padding: 0, width: "161px", border: "none" }}
                        align="start"
                        side="bottom"
                        sideOffset={5}
                      >
                        <ul className={styles.moreActions}>
                          {actions[status]?.map((action, index) => (
                            <li
                              className={cx(
                                styles.eachAction,
                                (action === "Delete Post" ||
                                  action === "Delete Post Cluster") &&
                                  styles.deleteAction
                              )}
                              key={index}
                              onClick={() => {
                                setOpen(false);
                                if (action === "Delete Post") {
                                  handleDelete({
                                    socialtype: currentTab,
                                    clusterId: event.id,
                                    deleteType: "Delete Post",
                                  });
                                } else if (action === "Delete Post Cluster") {
                                  handleDelete({
                                    socialtype: currentTab,
                                    clusterId: event.id,
                                    deleteType: "Delete Post Cluster",
                                  });
                                } else {
                                  actionHandlers[action](event.id);
                                }
                              }}
                            >
                              <span>{action}</span>{" "}
                              {/* <span className={styles.shortCut}>
                                {shortcuts[action]}
                              </span> */}
                            </li>
                          ))}
                        </ul>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>
              <div className={styles.rightPart}>
                {status === "DRAFT" && (
                  <Button
                    onClick={() => {
                      router.push(
                        `/publish/${event.generationStageId}?only1Cluster=${event.id}`
                      );
                    }}
                    className={styles.editBtn}
                    variant="default"
                  >
                    Edit
                  </Button>
                )}
                {["SCHEDULED"].includes(status) && (
                  <>
                    <Popover
                      open={calendarOpen}
                      onOpenChange={(open) => {
                        setCalendarOpen(open);
                      }}
                    >
                      <PopoverTrigger asChild>
                        <div
                          tabIndex={0}
                          className={`${styles.iconContainer} cursor-pointer`}
                        >
                          <CalendarEdit className={styles.calendarEditIcon} />
                        </div>
                      </PopoverTrigger>
                      <PopoverContent
                        alignOffset={-38}
                        align="end"
                        style={{ pointerEvents: "all" }}
                        id="postPopover"
                        className="w-auto p-0"
                      >
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={(d) => handleSelect(d)}
                          initialFocus
                          className="cursor-pointer"
                        />
                        <TimePicker12Demo
                          setDate={(d: any) => setDate(d)}
                          date={date}
                        />
                        <Button
                          className={`${styles.confirmDate} ${
                            isButtonLoading ? styles.loadingButton : ""
                          }`}
                          variant="purple"
                          onClick={handleSchedule}
                          disabled={isButtonLoading}
                        >
                          {isButtonLoading ? (
                            <>
                              <Loader2
                                className={cx(
                                  "animate-spin",
                                  styles.actionLoading
                                )}
                              />
                              <span>{"Scheduling..."}</span>
                            </>
                          ) : (
                            "Schedule Post"
                          )}
                        </Button>
                      </PopoverContent>
                    </Popover>

                    <Button
                      onClick={() => {
                        router.push(
                          `/publish/${event.generationStageId}?only1Cluster=${event.id}`
                        );
                      }}
                      className={styles.editBtn}
                      variant="default"
                    >
                      Edit
                    </Button>
                  </>
                )}
                <div className={styles.buttonWithDropdown}>
                  {status === "DRAFT" ? (
                    <>
                      <Popover
                        open={calendarOpen}
                        onOpenChange={(open) => {
                          if (open) {
                            document.body.style.pointerEvents = "";
                          }
                          setCalendarOpen(open);
                        }}
                      >
                        <PopoverTrigger asChild>
                          <button
                            disabled={isButtonLoading}
                            className={
                              isButtonLoading
                                ? cx(styles.loadingButton, styles.noShimmer)
                                : ""
                            }
                          >
                            {isButtonLoading ? (
                              <>
                                <span>Loading...</span>
                              </>
                            ) : (
                              buttonText
                            )}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent
                          alignOffset={-38}
                          align="end"
                          id="postPopover"
                          className="w-auto p-0"
                        >
                          <Calendar
                            mode="single"
                            selected={date}
                            onSelect={(d) => handleSelect(d)}
                            initialFocus
                            className="cursor-pointer"
                          />
                          <TimePicker12Demo
                            setDate={(d: any) => setDate(d)}
                            date={date}
                          />
                          <Button
                            className={`${styles.confirmDate} ${
                              isButtonLoading ? styles.loadingButton : ""
                            }`}
                            variant="purple"
                            onClick={handleSchedule}
                            disabled={isButtonLoading}
                          >
                            {isButtonLoading ? (
                              <>
                                <Loader2
                                  className={cx(
                                    "animate-spin",
                                    styles.actionLoading
                                  )}
                                />
                                <span>{"Scheduling..."}</span>
                              </>
                            ) : (
                              "Schedule Post"
                            )}
                          </Button>
                        </PopoverContent>
                      </Popover>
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
                          <div className={styles.btnDropdownTrigger}>
                            <span></span>
                            <ChevronDown />
                          </div>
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
                              // border: "none",
                              minWidth: "118.66px!important",
                              maxWidth: "118.66px!important",
                              // outline: "none",
                            }}
                            onSelect={handlePostNow}
                            noStyle
                          >
                            <ul className={styles.moreActions}>
                              <li className={cx(styles.eachAction)}>
                                <span>Post Now</span>
                                <span className={styles.shortCut}>
                                  {/* {shortcuts["Post Now"]} */}
                                </span>
                              </li>
                            </ul>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </>
                  ) : (
                    <button
                      onClick={() =>
                        buttonOnClick(event.theSocials[currentTab].postUrl)
                      }
                      disabled={isButtonLoading}
                      className={isButtonLoading ? styles.loadingButton : ""}
                    >
                      {isButtonLoading ? (
                        <>
                          <Loader2
                            className={cx("animate-spin", styles.actionLoading)}
                          />
                          <span>{buttonText}</span>
                        </>
                      ) : (
                        buttonText
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className={styles.tagsRow}>
              {tags.slice(0, 3).map(({ hex, name, id }) => (
                <Tag
                  key={id}
                  id={id}
                  onRemove={handleRemoveTag}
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
            {theSocials[currentTab]?.status === "FAILED" && (
              <div className={styles.errorContainer}>
                <ErrorIcon />
                <p>
                  {theSocials[currentTab]?.errorPost ??
                    "We couldn't post your content due to an unexpected error, Please try again later."}
                </p>
              </div>
            )}
            <hr />
          </>
        )) ||
          null}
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
                      width: socialBackgrounds[socialName].width + "px",
                    }
                  : {}
              }
              className={cx(
                currentTab === socialName && styles.activeEachSocial,
                styles.eachSocialDiv
              )}
            >
              {!!theSocials?.[socialName] &&
                theSocials?.[socialName]?.status === "FAILED" && (
                  <FailedSvg className={styles.failedSvgreview} />
                )}
              {LogoRenderer(
                socialName,
                currentTab === socialName ? true : false
              )}
              {currentTab === socialName && (
                <p>{socialName.toLowerCase().replace("_", " ")}</p>
              )}
            </div>
          ))}
        </div>
        <div
          style={{
            //@ts-ignore
            overflow: theSocials[currentTab].threads?.length
              ? "auto"
              : "hidden",
            maxHeight: "500px",
          }}
          className={cx(styles.unifiedPostConainer)}
        >
          <UnifiedPost
            isThread={
              !!(currentTab === "X" && theSocials[currentTab].threads?.length)
            } //@ts-ignore
            threads={theSocials[currentTab].threads}
            componentSize={"large"}
            avatar={
              globalUser?.connectedSocialsByName?.[currentTab]?.avatar || ""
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
            buttonText={revertButtonTexts(
              theSocials.BUSINESS?.button || "none"
            )}
            title={
              currentTab === "PINTEREST"
                ? theSocials.PINTEREST?.title
                : theSocials.BUSINESS?.title
            }
            content={theSocials[currentTab].text}
            date={validateDate(postTime)}
            postType={theSocials[currentTab].postType}
            username={
              globalUser?.connectedSocialsByName?.[currentTab]?.username || ""
            }
            variant={currentTab}
            imgs={theSocials[currentTab].photos}
          />
        </div>
      </div>
      {/* <TagModal
        mode="create"
        visible={showCreateTagModal}
        onClose={closeCreate}
        onSubmit={createTag}
        defaultName=""
        defaultColor="#7C3AED"
        loading={createLoading}
      /> */}
    </>
  );
};

export default PostPopover;
