import { SupportedSocialPlatforms } from "@/utils/api.service";
import TwitterPost from "@/components/post-cards/twitter-post";
import InstaPost from "@/components/post-cards/insta-post";
import PinterestPost from "@/components/post-cards/pinterest-post";
import LinkedInPost from "@/components/post-cards/linkedin-post";
import GooglePost from "@/components/post-cards/google-post";
import FbCompare from "@/components/post-cards/fb-compare";
import { PostStatus } from "../calendar/calendar-helpers";
import { GetClusterContainerResponse } from "@/utils/api.types";
import { DEFAULT_SOCIALS } from "@/lib/utils";
import { usePublishStore } from "../../../store";

export type PostType =
  | "POST"
  | "STORY"
  | "REEL"
  | "WHATS_NEW"
  | "OFFER"
  | "EVENT";
export type eachSocialPostType = {
  postType: PostType;
  photos: string[];
  postUrl: string;
  text: string;
  failedReason: string | null;
  enabled: boolean;
  status: PostStatus;
  errorPost?: string;
};

export type GoogleBusinessInfo = {
  button?: "None" | "Book" | "Order Online" | "Buy" | "Learn More" | "Sign Up";
  buttonLinks?: string;
  title?: string;
  startDate?: Date;
  endDate?: Date;
  addTime?: boolean;
  moreDetails?: boolean;
  couponCode?: string;
  offerLink?: string;
  tos?: string;
};

export type TagType = {
  hex: string;
  id: string;
  name: string;
};
export type TheSocialsType = {
  FACEBOOK: eachSocialPostType;
  INSTAGRAM: eachSocialPostType & { firstComment: string };
  BUSINESS: eachSocialPostType & GoogleBusinessInfo;
  PINTEREST: eachSocialPostType & {
    title?: string;
    link?: string;
    board?: string;
    allBoards?: { name: string; id: string }[];
  };
  X: eachSocialPostType & {
    threads?: {
      photos: string[];
      text: string;
      active: boolean;
      height: number;
      id: string;
    }[];
  };
  LINKEDIN: eachSocialPostType & { firstComment: string };
};

export type PostDataType = {
  date: Date;
  edited: boolean;
  id: string;
  archived: boolean;
  linkShorten: boolean;
  tags: TagType[];
  currentTab: SupportedSocialPlatforms;
  isCollapsed: boolean;
  theSocials: TheSocialsType;
  campaignId?: string;
  status: PostStatus;
};

export type MultiPostsType = PostDataType[];

export const cardsArray = [
  { Component: FbCompare, slug: "FACEBOOK" },
  { Component: TwitterPost, slug: "X" },
  { Component: InstaPost, slug: "INSTAGRAM" },
  { Component: PinterestPost, slug: "PINTEREST" },
  { Component: LinkedInPost, slug: "LINKEDIN" },
  { Component: GooglePost, slug: "BUSINESS" },
];

