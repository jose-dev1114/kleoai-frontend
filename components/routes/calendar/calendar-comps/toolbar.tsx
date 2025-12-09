import styles from "../publish.module.sass";
import PlusIcon from "@/icons/plus.svg";
import cx from "classnames";
import { format, subMonths, subWeeks, addMonths, addWeeks } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ArrowIcon from "@/icons/dropdown-arrow.svg";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import DropDownArrow from "@/icons/dropdown-arrow.svg";
import ClockIcon from "@/icons/clock.svg";
import Dropdown from "./post-dropdown";
import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import Button from "@/components/button/button";
import {
  ChannelType,
  PostStatus,
  MemberType,
  TagType,
  CalendarViews,
  getMainCityFromTimezone,
  EventType,
  EventsType,
} from "../calendar-helpers";
import TagModal from "../../../../pages/tags/component/TagModal";
import useTagModals from "../../../../pages/tags/hooks/useTagModals";

const filters: ("Channels" | "Members" | "Tags")[] = [
  "Channels",
  "Members",
  "Tags",
];

const statusFilter: (PostStatus | "ALL_POSTS")[] = [
  "ALL_POSTS",
  "DRAFT",
  "SCHEDULED",
  "POSTED",
  "FAILED",
];

type Props = {
  setCurrentMonth: Dispatch<SetStateAction<Date>>;
  setCurrentView: Dispatch<SetStateAction<CalendarViews>>;
  currentView: CalendarViews;
  currentMonth: Date;
  channels: ChannelType[];
  setChannels: React.Dispatch<React.SetStateAction<ChannelType[]>>;
  members: MemberType[];
  setMemebers: React.Dispatch<React.SetStateAction<MemberType[]>>;
  tags: TagType[];
  setTags: React.Dispatch<React.SetStateAction<TagType[]>>;
  handleCreateSinglePost: (date: Date) => void;
  handleSelectTodaysSlot: () => void;
  newPostsLoading: boolean;
  filter: PostStatus | "ALL_POSTS";
  setFilter: Dispatch<SetStateAction<PostStatus | "ALL_POSTS">>;
  setEvents: Dispatch<SetStateAction<EventsType>>;
};

