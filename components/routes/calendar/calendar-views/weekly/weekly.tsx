import {
  Dispatch,
  SetStateAction,
  use,
  useEffect,
  useRef,
  useState,
} from "react";
import styles from "./weekly.module.sass";
import {
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isPast,
  subSeconds,
} from "date-fns";
import cx from "classnames";
import MultiSelect from "../../calendar-comps/multi-select";
import {
  EventsType,
  PostStatus,
  convertHourIdToDateString,
  updatePostTimeByHour,
  updateEventInCalendar,
} from "../../calendar-helpers";
import EachEvent from "../../calendar-comps/each-event";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { restrictToFirstScrollableAncestor } from "@dnd-kit/modifiers";
import { Droppable } from "../../calendar-comps/droppable";
import ShowMoreModal from "../../calendar-comps/show-more";
import { toast } from "sonner";
import { toastError } from "@/utils/toasters";
import { reSchedulePost } from "@/utils/api.service";
import { handleErrorRequest } from "@/utils/error-handler";

type Props = {
  currentMonth: Date;
  events: EventsType;
  selectedSlots: Map<string, boolean>;
  setSelectedSlots: Dispatch<SetStateAction<Map<string, boolean>>>;
  setEvents: Dispatch<SetStateAction<EventsType>>;
  setLoading: Dispatch<SetStateAction<boolean>>;
  handleCreateSinglePost: (date: Date) => void;
};

