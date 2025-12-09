import { EventsType, EventType } from "@/components/routes/calendar/calendar-helpers";

/**
 * Converts a UTC date to local timezone
 * @param utcDate The UTC date to convert
 * @returns Date object in local timezone
 */
export function convertUtcToLocal(utcDate: string | Date): Date {
  const date = typeof utcDate === 'string' ? new Date(utcDate) : new Date(utcDate);
  return date;
}

/**
 * Formats a date to the day ID format (dd-MM-yyyy)
 * @param date The date to format
 * @returns The day ID string
 */
export function formatToDayId(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

/**
 * Formats a date to the hour ID format (dd-MM-yyyy-HH)
 * @param date The date to format
 * @returns The hour ID string
 */
export function formatToHourId(date: Date): string {
  const dayId = formatToDayId(date);
  const hour = String(date.getHours()).padStart(2, '0');
  return `${dayId}-${hour}`;
}

// Extended event type to include scheduleDate which exists in the API response
type ExtendedEventType = EventType & {
  scheduleDate?: string;
};

/**
 * Middleware function to convert all times in the calendar data from UTC to local timezone
 * @param calendarData The calendar data from the API
 * @returns The calendar data with all times converted to local timezone
 */
export function convertCalendarTimesToLocal(calendarData: Record<string, Record<string, any[]>>): EventsType {
  const localCalendarData: EventsType = {};

  // Iterate through each day
  Object.entries(calendarData).forEach(([utcDayId, dayData]) => {
    // Iterate through each hour in the day
    Object.entries(dayData).forEach(([utcHourId, events]) => {
      // Process each event in the hour
      events.forEach((event: ExtendedEventType) => {
        // Convert the event's postTime from UTC to local
        const localPostTime = convertUtcToLocal(event.postTime);
        
        // Generate new day and hour IDs based on the local time
        const localDayId = formatToDayId(localPostTime);
        const localHourId = formatToHourId(localPostTime);
        
        // Create the day entry if it doesn't exist
        if (!localCalendarData[localDayId]) {
          localCalendarData[localDayId] = {};
        }
        
        // Create the hour entry if it doesn't exist
        if (!localCalendarData[localDayId][localHourId]) {
          localCalendarData[localDayId][localHourId] = [];
        }
        
        // Create a new event object with the updated postTime
        const updatedEvent: EventType = {
          ...event,
          postTime: localPostTime.toISOString()
        };
        
        // Add the event to the new location
        localCalendarData[localDayId][localHourId].push(updatedEvent);
      });
    });
  });

  return localCalendarData;
}