const CustomToolbar = ({
  setCurrentMonth,
  setCurrentView,
  currentView,
  currentMonth,
  channels,
  members,
  setChannels,
  setMemebers,
  setTags,
  tags,
  handleCreateSinglePost,
  handleSelectTodaysSlot,
  newPostsLoading,
  filter,
  setEvents,
  setFilter,
}: Props) => {
  const [localView, setLocalView] = useState<CalendarViews>(currentView);

  const goToBack = () => {
    if (currentView === "MONTH") {
      setEvents({});
      setCurrentMonth((currentMonth) => subMonths(currentMonth, 1));
    } else if (currentView === "WEEK")
      setCurrentMonth((currentMonth) => subWeeks(currentMonth, 1));
  };

  const goToNext = () => {
    if (currentView === "MONTH") {
      setEvents({});
      setCurrentMonth((currentMonth) => addMonths(currentMonth, 1));
    } else if (currentView === "WEEK")
      setCurrentMonth((currentMonth) => addWeeks(currentMonth, 1));
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
  };
  const {
    showCreateTagModal,
    closeCreate,
    createTag: originalCreateTag,
    createLoading,
    openCreate,
    dataTags: allTagsData,
  } = useTagModals();

  // Define a custom handler for tag creation that automatically selects the new tag
  const handleCreateTag = async (name: string, color: string) => {
    const newTag = await originalCreateTag(name, color);

    return newTag;
  };

  const menubar = useRef<HTMLElement>(null);
  return (
    <>
      <nav className={styles.toolBar}>
        <div
          className={`${styles.leftPart} ${
            currentView === "LIST" ? "opacity-0" : ""
          }`}
        >
          <button className={styles.backBtn} onClick={goToBack}>
            <DropDownArrow />
          </button>
          <button className={styles.todayBtn} onClick={goToToday}>
            Today
          </button>
          <button className={styles.nextBtn} onClick={goToNext}>
            <DropDownArrow />
          </button>
          <h3>{format(currentMonth, "MMM YYY")}</h3>
        </div>

        <div className={styles.rightPart}>
          <div className={styles.timeZone}>
            <p>{getMainCityFromTimezone()}</p>
            <ClockIcon />
          </div>

          <NavigationMenu style={{ zIndex: 1 }} ref={menubar}>
            <NavigationMenuList>
              {filters.map((type) => (
                <NavigationMenuItem key={type}>
                  <NavigationMenuTrigger className={styles.navButton}>
                    <p className={styles.typeName}>{type}</p>
                    {(type === "Channels" &&
                      channels.filter(({ selected }) => selected).length > 0) ||
                    (type === "Members" &&
                      members.filter(({ selected }) => selected).length > 0) ||
                    (type === "Tags" &&
                      tags.filter(({ selected }) => selected).length > 0) ? (
                      <p className={styles.filterAmount}>
                        {type === "Channels"
                          ? channels.filter(({ selected }) => selected).length
                          : type === "Members"
                          ? members.filter(({ selected }) => selected).length
                          : tags.filter(({ selected }) => selected).length}
                      </p>
                    ) : null}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="transition-opacity duration-50 ease-in-out">
                    <NavigationMenuLink
                      onSelect={(e: any) => {
                        e.preventDefault();
                        if (e.target.id !== "list-item") {
                        }
                      }}
                    >
                      <Dropdown
                        openCreate={() => openCreate()}
                        selecteds={
                          type === "Channels"
                            ? channels.filter(({ selected }) => selected)
                            : type === "Members"
                            ? members.filter(({ selected }) => selected)
                            : tags.filter(({ selected }) => selected)
                        }
                        parentDiv={menubar}
                        setData={
                          type === "Channels"
                            ? setChannels
                            : type === "Members"
                            ? setMemebers
                            : setTags
                        }
                        data={
                          type === "Channels"
                            ? channels.sort((a, b) => {
                                const order = {
                                  FACEBOOK: 1,
                                  INSTAGRAM: 2,
                                  X: 3,
                                  PINTEREST: 4,
                                  LINKEDIN: 5,
                                  BUSINESS: 6,
                                };
                                const orderA =
                                  order[a.type as keyof typeof order] || 999;
                                const orderB =
                                  order[b.type as keyof typeof order] || 999;
                                return orderA - orderB;
                              })
                            : type === "Members"
                            ? members
                            : allTagsData
                        }
                        type={type}
                      />
                    </NavigationMenuLink>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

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
                // transform: "translateX(4px)",
                padding: 0,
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
          <Tabs value={localView} defaultValue={localView}>
            <TabsList>
              <TabsTrigger
                value={"MONTH"}
                onClick={() => {
                  setLocalView("MONTH");
                  setTimeout(() => {
                    setCurrentView("MONTH");
                  }, 70);
                }}
              >
                Month
              </TabsTrigger>
              <TabsTrigger
                value={"WEEK"}
                onClick={() => {
                  setLocalView("WEEK");
                  setTimeout(() => {
                    setCurrentView("WEEK");
                  }, 70);
                }}
              >
                Week
              </TabsTrigger>
              <TabsTrigger
                value={"LIST"}
                onClick={() => {
                  setLocalView("LIST");
                  setCurrentView("LIST");
                }}
              >
                List
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <DropdownMenu>
            <DropdownMenuTrigger
              style={{
                border: "none",
                height: "100%",
                outline: "none",
              }}
            >
              <Button
                disabled={newPostsLoading}
                iconClassName={
                  newPostsLoading ? `${styles.loader} animate-spin` : undefined
                }
                className={styles.newBtn}
                icon={newPostsLoading ? Loader2 : PlusIcon}
                variant="purple"
              >
                {newPostsLoading ? "Creating..." : "New"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              style={{
                border: "none",
                padding: "0",
                outline: "none",
                minWidth: "100px!important",
                width: "168.66px",
              }}
              align="end"
            >
              <DropdownMenuItem style={{}} onSelect={() => {}} noStyle>
                <ul className={styles.moreActions}>
                  <li
                    onClick={() => handleCreateSinglePost(new Date())}
                    className={cx(styles.eachAction)}
                  >
                    <span>Single Post</span>
                    <span className={styles.shortCut}>{"⌘P"}</span>
                  </li>
                  <li
                    onClick={handleSelectTodaysSlot}
                    className={cx(styles.eachAction)}
                  >
                    <span>Multiple Posts</span>
                    {/* <span className={styles.shortCut}>{"⌘M"}</span> */}
                  </li>
                </ul>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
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
export default CustomToolbar;