export function generateRandomString(length: number) {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

const generatePostId = (clusterId: string, platform: string) => {
  const state = usePublishStore.getState().generatedPostsIds;

  if (clusterId in state && platform in state[clusterId]) {
    return state[clusterId][platform];
  }

  const randomString = generateRandomString(15);

  usePublishStore.getState().setGeneratedPostsIds({
    [clusterId]: {
      ...state[clusterId],
      [platform]: randomString,
    },
  });

  return randomString;
};

export const convertButtonTexts = (button: string) => {
  if (button === "None") return "none";
  if (button === "Book") return "book";
  if (button === "Order Online") return "order";
  if (button === "Buy") return "shop";
  if (button === "Learn More") return "learn_more";
  if (button === "Sign Up") return "sign_up";
  return "";
};
export const revertButtonTexts = (button: string) => {
  if (button === "none") return "None";
  if (button === "book") return "Book";
  if (button === "order") return "Order Online";
  if (button === "shop") return "Buy";
  if (button === "learn_more") return "Learn More";
  if (button === "sign_up") return "Sign Up";
  return "";
};

export const generateSavePostPayload = (
  posts: PostDataType[],
  toBeDeleted: string[],
  campaignId?: string | null
) => ({
  container: posts
    // .filter(({ status }) => ["DRAFT"].includes(status))
    .map((post) => {
      const socialPosts: any = {};
      Object.keys(post.theSocials).forEach((key) => {
        socialPosts[key] = {
          generatedId: generatePostId(post.id, key), // unique id for each post, i need it in backend so i don't create duplicates
          postText: post.theSocials[key as keyof TheSocialsType].text,
          mediaUrls: post.theSocials[key as keyof TheSocialsType].photos,
          postType: post.theSocials[key as keyof TheSocialsType].postType,
          //--- PINTEREST
          board: (post.theSocials as any)?.[key]?.board,
          enabled: (post.theSocials as any)?.[key]?.enabled,
          title: (post.theSocials as any)?.[key]?.title,
          link: (post.theSocials as any)?.[key]?.link,
          //--- X
          threads: (post.theSocials as any)?.[key]?.threads,

          //--- INSTAGRAM
          firstComment: (post.theSocials as any)?.[key]?.firstComment,

          //--- GOOGLE BUSINESS
          button: convertButtonTexts((post.theSocials as any)?.[key]?.button),
          buttonLinks: (post.theSocials as any)?.[key]?.buttonLinks,
          startDate: (post.theSocials as any)?.[key]?.startDate,
          endDate: (post.theSocials as any)?.[key]?.endDate,
          addTime: (post.theSocials as any)?.[key]?.addTime,
          moreDetails: (post.theSocials as any)?.[key]?.moreDetails,
          couponCode: (post.theSocials as any)?.[key]?.couponCode,
          offerLink: (post.theSocials as any)?.[key]?.offerLink,
          tos: (post.theSocials as any)?.[key]?.tos,
        };
      });
      return {
        tags: post.tags.map((tag) => tag.id),
        campaignId: campaignId ?? post.campaignId ?? null,
        scheduleDate: post.date,
        linkShorten: post.linkShorten,
        socialPosts: socialPosts,
        edited: post.edited,
        id: post.id,
      };
    }),
  toBeDeleted,
});

export const formatClusterContainerApiResponse = (
  response: GetClusterContainerResponse,
  allSocials: SupportedSocialPlatforms[]
  // boards: { name: string; id: string }[] | null = null
): PostDataType[] => {
  return response.content.clusters
    .sort(
      (a: any, b: any) =>
        new Date(a.scheduleDate).getTime() - new Date(b.scheduleDate).getTime()
    )
    .map(
      ({
        compaignId,
        id,
        scheduleDate,
        linkShorten,
        status,
        tags,
        theSocials,
      }: any) => {
        const theSocialsCopy: any = {};

        Object.keys(theSocials).forEach((platformName) => {
          theSocialsCopy[platformName] = {
            ...(theSocials?.[platformName as keyof TheSocialsType] ?? {}),
            enabled: theSocials[platformName as keyof TheSocialsType].enabled,
            postType: theSocials[platformName as keyof TheSocialsType].postType,
            text: theSocials[platformName as keyof TheSocialsType].postText,
            photos: theSocials[platformName as keyof TheSocialsType].mediaUrls,
            status: theSocials[platformName as keyof TheSocialsType].status,
          };
          if (platformName === "INSTAGRAM" && theSocials.INSTAGRAM) {
            theSocialsCopy.INSTAGRAM.firstComment =
              theSocials.INSTAGRAM.firstComment ?? "";
          }
          if (platformName === "PINTEREST" && theSocials.PINTEREST) {
            theSocialsCopy.PINTEREST.board = theSocials.PINTEREST.board;
            // theSocialsCopy.PINTEREST.allBoards = boards ?? [];
            theSocialsCopy.PINTEREST.title = theSocials.PINTEREST.title ?? "";
            theSocialsCopy.PINTEREST.link =
              theSocials.PINTEREST.distenationUrl ?? "";
          }
          if (
            platformName === "X" &&
            theSocials.X.threads &&
            theSocials.X.threads.length > 0
          ) {
            theSocialsCopy.X.threads =
              theSocials.X.threads.map(
                ({ threadId, ...rest }: any, i: number) => ({
                  ...rest,
                  id: threadId,
                  active: i === 0,
                })
              ) ?? [];
          }
          if (platformName === "BUSINESS" && theSocials.BUSINESS) {
            theSocialsCopy.BUSINESS.button =
              revertButtonTexts(theSocials.BUSINESS.button) ?? "";
            theSocialsCopy.BUSINESS.title = theSocials.BUSINESS.title ?? "";
            theSocialsCopy.BUSINESS.postType =
              theSocials.BUSINESS.postType === ("WHATS_NEW" as PostType)
                ? "WHATS_NEW"
                : theSocials.BUSINESS.postType;
            theSocialsCopy.BUSINESS.buttonLinks =
              theSocials.BUSINESS.buttonLinks ?? "";
            theSocialsCopy.BUSINESS.startDate =
              theSocials.BUSINESS.startDate ?? "";
            theSocialsCopy.BUSINESS.endDate = theSocials.BUSINESS.endDate ?? "";
            theSocialsCopy.BUSINESS.addTime = theSocials.BUSINESS.addTime ?? "";
            theSocialsCopy.BUSINESS.moreDetails =
              theSocials.BUSINESS.moreDetails ?? "";
            theSocialsCopy.BUSINESS.couponCode =
              theSocials.BUSINESS.couponCode ?? "";
            theSocialsCopy.BUSINESS.offerLink =
              theSocials.BUSINESS.offerLink ?? "";
            theSocialsCopy.BUSINESS.tos = theSocials.BUSINESS.tos ?? "";
          }
          if (platformName === "LINKEDIN" && theSocials.LINKEDIN) {
            theSocialsCopy.LINKEDIN.firstComment =
              theSocials.LINKEDIN.firstComment ?? "";
          }
        });

        const extraSocials = allSocials.filter(
          (s) => !Object.keys(theSocials).includes(s)
        );
        extraSocials.map((extraSocial) => {
          theSocialsCopy[extraSocial] = {
            ...DEFAULT_SOCIALS.SOCIAL_LEVEL_DEFAULTS,
            ...DEFAULT_SOCIALS[extraSocial],
            enabled: false,
          };
        });
        const order = {
          FACEBOOK: 1,
          INSTAGRAM: 2,
          X: 3,
          PINTEREST: 4,
          LINKEDIN: 5,
          BUSINESS: 6,
        };

        // Order the social keys by the specified order before selecting the first enabled one
        const orderedSocialKeys = Object.keys(theSocialsCopy).sort((a, b) => {
          const orderA = order[a as keyof typeof order] || 999;
          const orderB = order[b as keyof typeof order] || 999;
          return orderA - orderB;
        });

        return {
          archived: false,
          edited: false,
          currentTab: (orderedSocialKeys.filter(
            (key) => theSocialsCopy[key].enabled
          )?.[0] || orderedSocialKeys[0]) as SupportedSocialPlatforms,
          date: new Date(scheduleDate),
          id: id,
          status: status,
          linkShorten: linkShorten,
          tags: (tags as any).map((tag: any) => ({
            hex: tag.color,
            id: tag.id,
            name: tag.name,
          })),
          theSocials: theSocialsCopy,
          isCollapsed: false,
          campaignId: compaignId ?? undefined,
        };
      }
    );
};

export const dummyGlobalState = {
  archived: false,
  currentTab: "FACEBOOK",
  date: "2025-02-06T13:26:05.013Z",
  id: "BTZ1Tn8WKc55mD7Q8Dp0",
  status: "DRAFT",
  linkShorten: true,
  tags: [],
  theSocials: {
    LINKEDIN: {
      enabled: true,
      postType: "POST",
      text: "",
      photos: [],
      firstComment: "",
    },
    INSTAGRAM: {
      enabled: true,
      postType: "POST",
      text: "",
      photos: [],
      firstComment: "",
    },
    X: {
      enabled: true,
      postType: "POST",
      text: "",
      photos: [],
    },
    PINTEREST: {
      enabled: true,
      postType: "POST",
      text: "",
      photos: [],
      board: {
        name: "",
        id: "",
      },
    },
    BUSINESS: {
      enabled: true,
      postType: "POST",
      text: "",
      photos: [],
      button: "",
      buttonLinks: "",
      startDate: "",
      endDate: "",
      failedReason: "",
    },
    FACEBOOK: {
      enabled: true,
      postType: "POST",
      text: "",
      photos: [],
    },
  },
  isCollapsed: false,
};

export const getFirstConnectedSocial = (
  theSocials: SupportedSocialPlatforms[]
) => {
  const socialOrder = [
    "FACEBOOK",
    "INSTAGRAM",
    "X", // Twitter
    "PINTEREST",
    "LINKEDIN",
    "BUSINESS", // Google Business
  ];
  return theSocials.sort((a, b) => {
    // Sort based on the predefined order
    return socialOrder.indexOf(a) - socialOrder.indexOf(b);
  })[0] as SupportedSocialPlatforms;
};
