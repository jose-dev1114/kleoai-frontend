import styles from "./listly.module.scss";
import { getClusterById, SupportedSocialPlatforms } from "@/utils/api.service";
import PostPopover from "../../calendar-comps/post-popver";
import {
  EventType,
  PostStatus,
  TagType,
} from "@/components/routes/calendar/calendar-helpers";

import { AllPostsSingletype } from "@/utils/api.types";
const ListlyPost = ({
  index,
  post,
  tags,
  removePostByIndex,
  replacePost,
}: {
  index: number;
  post: AllPostsSingletype;
  tags: TagType[];
  removePostByIndex: (index: number) => void;
  replacePost: (index: number, post: AllPostsSingletype) => void;
}) => {
  const convertPostToEvent = (post: AllPostsSingletype): EventType => {
    const theSocials: any = {};
    Object.entries(post.theSocials).forEach(([platform, data]) => {
      if (data) {
        theSocials[platform] = {
          ...data,
          text: data.postText,
          photos: data.mediaUrls,
        };
      }
    });

    const posterName =
      `${post.publisher.firstName} ${post.publisher.lastName}`.trim();
    // Ensure postTime is a valid string to prevent "invalid time value" errors
    // If scheduleDate is invalid, use current date as fallback
    const validScheduleDate = post.scheduleDate && !isNaN(new Date(post.scheduleDate).getTime()) 
      ? post.scheduleDate 
      : new Date().toISOString();
      
    return {
      id: post.id,
      postTime: validScheduleDate,
      status: post.status as PostStatus,
      theSocials,
      generationStageId: post.generationStageId,
      poster: {
        id: post.publisherId,
        name: posterName,
        avatar: post.publisher.avatar,
      },
      tags: post.tags.map((tag) => ({
        id: tag.id,
        name: tag.name,
        hex: tag.color,
        index: 0,
      })),
    };
  };

  const refetchCluster = async (action: "FETCH_SELF" | "REFRESH_CLUSTERS") => {
    if (action === "FETCH_SELF") {
      const dd = await getClusterById(post.id);
      replacePost(index, dd);
    } else {
      removePostByIndex(index);
    }
  };

  // @ts-ignore Convert the post data to event format
  const event = post.poster ? (post as EventType) : convertPostToEvent(post);

  return (
    <div className={styles.postContainer}>
      <PostPopover
        allTags={tags}
        componentSize="large"
        key={index}
        event={event}
        renderPostStatusBanner={false}
        setEvents={() => {}}
        dayId="0"
        hourId="0"
        refreshClusters={refetchCluster}
        setPageLoading={() => {}}
      />
    </div>
  );
};

export default ListlyPost;
