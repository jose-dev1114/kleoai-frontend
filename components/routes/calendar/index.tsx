import { useEffect, useRef, useState } from "react";
import { CalendarViews, getMembers, PostStatus } from "./calendar-helpers";
import MonthlyCalendar from "./calendar-views/monthly/monthly";
import styles from "./publish.module.sass";
import CustomToolbar from "./calendar-comps/toolbar";
import { ChannelType, MemberType, TagType } from "./calendar-helpers";
import WeeklyCalendar from "./calendar-views/weekly/weekly";
import FloatingBar from "./calendar-comps/floating-bar";
import { useRouter } from "next/router";
import {
  createClusterContainer,
  createDraftClusters,
  fetchUserTags,
  SupportedSocialPlatforms,
} from "@/utils/api.service";
import { useModalStore, usePublishStore, useTagsStore } from "../../../store";
import { DEFAULT_SOCIALS, parseSlotId } from "@/lib/utils";
import { useUserStore } from "../../../store";
import { addMonths, format } from "date-fns";
import { startLoading, stopLoading } from "@/utils/loadings";
import Listly from "./calendar-views/listly/listly";
import { toastError } from "@/utils/toasters";
import { Loader2 } from "lucide-react";
import {
  EventsType,
  LoadedMonthRange,
  filterEvents,
  isSameMonthFormat,
  loadEventsWithPreload,
} from "./calendar-helpers";
import { handleErrorRequest } from "@/utils/error-handler";
import { subscribe, EVENTS } from "@/utils/event-bus";
import toast from "react-hot-toast";
import { getFirstConnectedSocial } from "../publish/publish-helpers";

