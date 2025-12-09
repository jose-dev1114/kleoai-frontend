import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import styles from "./multi-posts-empty-state.module.scss";

import Pen from "@/illustrations/pen.svg";
import Calendar from "@/illustrations/calendar.svg";
import Like from "@/illustrations/like.svg";
import Clock from "@/illustrations/clock.svg";
import { PostStatus } from "../routes/calendar/calendar-helpers";
import toast from "react-hot-toast";

interface StateConfig {
  icon: any;
  title: string;
  description: string;
  buttonText: string;
  showButton: boolean;
}

interface MultiPostsEmptyStateProps {
  type?: PostStatus | "ALL_POSTS";
  handleCreateSinglePost: (date?: Date) => void;
}

const MultiPostsEmptyState: React.FC<MultiPostsEmptyStateProps> = ({
  type = "DRAFT",
  handleCreateSinglePost,
}) => {
  const stateConfig: Record<PostStatus | "ALL_POSTS", StateConfig> = {
    DRAFT: {
      icon: Pen,
      title: "You don't have any drafts",
      description: "Your drafts will appear here",
      buttonText: "New Post",
      showButton: true,
    },
    ALL_POSTS: {
      icon: Pen,
      title: "You don't have any posts",
      description: "Your posts will appear here",
      buttonText: "New Post",
      showButton: true,
    },
    SCHEDULED: {
      icon: Clock,
      title: "You don’t have any scheduled posts",
      description: "Your scheduled posts will appear here",
      buttonText: "New Post",
      showButton: true,
    },
    POSTED: {
      icon: Calendar,
      title: "You haven’t posted anything yet",
      description: "Your live posts will appear here",
      buttonText: "New Post",
      showButton: true,
    },
    FAILED: {
      icon: Like,
      title: "You have no failed posts",
      description: "Great job!",
      buttonText: "New Post",
      showButton: true,
    },
  };

  const config = stateConfig[type];
  const Icon = config.icon;

  return (
    <div className={styles.multiPostsContainer}>
      <Card className={styles.card}>
        <CardContent className={styles.cardContent}>
          <div className={styles.iconWrapper}>
            <Icon />
          </div>
          <div>
            <h2 className={styles.title}>{config.title}</h2>
            <p className={styles.description}>{config.description}</p>
          </div>
          {config.showButton && (
            <Button
              onClick={() => {
                handleCreateSinglePost();
              }}
              className={styles.button}
            >
              <PlusIcon className="mr-2 w-4 h-4" />
              {config.buttonText}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MultiPostsEmptyState;