const genWeekDays = (currentMonth: Date) => {
  const startOfCurrentWeek = startOfWeek(currentMonth);
  const endOfCurrentWeek = endOfWeek(startOfCurrentWeek);

  return eachDayOfInterval({
    start: startOfCurrentWeek,
    end: endOfCurrentWeek,
  });
};
const WeeklyCalendar = ({
  currentMonth,
  events,
  selectedSlots: checkedHours,
  setSelectedSlots: setCheckedHours,
  setEvents,
  setLoading,
  handleCreateSinglePost,
}: Props) => {
  const [weekDays, setWeekDays] = useState<Date[]>(genWeekDays(currentMonth));
  const frameContainerRef = useRef<HTMLDivElement>(null);
  const [whichShowMore, setWhichShowMore] = useState<string | null>(null);
  const currentHourRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const currentHour = new Date().getHours();
      const container = frameContainerRef.current;

      if (container) {
        const scrollPosition = Math.max(0, (currentHour - 3) * 100);
        container.scrollTo({
          top: scrollPosition,
          behavior: "smooth",
        });
      }
    }, 200);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setWeekDays(genWeekDays(currentMonth));
  }, [currentMonth]);

  const [isScrolling, setIsScrolling] = useState(false);
  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout;
    const element = frameContainerRef.current;
    if (!element) return;
    const handleScroll = () => {
      setIsScrolling(true);
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        setIsScrolling(false);
      }, 150);
    };

    element.addEventListener("scroll", handleScroll);

    return () => {
      element.removeEventListener("scroll", handleScroll);
      clearTimeout(scrollTimeout); // Cleanup the timeout on component unmount
    };
  }, []);

  // Track the last drag operation to prevent dropdown from opening
  const [lastDragOperation, setLastDragOperation] = useState<{ hourId: string; dayId: string } | null>(null);
  
  // Reset the last drag operation after a short delay
  useEffect(() => {
    if (lastDragOperation) {
      const timer = setTimeout(() => {
        setLastDragOperation(null);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [lastDragOperation]);
  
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
      const newHourId = over.id.toString();
      const newDropDayId = over.id.toString().slice(0, 10);
      if (newHourId === oldHourId) return;
      
      // Set the last drag operation to prevent dropdown from opening
      setLastDragOperation({ hourId: oldHourId, dayId: oldDropDayId });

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
        newDropDayId: string,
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
          updateEventsState(
            prev,
            oldDropDayId,
            oldHourId,
            newDropDayId,
            newHourId
          )
        );
        const newPostTime = updatePostTimeByHour(postTime, newHourId);

        // Call the API and get the response
        const response = await reSchedulePost(postId, newPostTime);

        // Get the updated status from the response
        const updatedStatus = response?.updatedCluster?.status as PostStatus;

        // If we got a status from the API, update the event with the correct status
        if (updatedStatus) {
          setEvents((prev) => {
            // Find the event in its new location
            const theEvent = findEvent(prev, newDropDayId, newHourId, postId);
            if (!theEvent) return prev;

            // Create a new date from the newHourId
            const newDate = new Date(convertHourIdToDateString(newHourId));

            // Update the event with the correct status
            return updateEventInCalendar(
              prev,
              theEvent,
              newDropDayId,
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
          updateEventsState(
            prev,
            newDropDayId,
            newHourId,
            oldDropDayId,
            oldHourId
          )
        );
        setLoading(false);
      }
    }
  };
  return (
    <DndContext
      modifiers={[restrictToFirstScrollableAncestor]}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.weeklyView}>
        <div className={styles.dayNames}>
          {weekDays.length &&
            weekDays.map((date, i) => (
              <div key={i} className={styles.eachDayName}>
                {format(date, "EEEE d")}
              </div>
            ))}
        </div>
        <div
          ref={frameContainerRef}
          className={cx(styles.tableContentContainer, "column-container")}
        >
          <div className={styles.tableContent}>
            {weekDays.length ? (
              weekDays.map((date, i) => (
                <div key={i} className={styles.eachDayColumn}>
                  {new Array(24).fill(null).map((_, hour) => {
                    const startOfHour = new Date(date);
                    startOfHour.setHours(hour, 0, 0, 0);
                    const end = new Date(startOfHour);
                    end.setHours(hour + 1, 0, 0, 0);
                    const hourIdentifier = format(startOfHour, "dd-MM-yyyy-HH"); //eg: 24-12-1904-22
                    const monthlyId = hourIdentifier.slice(0, 10);
                    const handleSelect = () => {
                      setCheckedHours((prevChecked) => {
                        if (prevChecked.size >= 30) {
                          toast.success(
                            "You can only select 30 slots at a time"
                          );
                          return prevChecked;
                        }
                        const updatedMap = new Map(prevChecked);
                        if (checkedHours.has(hourIdentifier)) {
                          updatedMap.delete(hourIdentifier);
                        } else {
                          updatedMap.set(hourIdentifier, true);
                        }
                        return updatedMap;
                      });
                    };

                    return (
                      <Droppable
                        skip={isPast(end)}
                        style={{}}
                        key={hourIdentifier}
                        className={cx(
                          styles.eachHourBlock,
                          checkedHours.has(hourIdentifier) &&
                            styles.checkedHourBlock,
                          isPast(end) && styles.pastHours
                        )}
                        id={hourIdentifier}
                      >
                        {/* A LAYER THAT SHOWS WHEN SELECTING HOURS */}
                        {checkedHours.size && !isPast(end) ? (
                          <span
                            onClick={handleSelect}
                            className={styles.bigSelector}
                          ></span>
                        ) : (
                          <></>
                        )}

                        {/* SHOWS ONLY FOR THE FIRST COLUMN */}
                        {i === 0 && hour !== 0 && (
                          <p
                            ref={
                              hour === new Date().getHours() + 1
                                ? currentHourRef
                                : null
                            }
                            className={styles.hourLabel}
                          >
                            {startOfHour.toLocaleTimeString("en-US", {
                              hour: "numeric",
                              hour12: true,
                            })}
                          </p>
                        )}

                        {/* EVENTS OF THAT HOUR */}
                        {events[monthlyId]?.[hourIdentifier] && (
                          <EachEvent
                            isScrolling={isScrolling}
                            parentElRef={frameContainerRef.current}
                            hourId={hourIdentifier}
                            dayId={monthlyId}
                            event={events[monthlyId][hourIdentifier][0]}
                            isPastEvent={isPast(subSeconds(end, 1))}
                            tags={[]}
                            setEvents={setEvents}
                            setPageLoading={setLoading}
                            // @ts-ignore
                            campaign={events[monthlyId][hourIdentifier][0]?.GenerationStage?.compaign ?? undefined}
                            pageLoading={false}
                            // Prevent dropdown from opening if this was the source of a recent drag operation
                            preventOpen={lastDragOperation?.hourId === hourIdentifier && lastDragOperation?.dayId === monthlyId}
                          />
                        )}

                        {/* SHOW MORE & HOUR SELECTION CONTROLS */}
                        <div className={styles.bottomPartOfTheHourBlock}>
                          <div>
                            {events[monthlyId]?.[hourIdentifier]?.length >
                              1 && (
                              <p
                                onClick={() => setWhichShowMore(hourIdentifier)}
                                className={styles.showMoreP}
                              >
                                Show{" "}
                                {events[monthlyId]?.[hourIdentifier]?.length -
                                  1}{" "}
                                more post
                              </p>
                            )}
                          </div>
                          <ShowMoreModal
                            isOpen={whichShowMore === hourIdentifier}
                            handleClose={() => setWhichShowMore(null)}
                            isWeekly
                            itemCount={events[monthlyId]?.[hourIdentifier]?.length || 0}
                          >
                            {events[monthlyId]?.[hourIdentifier] &&
                              events[monthlyId]?.[hourIdentifier].map(
                                (eachEvent) => (
                                  <EachEvent
                                    isShowMore={
                                      whichShowMore === hourIdentifier
                                    }
                                    key={hourIdentifier}
                                    isScrolling={isScrolling}
                                    parentElRef={frameContainerRef.current}
                                    hourId={hourIdentifier}
                                    dayId={monthlyId}
                                    // @ts-ignore
                                    campaign={eachEvent?.GenerationStage?.compaign ?? undefined}
                                    event={eachEvent}
                                    isPastEvent={isPast(subSeconds(end, 1))}
                                    tags={[]}
                                    setEvents={setEvents}
                                    setPageLoading={setLoading}
                                    pageLoading={false}
                                    // Prevent dropdown from opening if this was the source of a recent drag operation
                                    preventOpen={lastDragOperation?.hourId === hourIdentifier && lastDragOperation?.dayId === monthlyId}
                                  />
                                )
                              )}
                          </ShowMoreModal>
                          <MultiSelect
                            handleCreateSinglePost={() =>
                              handleCreateSinglePost(startOfHour)
                            }
                            atLeast1Selected={!!checkedHours.size}
                            checked={checkedHours.has(hourIdentifier)}
                            handleSelect={handleSelect}
                            className={styles.weeklyDaySelectContainer}
                          />
                        </div>
                      </Droppable>
                    );
                  })}
                </div>
              ))
            ) : (
              <></>
            )}
          </div>
        </div>
      </div>
    </DndContext>
  );
};

export default WeeklyCalendar;
