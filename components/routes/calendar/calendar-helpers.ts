import {
  getCalendarPosts,
  SupportedSocialPlatforms,
} from "@/utils/api.service";
import { PostDataType, TheSocialsType } from "../publish/publish-helpers";
import { orgById } from "../settings/Organization";
import { addMonths, endOfMonth, format, startOfMonth } from "date-fns";
import { handleErrorRequest } from "@/utils/error-handler";
import { toastError, toastSuccess } from "@/utils/toasters";
export const preventFlickering = (open: boolean) => {
  //-- THIS FUNTION PREVENTS THE POPOVER FROM GETTING RE-POSITIONED WHEN SWITCHING TABS
  //-- BY ADDING A !IMPORTANT CSS STYLE TO PREVENT THE LIBRARY FROM RE-POSITIONING IT
  if (open) {
    setTimeout(() => {
      const element = document.querySelector(
        "[data-radix-popper-content-wrapper]"
      );
      if (element) {
        // Generate a unique ID
        const uniqueId = `custom-id-${Math.random().toString(36).substr(2, 9)}`;
        element.setAttribute("id", uniqueId); // Set the unique ID

        const initialTransform = getComputedStyle(element).transform;
        const style = document.createElement("style") as any;
        style.className = "custom-hovercard-style";
        document.head.appendChild(style);

        // Apply the style rule to the unique ID
        style.sheet.insertRule(
          `#${uniqueId} { transform: ${initialTransform} !important; }`,
          style.sheet.cssRules.length
        );
      }
    }, 1);
  } else {
    const existingStyle: any = document.querySelector(
      ".custom-hovercard-style"
    );
    if (existingStyle) existingStyle.parentNode.removeChild(existingStyle);
  }
};

export type ChannelType = {
  type: SupportedSocialPlatforms;
  name: string;
  avatar: string;
  id: string;
  selected: boolean;
};
export type MemberType = {
  name: string;
  avatar: string;
  id: string;
  selected: boolean;
};
export type TagType = {
  id: string;
  hex: string;
  name: string;
  selected: boolean;
};

export const characterMaxLength: {
  [key in SupportedSocialPlatforms | "X_PREM"]: number;
} = {
  FACEBOOK: 5000,
  BUSINESS: 1500,
  INSTAGRAM: 2200,
  LINKEDIN: 3000,
  PINTEREST: 500,
  X: 280,
  X_PREM: 25000,
};

export type CalendarViews = "MONTH" | "WEEK" | "LIST";
export type PostStatus = "DRAFT" | "SCHEDULED" | "FAILED" | "POSTED";

