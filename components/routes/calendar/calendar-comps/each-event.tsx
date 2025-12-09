import { Dispatch, SetStateAction, useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EventsType, EventType, TagType } from "../calendar-helpers";
import { format } from "date-fns";
import styles from "../publish.module.sass";
import cx from "classnames";
import LogoRenderer from "@/utils/render-logo";
import React from "react";
import { useDraggable } from "@dnd-kit/core";
import PostPopover from "./post-popver";
import { SupportedSocialPlatforms } from "@/utils/api.service";
import { useModalStore } from "../../../../store";
type CampaignType = {
  id: string;
  name: string;
  color: string;
};

type Props = {
  event: EventType;
  isPastEvent: boolean;
  parentElRef: Element | null;
  hourId: string;
  dayId: string;
  hide?: boolean;
  isShowMore?: boolean;
  isScrolling?: boolean;
  tags: TagType[];
  setEvents: Dispatch<SetStateAction<EventsType>>;
  setPageLoading: Dispatch<SetStateAction<boolean>>;
  pageLoading: boolean;
  preventOpen?: boolean; // New prop to prevent dropdown from opening after drag and drop
  campaign?: CampaignType;
};

const EachEvent = ({
  event,
  isPastEvent,
  hourId,
  hide,
  isShowMore,
  isScrolling,
  parentElRef,
  dayId,
  campaign,
  tags,
  setEvents,
  pageLoading,
  setPageLoading,
  preventOpen,
}: Props) => {
  const { chatOpened } = useModalStore();
  const [isOpened, setIsOpened] = useState(false);
  // Disable dragging for past events or events with status "POSTED"
  const isDraggingDisabled =
    (isPastEvent && event.status !== "DRAFT") || event.status === "POSTED";

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: isShowMore ? event.id + "-show-more" : event.id,
    data: { hourId: hourId, isShowMore, postTime: event.postTime },
    disabled: isDraggingDisabled,
  });
  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: "9",
      }
    : undefined;

  useEffect(() => {
    if (isScrolling) setIsOpened(false);
  }, [isScrolling]);

  // Close the dropdown if preventOpen is true
  useEffect(() => {
    if (preventOpen) setIsOpened(false);
  }, [preventOpen]);

  const handleClosePopover = () => {
    setIsOpened(false);
  };

  return (
    <DropdownMenu
      open={isOpened && !transform && !pageLoading && !preventOpen}
      onOpenChange={(open) => {
        if (!preventOpen) {
          setIsOpened(open);
        }
      }}
    >
      <DropdownMenuTrigger style={{ padding: "0", width: "100%" }}>
        <div
          className={cx(
            styles.eventComponent,
            isPastEvent && styles.eventComponentInPast
          )}
          ref={!isDraggingDisabled ? setNodeRef : null}
          style={{ ...style }}
          {...(!isDraggingDisabled ? listeners : {})}
          {...(!isDraggingDisabled ? attributes : {})}
        >
          {campaign && (
            <div
              className={styles.campaignLine}
              style={{ backgroundColor: campaign.color }}
            ></div>
          )}
          <div className={styles.upperPart}>
            <b>{format(new Date(event.postTime), "hh:mm a")}</b>
            <p>
              {
                Object.values(event.theSocials).find((social) => social.enabled)
                  ?.text
              }
            </p>
            <div className={styles.rightDetails}>
              <img
                height={15}
                alt="profile picture"
                src={event.poster.avatar}
              />
              <div
                className={cx(styles.dot, styles["statusDot" + event.status])}
              ></div>
            </div>
          </div>

          <div className={styles.bottomPart}>
            <div className={cx(styles.leftSocials)}>
              {Object.keys(event.theSocials)
                .sort((a, b) => {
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
                })
                .map((social) => (
                  <div key={social} className={styles.iconContainer}>
                    {LogoRenderer(social as SupportedSocialPlatforms, false)}
                  </div>
                ))}
            </div>
          </div>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="left"
        align="center"
        collisionBoundary={[parentElRef]}
        sideOffset={8}
        style={{
          marginTop: "43px",
          minWidth: "412px",
          overflow: "hidden",
          whiteSpace: "normal",
          padding: 0,
          borderRadius: "6px",
          position: "relative",
        }}
      >
        <PostPopover
          handleClosePopover={handleClosePopover}
          setEvents={setEvents}
          allTags={tags}
          dayId={dayId}
          setPageLoading={setPageLoading}
          hourId={hourId}
          componentSize="medium"
          event={event}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default EachEvent;