const CalendarPage = () => {
  const [currentView, setCurrentView] = useState<CalendarViews>("MONTH");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const setGlobalPosts = usePublishStore((state) => state.setGlobalPosts);
  const globalUser = useUserStore((state) => state.globalUser);
  const [channels, setChannels] = useState<ChannelType[]>([]);
  const [members, setMemebers] = useState<MemberType[]>([]);
  const [tags, setTags] = useState<TagType[]>([]);
  const setShowModal = useModalStore((state) => state.setShowModal);
  const [statusFilter, setStatusFilter] = useState<PostStatus | "ALL_POSTS">(
    "ALL_POSTS"
  );
  const [selectedSlots, setSelectedSlots] = useState(
    new Map<string, boolean>()
  );
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<EventsType>({});
  const router = useRouter();
  // Function for manual refresh or initial load
  const loadEvents = async () => {
    // Reset loaded months to force a complete reload

    loadedMonthsRef.current = [];
    if (
      globalUser?.OrganizationMembership?.length === 0 &&
      globalUser.organizations.length === 0
    ) {
      return;
    }
    // Force reload all events (used for initial load or manual refresh)
    loadEventsForCalendar(currentMonth, true, true); // Show loading indicator for manual refresh
  };
  const { tags: globalTags, setUserTags } = useTagsStore((state) => state);
  const loadTags = async () => {
    const d = await fetchUserTags();
    setUserTags(d.tags);
  };

  useEffect(() => {
    if (!globalTags) {
      loadTags();
      return;
    }
    const tags =
      globalTags?.map(({ color, id, name }) => ({
        id,
        hex: color,
        name,
        selected: false,
      })) || [];
    setTags(tags);
  }, [globalTags]);
  useEffect(() => {
    if (globalUser?.allConnectedSocials?.length) {
      setChannels(
        globalUser.allConnectedSocials.map(
          ({ socialName, avatar, id, username, name }) => {
            return {
              type: socialName,
              name: name || username,
              avatar,
              id,
              selected: false,
            };
          }
        )
      );
    }
    setMemebers(getMembers(globalUser?.primaryOrganization || ""));
    loadTags();

    // Initial load of events when component mounts
    loadEvents();

    // Subscribe to chat deletion events to reload calendar events
    const unsubscribe = subscribe(EVENTS.CHATS_DELETED, (deletedChatIds) => {
      console.log("Chats deleted, reloading calendar events:", deletedChatIds);
      // Reset loaded months reference to force a complete reload
      loadedMonthsRef.current = [];
      // Force reload all events when chats are deleted
      loadEvents();
    });

    // Cleanup subscription on component unmount
    return () => {
      unsubscribe();
    };
  }, [globalUser?.allConnectedSocials, globalUser?.primaryOrganization]);

  // Track loaded month ranges to avoid duplicate loading
  const loadedMonthsRef = useRef<LoadedMonthRange[]>([]);

  // Helper function to add a loaded range to the ref
  const addLoadedRange = (range: LoadedMonthRange) => {
    loadedMonthsRef.current.push(range);
  };

  // Wrapper for loadEventsWithPreload helper function
  const loadEventsForCalendar = async (
    date: Date,
    forceReload = false,
    showLoading = true
  ) => {
    if (
      globalUser?.OrganizationMembership?.length === 0 &&
      globalUser.organizations.length === 0
    ) {
      return;
    }
    await loadEventsWithPreload(
      date,
      loadedMonthsRef.current,
      forceReload,
      showLoading,
      {
        setLoading,
        setEvents: (updater) => {
          // When forceReload is true, completely replace the events instead of merging
          if (forceReload) {
            setEvents(updater({})); // Start with empty object to replace all events
          } else {
            setEvents(updater); // Normal update (merge)
          }
        },
        addLoadedRange,
      }
    );
  };

  // Effect to load events when currentMonth changes
  useEffect(() => {
    // Check if we're changing months or just weeks within the same month
    const isSameMonthAsPrevious =
      previousMonthRef.current &&
      isSameMonthFormat(currentMonth, previousMonthRef.current);

    // Only load if it's a different month or first load
    if (!isSameMonthAsPrevious) {
      // Always force reload data with loading indicator when changing months
      setEvents({});
      loadEventsForCalendar(currentMonth, true, true);
    }

    // Store current month for next comparison
    previousMonthRef.current = currentMonth;
  }, [currentMonth]);

  // Reference to track previous month
  const previousMonthRef = useRef<Date | null>(null);

  useEffect(() => {
    setSelectedSlots(new Map());
    // setMemebers([]);
    // setTags([]);
    // setChannels([]);
    setStatusFilter("ALL_POSTS");
  }, [currentView]);

  // State to hold the fi ltered events
  const [filteredEvents, setFilteredEvents] = useState<EventsType>(events);
  // Filter events when tags, members, or channels change
  useEffect(() => {
    // Get selected filter values
    const selectedTags = tags
      .filter((tag) => tag.selected)
      .map((tag) => tag.id);
    const selectedMembers = members
      .filter((member) => member.selected)
      .map((member) => member.id);
    const selectedChannels = channels
      .filter((channel) => channel.selected)
      .map((channel) => channel.type);

    // Apply filters using the helper function
    const filteredResult = filterEvents(
      events,
      selectedTags,
      selectedMembers,
      selectedChannels,
      statusFilter
    );
    setFilteredEvents(filteredResult);
  }, [events, tags, members, channels, statusFilter]);

  const [newPostsLoading, setNewPostsLoading] = useState(false);
  const handleCreatePosts = async (
    selectedSocials: {
      social: SupportedSocialPlatforms;
      enabled: boolean;
    }[]
  ) => {
    try {
      startLoading();
      setNewPostsLoading(true);
      const { clusterContainerId } = await createClusterContainer();
      const { ids } = await createDraftClusters(
        clusterContainerId,
        selectedSlots.size
      );

      setGlobalPosts(() => {
        const dates = parseSlotId(selectedSlots);
        const defaultSocials: any = {};
        selectedSocials.forEach(({ social, enabled }) => {
          defaultSocials[social] = {
            ...DEFAULT_SOCIALS.SOCIAL_LEVEL_DEFAULTS,
            ...DEFAULT_SOCIALS[social],
            enabled,
          };
        });
        return dates.map((date, index) => ({
          ...DEFAULT_SOCIALS.POST_LEVEL_DEFAULTS,
          date,
          id: ids[index],
          currentTab: selectedSocials.filter(({ enabled }) => enabled)[0]
            .social,
          theSocials: defaultSocials,
        }));
      });
      stopLoading();
      setNewPostsLoading(false);
      router.push(`/publish/${clusterContainerId}?isNew=true`);
    } catch (error) {
      stopLoading();
      setNewPostsLoading(false);
    }
  };

  const handleSelectTodaysSlot = () => {
    setSelectedSlots((prevChecked) => {
      if (prevChecked.size) return prevChecked;
      const updatedMap = new Map(prevChecked);
      const slotId =
        currentView === "MONTH"
          ? format(new Date(), "dd-MM-yyyy")
          : format(new Date(), "dd-MM-yyyy-HH");
      updatedMap.set(slotId, true);
      return updatedMap;
    });
  };

  const handleCreateSinglePost = async (date?: Date) => {
    try {
      if (!globalUser?.allConnectedSocials?.length) {
        setShowModal("showSocialSettingsModal", true);
        return;
      }
      startLoading();
      setNewPostsLoading(true);
      const { clusterContainerId } = await createClusterContainer();
      const { ids } = await createDraftClusters(clusterContainerId, 1);
      setGlobalPosts(() => {
        if (!globalUser?.allConnectedSocials) return [];
        const defaultSocials: any = {};
        globalUser.allConnectedSocials.forEach(({ socialName }) => {
          defaultSocials[socialName] = {
            ...DEFAULT_SOCIALS.SOCIAL_LEVEL_DEFAULTS,
            ...DEFAULT_SOCIALS[socialName],
            enabled: true,
          };
        });
        return [
          {
            ...DEFAULT_SOCIALS.POST_LEVEL_DEFAULTS,
            date: date ?? new Date(),
            id: ids[0],
            // currentTab:  [0].socialName,
            currentTab: getFirstConnectedSocial(
              globalUser.allConnectedSocials.map((s) => s.socialName)
            ),
            theSocials: defaultSocials,
          },
        ];
      });
      router.push(`/publish/${clusterContainerId}?isNew=true`);
      stopLoading();
      setNewPostsLoading(false);
    } catch (err) {
      toastError("Failed to create post", handleErrorRequest(err));
      stopLoading();
      setNewPostsLoading(false);
    }
  };

  return (
    <div className={styles.publishPage}>
      <CustomToolbar
        handleCreateSinglePost={handleCreateSinglePost}
        handleSelectTodaysSlot={handleSelectTodaysSlot}
        setEvents={setEvents}
        setCurrentMonth={setCurrentMonth}
        setCurrentView={setCurrentView}
        currentView={currentView}
        currentMonth={currentMonth}
        channels={channels}
        members={members}
        newPostsLoading={newPostsLoading}
        setChannels={setChannels}
        setMemebers={setMemebers}
        setTags={setTags}
        tags={tags}
        filter={statusFilter}
        setFilter={setStatusFilter}
      />
      <div
        style={{ margin: currentView === "LIST" ? "0" : "1em" }}
        className={styles.viewContainer}
      >
        {loading && (
          <div className={"pageLoading"}>
            <Loader2 className="animate-spin" />
          </div>
        )}
        {currentView === "MONTH" ? (
          <MonthlyCalendar
            setLoading={setLoading}
            setFilteredEvents={setFilteredEvents}
            setEvents={setEvents}
            selectedSlots={selectedSlots}
            setSelectedSlots={setSelectedSlots}
            pageLoading={loading}
            events={filteredEvents}
            handleCreateSinglePost={handleCreateSinglePost}
            currentMonth={currentMonth}
            tags={tags}
          />
        ) : currentView === "WEEK" ? (
          <WeeklyCalendar
            handleCreateSinglePost={handleCreateSinglePost}
            setLoading={setLoading}
            setEvents={setEvents}
            selectedSlots={selectedSlots}
            setSelectedSlots={setSelectedSlots}
            events={filteredEvents || events}
            currentMonth={currentMonth}
          />
        ) : currentView === "LIST" ? (
          <Listly
            setFilterByStatus={setStatusFilter}
            filterByStatus={statusFilter}
            tags={tags}
            members={members}
            channels={channels}
            handleCreateSinglePost={handleCreateSinglePost}
          />
        ) : (
          <></>
        )}
        <FloatingBar
          newPostsLoading={newPostsLoading}
          numberOfDays={selectedSlots.size}
          handleClear={() => setSelectedSlots(new Map())}
          handleCreatePosts={handleCreatePosts}
        />
      </div>
    </div>
  );
};

export default CalendarPage;