export type EventType = {
  id: string;
  generationStageId: string;
  postTime: string;
  status: PostStatus;
  theSocials: TheSocialsType;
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

export const convertHourIdToDateString = (hourId: string) => {
  const [day, month, year, hour] = hourId.split("-").map(Number);

  // Create a date in local time
  const date = new Date(year, month - 1, day, hour);

  // Add 30 minutes
  date.setMinutes(date.getMinutes() + 30);

  // Format as "yyyy-MM-ddTHH:mm:ss" in local time
  const yearStr = date.getFullYear();
  const monthStr = String(date.getMonth() + 1).padStart(2, "0");
  const dayStr = String(date.getDate()).padStart(2, "0");
  const hourStr = String(date.getHours()).padStart(2, "0");
  const minuteStr = String(date.getMinutes()).padStart(2, "0");
  const secondStr = String(date.getSeconds()).padStart(2, "0");

  return `${yearStr}-${monthStr}-${dayStr}T${hourStr}:${minuteStr}:${secondStr}`;
};

export function getMainCityFromTimezone() {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Extract the city part from the timezone
  const parts = timezone.split("/");
  if (parts.length < 2) return null;

  // Format the city name (e.g., "New_York" -> "New York")
  const city = parts[1].replace(/_/g, " ");
  return city;
}

export const getMembers = (orgId: string) => {
  const org = orgById(orgId);
  return (org?.members || []).map(({ user }: any) => {
    return {
      name: user?.firstName + " " + user?.lastName,
      avatar: user?.avatar,
      id: user.id,
      selected: false,
    };
  });
};

export function updatePostTimeByDay(postTime: string, dropDayId: string) {
  // Extract the day and month from dropDayId (DD-MM-YYYY format)
  const parts = dropDayId.split("-");
  const day = parts[0];
  const month = parts[1];

  // Extract year from postTime
  const postTimeYear = postTime.substring(0, 5); // "YYYY-"

  // Extract the time part from postTime
  const postTimeRest = postTime.substring(10); // "Thh:mm:ss.sssZ"

  // Construct new postTime with the day and month from dropDayId
  // Padding is handled correctly as the input already has proper formatting
  const newPostTime = `${postTimeYear}${month}-${day}${postTimeRest}`;

  return new Date(newPostTime);
}

export function updatePostTimeByHour(postTime: string, newHourId: string) {
  // Extract parts from newHourId (format: "DD-MM-YYYY-hh")
  const hourIdParts = newHourId.split("-");
  const day = hourIdParts[0];
  const month = hourIdParts[1];
  const year = hourIdParts[2];
  const hour = hourIdParts[3];

  // Extract parts from postTime
  const dateTimeParts = postTime.split("T");
  const timeParts = dateTimeParts[1].split(":");
  const minutes = timeParts[1]; // "mm"
  const seconds = timeParts[2] || "00"; // "ss" (or "00" if not provided)

  // Pad values with leading zeros if needed
  const paddedDay = day.length === 1 ? `0${day}` : day;
  const paddedMonth = month.length === 1 ? `0${month}` : month;
  const paddedHour = hour.length === 1 ? `0${hour}` : hour;

  // Construct the new date part using day, month, year from newHourId
  const newDatePart = `${year}-${paddedMonth}-${paddedDay}`;

  // Construct the new postTime with both day and hour from newHourId
  const newPostTime = `${newDatePart}T${paddedHour}:${minutes}:${seconds}`;

  return new Date(newPostTime);
}

/**
 * Converts a Date object to hourId format (dd-MM-yyyy-HH)
 * @param date The date to convert
 * @returns The hourId string in format dd-MM-yyyy-HH
 */
export function convertDateToHourId(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hour = String(date.getHours()).padStart(2, "0");

  return `${day}-${month}-${year}-${hour}`;
}

/**
 * Converts a Date object to dayId format (dd-MM-yyyy)
 * @param date The date to convert
 * @returns The dayId string in format dd-MM-yyyy
 */
export function convertDateToDayId(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
}

/**
 * Updates an event in the calendar by moving it from its old position to a new position based on the selected date
 * @param events Current events object
 * @param event Event to be updated
 * @param oldDayId Current dayId of the event
 * @param oldHourId Current hourId of the event
 * @param newDate New date for the event
 * @param status Optional status to set for the event (defaults to the current event status)
 * @returns Updated events object
 */
export function updateEventInCalendar(
  events: EventsType,
  event: EventType,
  oldDayId: string,
  oldHourId: string,
  newDate: Date,
  status?: PostStatus
): EventsType {
  // Calculate the new dayId and hourId based on the selected date
  const newDayId = convertDateToDayId(newDate);
  const newHourId = convertDateToHourId(newDate);

  // If the date hasn't changed, return the original events object
  if (newDayId === oldDayId && newHourId === oldHourId) {
    return events;
  }

  // Create a copy of the events object to avoid mutating the original
  const updatedEvents = { ...events };

  // Get the event from its current location and update its properties
  const eventToMove = { ...event };
  eventToMove.postTime = newDate.toISOString();
  eventToMove.status = status || event.status; // Use provided status or keep the current one

  // Remove the event from its old location
  if (updatedEvents[oldDayId] && updatedEvents[oldDayId][oldHourId]) {
    updatedEvents[oldDayId][oldHourId] = updatedEvents[oldDayId][
      oldHourId
    ].filter((e) => e.id !== event.id);

    // Clean up empty arrays
    if (updatedEvents[oldDayId][oldHourId].length === 0) {
      delete updatedEvents[oldDayId][oldHourId];
    }

    // Clean up empty days
    if (Object.keys(updatedEvents[oldDayId]).length === 0) {
      delete updatedEvents[oldDayId];
    }
  }

  // Add the event to its new location
  if (!updatedEvents[newDayId]) {
    updatedEvents[newDayId] = {};
  }

  if (!updatedEvents[newDayId][newHourId]) {
    updatedEvents[newDayId][newHourId] = [];
  }

  updatedEvents[newDayId][newHourId].push(eventToMove);

  return updatedEvents;
}

// Type for tracking loaded month ranges
export type LoadedMonthRange = {
  start: Date;
  end: Date;
};

/**
 * Checks if a date range is already loaded in the provided ranges array
 * @param startDate Start date of the range to check
 * @param endDate End date of the range to check
 * @param loadedRanges Array of already loaded date ranges
 * @returns Always returns false to force reloading data every time
 */
export const isDateRangeLoaded = (
  startDate: Date,
  endDate: Date,
  loadedRanges: LoadedMonthRange[]
): boolean => {
  // Always return false to force reloading data every time
  return false;
};

/**
 * Loads calendar events for the current month only (no preloading)
 */
export const loadEventsWithPreload = async (
  date: Date,
  loadedRanges: LoadedMonthRange[],
  forceReload = false,
  showLoading = true,
  callbacks: {
    setLoading: (loading: boolean) => void;
    setEvents: (updater: (prevEvents: EventsType) => EventsType) => void;
    addLoadedRange: (range: LoadedMonthRange) => void;
  }
) => {
  try {
    // Calculate start and end dates for current month only
    const startDate = startOfMonth(date);
    const endDate = endOfMonth(date);

    // Skip if this date range is already loaded and not forcing reload
    if (!forceReload && isDateRangeLoaded(startDate, endDate, loadedRanges)) {
      return;
    }

    // Show loading indicator if requested
    if (showLoading) {
      callbacks.setLoading(true);
    }

    const d = await getCalendarPosts({
      startDate,
      endDate,
    });

    // Update events and track loaded range
    callbacks.setEvents((prevEvents) => ({
      ...prevEvents,
      ...d,
    }));

    // Add this range to loaded months
    callbacks.addLoadedRange({ start: startDate, end: endDate });
    console.log({ start: startDate, end: endDate, d });
  } catch (error) {
    // Only show error toast if we were showing loading
    if (showLoading) {
      toastError("Failed to load posts", handleErrorRequest(error));
    }
  } finally {
    // Only update loading state if we were showing loading
    if (showLoading) {
      callbacks.setLoading(false);
    }
  }
};

/**
 * Filters events based on selected tags, members, channels, and status
 */
export const filterEvents = (
  events: EventsType,
  selectedTags: string[],
  selectedMembers: string[],
  selectedChannels: string[],
  statusFilter?: PostStatus | "ALL_POSTS"
): EventsType => {
  // If no filters are selected and status is ALL_POSTS, return all events
  if (
    selectedTags.length === 0 &&
    selectedMembers.length === 0 &&
    selectedChannels.length === 0 &&
    (!statusFilter || statusFilter === "ALL_POSTS")
  ) {
    return events;
  }

  // Apply filters
  const result: EventsType = {};

  // Iterate through each day in the events
  Object.keys(events).forEach((dayId) => {
    // Iterate through each hour block in the day
    Object.keys(events[dayId]).forEach((hourId) => {
      // Filter the events in this hour block
      const filteredHourEvents = events[dayId][hourId].filter((event) => {
        // Check tag filter
        const passesTagFilter =
          selectedTags.length === 0 ||
          (event.tags &&
            event.tags.some((tag) => selectedTags.includes(tag.id)));

        // Check member filter
        const passesMemberFilter =
          selectedMembers.length === 0 ||
          selectedMembers.includes(event.poster.id);

        // Check channel filter
        const passesChannelFilter =
          selectedChannels.length === 0 ||
          selectedChannels.some((channelType) =>
            Object.keys(event.theSocials).includes(channelType as string)
          );

        // Check status filter
        const passesStatusFilter =
          !statusFilter ||
          statusFilter === "ALL_POSTS" ||
          event.status === statusFilter;

        // Event passes if it matches all selected filter criteria
        return (
          passesTagFilter &&
          passesMemberFilter &&
          passesChannelFilter &&
          passesStatusFilter
        );
      });

      // Only add this hour block if it has any events after filtering
      if (filteredHourEvents.length > 0) {
        // Initialize day if needed
        if (!result[dayId]) {
          result[dayId] = {};
        }
        // Add the filtered events for this hour
        result[dayId][hourId] = filteredHourEvents;
      }
    });

    // Remove empty days
    if (result[dayId] && Object.keys(result[dayId]).length === 0) {
      delete result[dayId];
    }
  });

  return result;
};

/**
 * Checks if two dates are in the same month
 */
export const isSameMonthFormat = (date1: Date, date2: Date): boolean => {
  return format(date1, "yyyy-MM") === format(date2, "yyyy-MM");
};
