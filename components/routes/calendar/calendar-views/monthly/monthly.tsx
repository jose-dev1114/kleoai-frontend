import React, {
  Dispatch,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import {
  format,
  addDays,
  startOfWeek,
  endOfMonth,
  startOfMonth,
  endOfWeek,
  isSameMonth,
  isSameDay,
  isPast,
  parse,
} from "date-fns";
import styles from "./monthly.module.sass";
import cx from "classnames";
import MultiSelect from "../../calendar-comps/multi-select";
import {
  EventsType,
  TagType,
  PostStatus,
  convertHourIdToDateString,
  updatePostTimeByDay,
  updateEventInCalendar,
} from "../../calendar-helpers";
import EachEvent from "../../calendar-comps/each-event";
import useWindowSize from "@/utils/use-window-size";
import { Droppable } from "../../calendar-comps/droppable";
import ShowMoreModal from "../../calendar-comps/show-more";
import { toast } from "sonner";
import { reSchedulePost } from "@/utils/api.service";
import { toastError, toastInfo, toastSuccess } from "@/utils/toasters";
import { handleErrorRequest } from "@/utils/error-handler";

type Props = {
  currentMonth: Date;
  events: EventsType;
  selectedSlots: Map<string, boolean>;
  setSelectedSlots: Dispatch<SetStateAction<Map<string, boolean>>>;
  setEvents: Dispatch<SetStateAction<EventsType>>;
  setFilteredEvents: Dispatch<SetStateAction<EventsType>>;
  setLoading: Dispatch<SetStateAction<boolean>>;
  handleCreateSinglePost: (date?: Date) => Promise<void>;
  tags: TagType[];
  pageLoading: boolean;
};
const eventHeightWithGap = 53.5 + 4;
const showMoreTextHeightWithMargin = 20 + 4;
const MonthlyCalendar = ({
  currentMonth,
  events,
  selectedSlots,
  setFilteredEvents,
  setEvents,
  setLoading,
  handleCreateSinglePost,
  setSelectedSlots,
  tags,
  pageLoading,
}: Props) => {
  const [maxCellHeight, setMaxCellHeight] = useState<number>(
    Number(localStorage.getItem("maxCellHeight"))
  );
  const [availableHeight, setAvailableHeight] = useState<number>(
    Number(localStorage.getItem("availableHeight"))
  );
  const frameContainerRef = useRef(null);
  const cellNumber = useRef(5 * 7);
  const { height } = useWindowSize();
  const [whichShowMore, setWhichShowMore] = useState<string | null>(null);

  useEffect(() => {
    const maxHeight =
      ((frameContainerRef.current as unknown as Element).getBoundingClientRect()
        .height -
        36) /
      (cellNumber.current / 7);
    setMaxCellHeight(maxHeight);
    localStorage.setItem("maxCellHeight", maxHeight.toString());
  }, [height, currentMonth]);

  useEffect(() => {
    if (!maxCellHeight) return;
    const topSpace = 38;
    const availableHeight = maxCellHeight - topSpace;
    setAvailableHeight(availableHeight);
    localStorage.setItem("availableHeight", availableHeight.toString());
  }, [maxCellHeight]);

  const renderDays = () => {
    const days = [];
    let startDate = startOfWeek(currentMonth);
    for (let i = 0; i < 7; i++) {
      days.push(
        <div className={styles.eachWeekDay} key={i}>
          {format(addDays(startDate, i), "eeee")}
        </div>
      );
    }
    return <div className={styles.weekDaysConainer}>{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = [];
    let day = startDate;
    day.setHours(23);
    day.setMinutes(59);

    // Calculate total number of rows in the calendar
    const totalDays =
      Math.round(
        (endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)
      ) + 1;
    const totalRows = Math.ceil(totalDays / 7);
    let currentDayIndex = 0;

    while (day <= endDate) {
      const dayId = format(day, "dd-MM-yyyy");
      const now = new Date();
      const date = new Date(day);
      date.setHours(now.getHours(), now.getMinutes());
      const handleSelect = ((currentDay) => () => {
        console.log(currentDay);
        if (isPast(currentDay)) {
          toastInfo("Cannot select past days", "Please choose a future date");
          return;
        }
        setSelectedSlots((prevChecked) => {
          const updatedMap = new Map(prevChecked);
          if (selectedSlots.has(dayId)) {
            updatedMap.delete(dayId);
          } else {
            if (prevChecked.size >= 30) {
              toastInfo(
                "Selection limit reached",
                "You can only select 30 slots at a time"
              );
              return prevChecked;
            }
            updatedMap.set(dayId, true);
          }
          return updatedMap;
        });
      })(new Date(day));

      const renderEventsMonthly = (all: boolean) => {
        const eventsInDay = [];
        for (const hourId in events[dayId]) {
          const eventsInHour = events[dayId][hourId];
          for (const eachEvent of eventsInHour) {
            eventsInDay.push(
              <EachEvent
                // @ts-ignore
                campaign={eachEvent?.GenerationStage?.compaign ?? undefined}
                parentElRef={frameContainerRef.current}
                hide={whichShowMore === dayId && !all}
                hourId={hourId}
                dayId={dayId}
                event={eachEvent}
                pageLoading={pageLoading}
                setEvents={setEvents}
                setPageLoading={setLoading}
                isShowMore={all}
                isPastEvent={isPast(day)}
                // ParentElRef={}
                key={eachEvent.id}
                tags={tags}
              />
            );
          }
        }
        if (all || !availableHeight) return eventsInDay;
        let maxVisibleItems = Math.floor(availableHeight / eventHeightWithGap);
        if (eventsInDay.length > maxVisibleItems) {
          maxVisibleItems = Math.floor(
            (availableHeight - showMoreTextHeightWithMargin) /
              eventHeightWithGap
          );
        }
        const visibleEvents = eventsInDay.slice(0, maxVisibleItems);
        const showMore =
          eventsInDay.length > visibleEvents.length ? (
            <p
              onClick={() => setWhichShowMore(dayId)}
              className={styles.showMoreP}
              style={{
                display: whichShowMore === dayId && !all ? "none" : "block",
              }}
            >
              Show {eventsInDay.length - visibleEvents.length} more post
              clusters
            </p>
          ) : (
            <></>
          );
        visibleEvents.push(showMore);
        return visibleEvents;
      };
      // Calculate if this day is in the last row
      const dayRowIndex = Math.floor(currentDayIndex / 7);
      const isLastRow = dayRowIndex === totalRows - 1;

      days.push(
        <Droppable
          id={dayId}
          className={cx(
            styles.eachDayBlock,
            !isSameMonth(day, new Date()) && styles.futureDays,
            isSameDay(day, new Date()) && styles.today,
            isPast(day) && styles.pastDays,
            selectedSlots.has(dayId) && styles.checkedDayBlock
          )}
          skip={
            isPast(day) ||
            (whichShowMore
              ? format(
                  addDays(parse(whichShowMore, "dd-MM-yyyy", new Date()), 7),
                  "dd-MM-yyyy"
                )
              : "") === dayId
          }
          style={{
            height: maxCellHeight + "px",
            maxHeight: maxCellHeight + "px",
          }}
          key={day.toString()}
        >
          {selectedSlots.size ? (
            <span onClick={handleSelect} className={styles.bigSelector}></span>
          ) : (
            <></>
          )}
          <span className={styles.dayNumber}>{format(day, "d")}</span>
          {renderEventsMonthly(false)}

          <ShowMoreModal
            isOpen={whichShowMore === dayId}
            handleClose={() => setWhichShowMore(null)}
            isLastRow={isLastRow}
            itemCount={Object.keys(events[dayId] || {}).reduce(
              (count, hourId) => count + (events[dayId][hourId]?.length || 0),
              0
            )}
          >
            {renderEventsMonthly(true)}
          </ShowMoreModal>
          <MultiSelect
            handleCreateSinglePost={() => handleCreateSinglePost(date)}
            atLeast1Selected={!!selectedSlots.size}
            checked={selectedSlots.has(dayId)}
            handleSelect={handleSelect}
            className={styles.monthlyDaySelectContainer}
          />
        </Droppable>
      );
      day = addDays(day, 1);
      currentDayIndex++;
    }
    cellNumber.current = days.length;
    return (
      <div className={styles.dayBlocksContainer}>
        {days}
        {/* <ShowMore /> */}
      </div>
    );
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    const isShowMore = (active.data.current as any).isShowMore as boolean;
    const postTime = (active.data.current as any).postTime as string;
    const postId = (
      isShowMore
        ? active.id.toString().slice(0, active.id.toString().length - 10)
        : active.id
    ) as string;

    const oldHourId = (active.data.current as any).hourId as string;
    const oldDropDayId = oldHourId.slice(0, 10);
    if (over?.id && active.id) {
      const dropDayId = over.id.toString();
      const newHourId = dropDayId + oldHourId.slice(-3);
      if (dropDayId === oldDropDayId) return;

      // Find the event in the current events structure
      const findEvent = (
        events: EventsType,
        dayId: string,
        hourId: string,
        eventId: string
      ) => {
        return events[dayId]?.[hourId]?.find((e) => e.id === eventId);
      };

      // Simplified function to update events state using the helper function
      const updateEventsState = (
        prev: EventsType,
        oldDropDayId: string,
        oldHourId: string,
        dropDayId: string,
        newHourId: string,
        status?: PostStatus
      ) => {
        // Find the event in its current location
        const theEvent = findEvent(prev, oldDropDayId, oldHourId, postId);
        if (!theEvent) return prev;

        // Create a new date from the newHourId
        const newDate = new Date(convertHourIdToDateString(newHourId));

        // Use the helper function to update the events structure
        return updateEventInCalendar(
          prev,
          theEvent,
          oldDropDayId,
          oldHourId,
          newDate,
          status
        );
      };

      try {
        setLoading(true);
        // First update the UI optimistically
        setEvents((prev) =>
          updateEventsState(prev, oldDropDayId, oldHourId, dropDayId, newHourId)
        );
        const newPostTime = updatePostTimeByDay(postTime, dropDayId);
        console.log({ newPostTime, postTime, dropDayId });

        // Call the API and get the response
        const response = await reSchedulePost(postId, newPostTime);

        // Get the updated status from the response
        const updatedStatus = response?.updatedCluster?.status as PostStatus;

        // If we got a status from the API, update the event with the correct status
        if (updatedStatus) {
          setEvents((prev) => {
            // Find the event in its new location
            const theEvent = findEvent(prev, dropDayId, newHourId, postId);
            if (!theEvent) return prev;

            // Create a new date from the newHourId
            const newDate = new Date(convertHourIdToDateString(newHourId));

            // Update the event with the correct status
            return updateEventInCalendar(
              prev,
              theEvent,
              dropDayId,
              newHourId,
              newDate,
              updatedStatus
            );
          });
        }

        setLoading(false);
      } catch (err) {
        toastError("Failed to update post time", handleErrorRequest(err));
        setEvents((prev) =>
          updateEventsState(prev, dropDayId, newHourId, oldDropDayId, oldHourId)
        );
        setLoading(false);
      }
    }
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div ref={frameContainerRef} className={styles.monthlyCalendar}>
        {renderDays()}
        {renderCells()}
      </div>
    </DndContext>
  );
};

export default MonthlyCalendar;
