import axios from "axios";
import { convertCalendarTimesToLocal } from "./timezone-helpers";
import {
  BrandDetails,
  Compaign,
  MediaGallery,
  OnboardStore,
  Tag,
  useUserStore,
} from "../store";
import { parseJwt } from "./handlers";
import { PromptTypes } from "@/components/right-bar/chat";
import tags, { Counts } from "../pages/tags";
import { PostLengthType } from "@/components/right-bar/chat-controls";
import { EmojiUsageType } from "@/components/right-bar/chat-controls";
import { BrandVoice } from "@/components/routes/brand-voice/types";
import exp from "constants";
import {
  PostDataType,
  PostType,
  TheSocialsType,
} from "@/components/routes/publish/publish-helpers";
import {
  AllChatsResponse,
  GetClusterContainerResponse,
  ImageStyle,
  ImageStyleResponse,
  Organization,
  SocialPlatform,
  SocialPost,
  StyleSchema,
  StyleSchemaExtended,
} from "./api.types";
import { SimpleBrandVoiceType } from "@/components/right-bar/tone-dropdown";
import { PostStatus } from "@/components/routes/calendar/calendar-helpers";

// --- DETERMINE BACKEND URL BASED ON ENV.
export let API_URL = process.env.NEXT_PUBLIC_BASE ?? "http://localhost:7777/";

// --- CREATE AN AXIOS CLIENT
export const API = axios.create({
  baseURL: API_URL,
  headers: {
    ...axios.defaults.headers.common,
    "ngrok-skip-browser-warning": "true"
  },
});

// TODO: WILL ADD MORE LATER
export type ConnectedSocial = {
  socialName: SupportedSocialPlatforms;
  username: string;
  avatar: string;
  id: string;
  name?: string;
  isPremium?: boolean | null;
};

export interface SocialMedia {
  id: string;
  socialname: string;
  displayName: string;
  avatar: string;
  socialId: string;
  hookId: string;
  updatedAt: Date;
  createdAt: Date;
  ayrshareProfileId?: string | null;
}

interface Profile {
  id: string;
  name: string;
  key: string;
  updatedAt: string;
  createdAt: string;
  webhookRegistered: string[];
  userId: string;
  linkedaccounts: SocialMedia[];
}

enum AccountPlan {
  FREE = "FREE",
  FREETRIAL = "FREETRIAL",
  BUSINESS = "BUSINESS",
}

// Enhanced Profile interface with key field
export interface EnhancedProfile {
  id: string;
  name: string;
  key?: string;
  updatedAt: string;
  createdAt: string;
  webhookRegistered: string[];
  userId: string;
  organizationId: string;
  linkedaccounts: SocialMedia[];
}

// Enhanced Organization Member interface
export interface EnhancedOrganizationMember {
  id: string;
  userId: string;
  organizationId: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  user: {
    email: string;
    firstName: string;
    lastName: string;
    pw: string | null;
    emailVerified: boolean;
    avatar: string;
    joinedAt: string;
    banned: string | null;
    affCode: string | null;
    inviterId: string | null;
    primaryOrganization: string;
    id: string;
    updatedAt: string;
  };
}

// Enhanced Organization interface with all fields from JSON
export interface EnhancedOrganization {
  id: string;
  name: string;
  imageUrl: string | null;
  slug: string;
  industry: string;
  userRoleInOrg: string | null;
  howDidHear: string | null;
  companySize: string | null;
  businessName: string | null;
  serviceLocation: string;
  offeringType: string;
  brandSummary: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  orgId: string | null;
  createdBy: string;
  onboardSkip: boolean;
  createWorkspaceSkip: boolean;
  analyzeSkip: boolean;
  brandDetailSkip: boolean;
  purchaseSkip: boolean;
  plan: string;
  channelsLinkLimit: number;
  seats: number;
  stripeCustomerId: string;
  profile: EnhancedProfile[];
  members: EnhancedOrganizationMember[];
  websiteUrl: string;
}

// Organization Membership interface
export interface OrganizationMembership {
  id: string;
  userId: string;
  organizationId: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  organization: EnhancedOrganization;
}

// Subscription interface
export interface Subscription {
  id: string;
  organizationId: string;
  stripeSubscriptionId: string;
  stripePriceId: string;
  planTier: string;
  billingPeriod: string;
  status: string;
  seats: number;
  monthlyTokens: number;
  price: number;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  trialStart: string;
  trialEnd: string;
  createdAt: string;
  updatedAt: string;
}

// Credit Balance interface
export interface CreditBalance {
  id: string;
  organizationId: string;
  subscriptionId: string;
  monthlyCreditsUsed: number;
  monthlyCreditsTotal: number;
  addonCreditsBalance: number;
  addonCreditUsed: number;
  lastResetDate: string;
  updatedAt: string;
}

// Updated GlobalUserType interface based on the provided JSON
export type GlobalUserType = {
  email: string;
  id: string;
  avatar: string;
  firstName: string;
  lastName: string;
  primaryOrganization: string;
  organizations: EnhancedOrganization[];
  OrganizationMembership: OrganizationMembership[];
  allConnectedSocials: ConnectedSocial[];
  subscription: Subscription;
  creditBalance: CreditBalance;
  addonPurchases: any[];
  // Legacy fields for backward compatibility
  fullName?: string;
  doneTrial?: boolean;
  joinedAt?: string;
  onboardSkip?: boolean;
  brandDetailSkip?: boolean;
  createWorkspaceSkip?: boolean;
  purchaseSkip?: boolean;
  analyzeSkip?: boolean;
  connectedSocialsByName?: Record<SupportedSocialPlatforms, ConnectedSocial>;
  totalPaid?: number;
};

export type SupportedSocialPlatforms =
  | "INSTAGRAM"
  | "FACEBOOK"
  | "X"
  | "LINKEDIN"
  | "BUSINESS"
  | "PINTEREST";

//--- SET OR REOMVE THE AUTH DEFAULT HEADER.
export const setAuthToken = (token: string | null) => {
  if (token) {
    API.defaults.headers.common["Authorization"] = token;
  } else if (token === null) {
    delete API.defaults.headers.common["Authorization"];
  }
};

export const deleteCluster = async (clusterId: string) => {
  await validateToken();
  const response = await API({
    url: `/clusters/cluster-container/clusters/${clusterId}`,
    method: "DELETE",
  });
  return response.data;
};
export const deleteSocialInCluster = async ({
  clusterId,
  socialtype,
}: {
  clusterId: string;
  socialtype: SupportedSocialPlatforms;
}) => {
  await validateToken();
  const response = await API({
    url: `/clusters/cluster-container/posts/${clusterId}/${socialtype}`,
    method: "DELETE",
  });
  return response.data;
};
export const shortenLinks = async (socials: any) => {
  await validateToken();
  const response = await API({
    url: `/clusters/shortlinks`,
    method: "POST",
    data: socials,
  });
  return response.data;
};

export const validateToken = () => {
  return new Promise<void>(async (resolve) => {
    try {
      let prevToken = API.defaults.headers.common["Authorization"] as string;

      if (
        (window as any)?.refreshTokenClerk &&
        prevToken &&
        (!prevToken ||
          !parseJwt(prevToken)?.exp ||
          Date.now() >= (parseJwt(prevToken)?.exp ?? 0x0))
      ) {
        let token = await (window as any).refreshTokenClerk({});
        setAuthToken(token);
      }

      resolve();
    } catch (e) {
      resolve();
    }
  });
};

export const getUser = async () => {
  await validateToken();
  const response = await API({
    url: `/account/get-user`,
    method: "GET",
  });

  if (response.data && response.data?.allConnectedSocials) {
    response.data.allConnectedSocials = response.data?.allConnectedSocials.map(
      (social: any) =>
        !social?.avatar
          ? { ...social, avatar: "/imgs/largeDefaultImage.png" }
          : social
    );
  }
  return response.data as GlobalUserType;
};

export const signOutAllSessions = async () => {
  await validateToken();
  const response = await API({
    url: `/account/signout-allsessions`,
    method: "POST",
  });

  return response.data;
};

export const getGlobalDetails = async () => {
  await validateToken();
  const response = await API({
    url: `/general/`,
    method: "GET",
  });
  return response.data;
};

export const skipOnboarding = async (
  orgId: string,
  details: Partial<OnboardStore["companyDetails"]> = {}
) => {
  await validateToken();
  const response = await API({
    url: `/account/skip-onboarding`,
    method: "PUT",
    data: {
      orgId,
      ...details,
    },
  });
  return response.data;
};

export const getPortal = async (returnUrl: string) => {
  await validateToken();
  const response = await API({
    url: `/stripe/billing-portal`,
    method: "POST",
    data: { returnUrl: `${window.location.origin}${returnUrl}` },
  });
  return response.data;
};

export type AiGeneratedPosts =
  | {
      aiDate: string;
      socialPosts: {
        [key in SupportedSocialPlatforms]?: {
          content: string;
          postType: string;
          postImage?: string[];
          type: PostType;
          firstComment?: string;
          title?: string;
          description?: string;
          threads?: { content: string }[];
        };
      };
    }[]
  | null;

export type ChatResponse = {
  aiResponse: string;
  responseType:
    | "CREATE_FROM_SCRATCH"
    | "EDIT_EXISTING"
    | "CHAT_NORMALLY"
    | "EDIT_DATES";
  posts: AiGeneratedPosts;
  modifiedPosts: TheSocialsType[];
  genStageId: string;
  newDates: string[];
  addOnTopOfExisting?: boolean;
  showModal?: "UPGRADE_PLAN" | "BUY_TOKENS";
};

export const ImageChatWithAI = async (
  primaryOrg: string | undefined,
  genStageId: string | null,
  brandVoice: SimpleBrandVoiceType | null,
  tones: string[],
  platforms: {
    [key: string]: string;
  },
  timeNow: string,
  emojiUsage: EmojiUsageType,
  postLength: PostLengthType,
  imageIds: string[]
): Promise<ChatResponse> => {
  await validateToken();
  const response = await API({
    url: `/ai/image-chat`,
    method: "POST",
    data: {
      genStageId,
      platforms,
      emojiUsage: emojiUsage.toUpperCase(),
      postLength: postLength.toUpperCase(),
      promptType: "FROM_IMAGE",
      imageIds,
      timeNow,
      tones: tones.length ? tones : undefined,
      primaryOrgId: primaryOrg,
      brandVoice: brandVoice?.id,
    },
  });
  return response.data;
};
export const generateHashtags = async (
  postContent: string
): Promise<ChatResponse> => {
  await validateToken();
  const response = await API({
    url: `/ai/generate-hashtags`,
    method: "POST",
    data: { content: postContent },
  });
  return response.data?.data?.content;
};

export const UrlChatWithAI = async (
  primaryOrg: string | undefined,
  genStageId: string | null,
  brandVoice: SimpleBrandVoiceType | null,
  tones: string[],
  platforms: {
    [key: string]: string;
  },
  timeNow: string,
  emojiUsage: EmojiUsageType,
  postLength: PostLengthType,
  urls: string[]
): Promise<ChatResponse> => {
  await validateToken();
  const response = await API({
    url: `/ai/url-chat`,
    method: "POST",
    data: {
      genStageId,
      platforms,
      emojiUsage: emojiUsage.toUpperCase(),
      postLength: postLength.toUpperCase(),
      promptType: "FROM_URL",
      urls,
      timeNow,
      tones: tones.length ? tones : undefined,
      primaryOrgId: primaryOrg,
      brandVoice: brandVoice?.id,
    },
  });
  return response.data;
};
// Now update the chatWithAI function with the return type
export const chatWithAI = async (
  primaryOrg: string | undefined,
  genStageId: string | null,
  attachedFileIds: string[],
  brandVoice: SimpleBrandVoiceType | null,
  tones: string[],
  promptType: PromptTypes,
  platforms: {
    [key: string]: string;
  },
  timeNow: string,
  currentPosts: any[],
  emojiUsage: EmojiUsageType,
  postLength: PostLengthType,
  prompt?: string,
  attachedFile?: string,
  images?: string[],
  externalSiteLinks?: string[]
): Promise<ChatResponse> => {
  await validateToken();
  const response = await API<ChatResponse>({
    url: `/ai/chat`,
    method: "POST",
    data: {
      genStageId,
      platforms,
      emojiUsage: emojiUsage.toUpperCase(),
      postLength: postLength.toUpperCase(),
      promptType,
      attachedFileIds,
      prompt,
      timeNow,
      tones: tones.length ? tones : undefined,
      primaryOrgId: primaryOrg,
      currentPosts,
      attachedFile,
      images,
      brandVoice: brandVoice?.id,
      externalSiteLinks,
    },
  });
  return response.data;
};

export const createClusterContainer = async () => {
  await validateToken();
  const response = await API({
    url: `/clusters/create-clusters-container`,
    method: "POST",
  });
  return response.data;
};
export const getClusterById = async (id: string) => {
  await validateToken();
  const response = await API({
    url: `/clusters/cluster-by-id/${id}`,
    method: "GET",
  });
  return response.data.cluster;
};

export const getChats = async (
  pageIndex?: number,
  pageSize?: number,
  searchText?: string
): Promise<AllChatsResponse> => {
  await validateToken();
  const response = await API<AllChatsResponse>({
    url: `/clusters/cluster-containers?${
      pageIndex ? `pageIndex=${pageIndex + 1}&` : ""
    }${pageSize ? `pageSize=${pageSize}&` : ""}${
      searchText ? `searchText=${searchText}` : ""
    }`,
    method: "GET",
  });
  return response.data;
};

export const loadChatMessages = async (genId: string) => {
  await validateToken();
  const response = await API({
    url: `/clusters/cluster-containers/messages/${genId}`,
    method: "GET",
  });
  return response.data;
};
export const generateExamplePrompt = async () => {};

export const deleteChats = async (
  chatIds: string[] | "ALL_CHATS"
): Promise<AllChatsResponse> => {
  await validateToken();
  const response = await API<AllChatsResponse>({
    url: `/clusters/cluster-container/containersforchat`,
    method: "DELETE",
    data: {
      containers: chatIds,
    },
  });
  return response.data;
};

export const undoDeleteChats = async (chatIds: string[]) => {
  await validateToken();
  const response = await API({
    url: `/clusters/cluster-container/containers`,
    method: "POST",
    data: {
      containers: chatIds,
    },
  });
  return response.data;
};
export const getUrlFavicon = async (url: string) => {
  await validateToken();
  const response = await API({
    url: `/ai/url-metadata?url=${url}`,
    method: "GET",
  });
  return response.data?.data;
};

export const resetChat = async (genId: string) => {
  await validateToken();
  const response = await API({
    url: `/clusters/cluster-containers/${genId}/reset-messages`,
    method: "POST",
  });
  return response.data?.data;
};

export const updateChat = async (
  chatId: string,
  field: "chatTitle" | "chatDescription",
  content: string
) => {
  await validateToken();
  const response = await API({
    url: `/clusters/update-cluster-container/${chatId}`,
    method: "PUT",
    data: {
      [field]: content,
    },
  });
  return response.data;
};

export const createDraftClusters = async (
  clusterContainerId: string,
  howMany: number
) => {
  await validateToken();
  const response = await API({
    url: `/clusters/create-draft-clusters/${clusterContainerId}`,
    method: "POST",
    data: {
      howMany,
    },
  });
  return response.data;
};

export const savePost = async (genId: string, payload: any) => {
  await validateToken();
  
  // Get the selected style from global state
  const { useStylesStore } = await import("../store");
  const selectedStyle = useStylesStore.getState().selectedStyle;
  const selectedQuality = useStylesStore.getState().selectedQuality;
  const selectedDesignStyle = useStylesStore.getState().selectedDesignStyle;
  // Add styleId to payload if a style is selected
  const enhancedPayload = {
    ...payload,
    ...(selectedStyle?.id && { styleId: selectedStyle.id }),
    ...((selectedStyle?.id && selectedQuality) && { quality: selectedQuality.toLowerCase() }),
    ...((selectedStyle?.id && selectedDesignStyle) && { designStyle: selectedDesignStyle.toUpperCase() }),
  };
  
  const response = await API({
    url: `/clusters/cluster-container/${genId}/posts`,
    method: "POST",
    data: enhancedPayload,
  });
  return response.data;
};

export const getPinterestBoards = async (): Promise<
  { name: string; id: string }[] | null
> => {
  await validateToken();
  const response = await API({
    url: `/clusters/pinterest-boards`,
    method: "GET",
  });
  return response.data.content.pinterest.map(
    ({ name, id }: { name: string; id: string }) => {
      return { name: name.length > 7 ? name.slice(0, 7) + "..." : name, id };
    }
  );
};

export const scheudlePost = async (
  genStageId: string,
  postNow: boolean,
  specificClusters?: string[]
) => {
  await validateToken();
  const response = await API({
    url: `/clusters/cluster-container/postcluster/${genStageId}`,
    method: "POST",
    data: {
      schedulePosts: !postNow,
      ...(specificClusters && specificClusters.length
        ? { specificClusters }
        : {}),
    },
    timeout: 20 * 60 * 1000,
  });
  return response.data.results;
};
export const removeTagFromCluster = async (
  clusterId: string,
  tagId: string
) => {
  await validateToken();
  const response = await API({
    url: `/tag/delete-tag-cluster/${clusterId}`,
    method: "DELETE",
    data: {
      tagId: tagId,
    },
  });
  return response.data;
};

export const addTagToCluster = async (clusterId: string, tagId: string) => {
  await validateToken();
  const response = await API({
    url: `/tag/add-tag-cluster/${clusterId}`,
    method: "POST",
    data: {
      tagId: tagId,
    },
  });
  return response.data;
};
export const reSchedulePost = async (clusterId: string, newDate: Date) => {
  await validateToken();
  const response = await API({
    url: `/clusters/update-cluster-schedule-date/${clusterId}`,
    method: "PUT",
    data: {
      scheduleDate: newDate,
    },
  });
  return response.data;
};

export const moveToDraft = async (clusterId: string) => {
  await validateToken();
  const response = await API({
    url: `/clusters/move-to-drafts/${clusterId}`,
    method: "PUT",
  });
  return response.data;
};

export const getClusterContainer = async (
  genStageId: string
): Promise<GetClusterContainerResponse> => {
  await validateToken();
  const response = await API<GetClusterContainerResponse>({
    url: `/clusters/cluster-container/${genStageId}/posts`,
    // url: `/clusters/get-cluster-container/${genStageId}`,
    method: "GET",
  });
  return response.data;
};

export const getAllPosts = async ({
  pageIndex = 0,
  pageSize = 5,
  search,
  tags,
  publishers,
  platforms,
  status,
}: {
  pageIndex?: number;
  pageSize?: number;
  search?: string;
  tags?: string[];
  publishers?: string[];
  platforms?: string[];
  status?: string[];
}): Promise<any> => {
  await validateToken();
  const response = await API<any>({
    url: `/clusters/get-all-posts`,
    method: "POST",
    data: Object.assign(
      {},
      search && search.length ? { search } : {},
      typeof pageIndex === "number" ? { pageIndex } : {},
      typeof pageSize === "number" ? { pageSize } : {},
      tags && Array.isArray(tags) && tags.length ? { tags } : {},
      publishers && Array.isArray(publishers) && publishers.length
        ? { publishers }
        : {},
      platforms && Array.isArray(platforms) && platforms.length
        ? { platforms }
        : {},
      status && Array.isArray(status) && status.length ? { status } : {}
    ),
  });

  return response.data?.content;
};

export const getCalendarPosts = async ({
  startDate,
  endDate,
  publisherIds,
  platforms,
  tagIds,
  statuses,
}: {
  startDate: Date;
  endDate: Date;
  publisherIds?: string[];
  platforms?: SupportedSocialPlatforms[];
  tagIds?: string[];
  statuses?: PostStatus[];
}): Promise<any> => {
  await validateToken();
  const response = await API<any>({
    url: `/clusters/get-clusters-for-calendar`,
    method: "POST",
    data: {
      startDate,
      endDate,
      publisherIds,
      platforms,
      tagIds,
      statuses,
    },
  });

  // Convert all times from UTC to local timezone
  const localCalendarData = convertCalendarTimesToLocal(response.data.content);
  return localCalendarData;
};

export const createCheckoutSession = async (
  plan:
    | "KLEO"
    | "RESETTOKENS"
    | "ADDEXTRASLOTS"
    | "DECREASESLOTS"
    | "CHANGEPLAN"
    | "ADDEXTRAMEMBERS",
  commitment: "MONTHLY" | "YEARLY" | "PAYMENT",
  slots: number,
  seats: number,
  withTrial: boolean = false
) => {
  await validateToken();
  const response = await API({
    url: `/payment/init-payment`,
    method: "POST",
    data: {
      plan,
      commitment,
      slots,
      seats,
      withTrial,
    },
  });
  return response.data;
};

export const cancelSubscription = async (data: {
  rate: string;
  reason: string;
  feedback: string;
}) => {
  await validateToken();
  const response = await API({
    url: `/payment/cancel-subscription`,
    method: "POST",
    data: data,
  });
  return response.data;
};

export const reactivateSubscription = async () => {
  await validateToken();
  const response = await API({
    url: `/payment/reactivate-subscription`,
    method: "POST",
    data: {},
  });
  return response.data;
};

export const upgradeSubscription = async (data: {
  planTier: PlanTier;
  billingPeriod: BillingPeriod;
}) => {
  await validateToken();
  const response = await API({
    url: `/stripe/upgrade-subscription`,
    method: "POST",
    data: {
      planTier: data.planTier,
      billingPeriod: data.billingPeriod,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export type PlanTier = "CREATOR" | "BUSINESS" | "AGENCY";
export type BillingPeriod = "MONTHLY" | "ANNUAL";

export const createStripeCheckoutSession = async (payload: {
  planTier: PlanTier;
  billingPeriod: BillingPeriod;
  successUrl: string;
  cancelUrl: string;
}) => {
  await validateToken();
  const { planTier, billingPeriod, successUrl, cancelUrl } = payload;
  
  const response = await API({
    url: `/stripe/create-checkout-session`,
    method: "POST",
    data: {
      planTier,
      billingPeriod,
      successUrl,
      cancelUrl,
    },
  });
  return response.data;
};

export const createStripeCheckoutSessionCoupon = async (payload: {
  planTier: PlanTier;
  billingPeriod: BillingPeriod;
  successUrl: string;
  cancelUrl: string;
}) => {
  await validateToken();
  const { planTier, billingPeriod, successUrl, cancelUrl } = payload;
  
  const response = await API({
    url: `/stripe/create-checkout-session-with-coupon`,
    method: "POST",
    data: {
      planTier,
      billingPeriod,
      successUrl,
      cancelUrl,
    },
  });
  return response.data;
};

export const createStripeCreditsCheckout = async (payload: {
  successUrl: string;
  cancelUrl: string;
  packId: string;
}): Promise<{ url: string }> => {
  await validateToken();
  const { successUrl, cancelUrl, packId } = payload;
  
  const response = await API({
    url: `/stripe/credits/checkout`,
    method: "POST",
    data: {
      successUrl,
      cancelUrl,
      packId,
    },
  });
  console.log(response.data, 'response.data')
  return response.data;
};

export const changeSubscription = async (payload: {
  planTier: PlanTier;
  billingPeriod: BillingPeriod;
}) => {
  await validateToken();
  const { planTier, billingPeriod } = payload;
  
  const response = await API({
    url: `/stripe/change-subscription`,
    method: "POST",
    data: {
      planTier,
      billingPeriod,
    },
  });
  return response.data;
};

export const createOrganizationReq = async (
  name: string,
  slug: string,
  industry: string,
  file?: File | null,
  companySize?: string,
  userRoleInOrg?: string,
  howDidHear?: string,
  analyzeSkip: boolean = false,
  brandDetailSkip: boolean = false,
  purchaseSkip: boolean = false,
  createWorkspaceSkip: boolean = false
) => {
  await validateToken();
  const formData = new FormData();

  formData.append("name", name);
  formData.append("slug", slug);
  formData.append("industry", industry);
  file && formData.append("file", file);
  formData.append("analyzeSkip", analyzeSkip.toString());
  formData.append("brandDetailSkip", brandDetailSkip.toString());
  formData.append("purchaseSkip", purchaseSkip.toString());
  formData.append("createWorkspaceSkip", createWorkspaceSkip.toString());
  companySize && formData.append("companySize", companySize);
  userRoleInOrg && formData.append("userRoleInOrg", userRoleInOrg);
  howDidHear && formData.append("howDidHear", howDidHear);
  const response = await API({
    url: `/organization/create-organization`,
    method: "POST",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const updateOrganizationReq = async (
  id: string,
  workspaceDetailsPayload: {
    name: string;
    slug: string;
    file: File | null;
    companySize?: string;
    userRoleInOrg?: string;
    howDidHear?: string;
  } | null,
  brandDetails: BrandDetails | null,
  brandDetailSkip?: boolean
) => {
  await validateToken();
  const formData = new FormData();
  if (workspaceDetailsPayload) {
    const { name, slug, file, companySize, userRoleInOrg, howDidHear } =
      workspaceDetailsPayload;
    name.length && formData.append("name", name);
    slug.length && formData.append("slug", slug);
    file && formData.append("file", file);
    companySize && formData.append("companySize", companySize);
    userRoleInOrg && formData.append("userRoleInOrg", userRoleInOrg);
    howDidHear && formData.append("howDidHear", howDidHear);
  }

  if (brandDetails) {
    formData.append("bussinesName", brandDetails.bussinesName);
    formData.append("brandSummary", brandDetails.brandSummary);
    formData.append("serviceLocation", brandDetails.serviceLocation);
    formData.append("offeringType", brandDetails.offeringType);
  }
  formData.append("brandDetailSkip", brandDetailSkip ? "true" : "false");
  const response = await API({
    url: `/organization/update-organization/${id}`,
    method: "PUT",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const updateSummary = async (summary: string) => {
  await validateToken();

  const response = await API({
    url: `/organization/update-summary`,
    method: "PUT",
    data: {
      summary,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const deleteFreeOrg = async () => {
  await validateToken();

  const response = await API({
    url: `/organization/delete-free-org`,
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const addInvitesOrg = async (
  orgId: string,
  invites: OnboardStore["inviteMembers"]
) => {
  await validateToken();

  const response = await API<{
    status?: boolean;
  }>({
    url: `/organization/add-invites`,
    method: "PUT",
    data: {
      orgId,
      invites,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export interface OrgInvitation {
  id: string;
  userId: string;
  email: string;
  invited: Date | null;
  role: "ADMIN" | "MEMBER";
  createdAt: Date;
}
export const fetchInitialDetails = async () => {
  await validateToken();
  const response = await API<{
    status?: boolean;
    content?: {
      prefered: string;
      organizations: Organization[];
      invitations: OrgInvitation[];
    };
  }>({
    url: `/organization/initial-details`,
    method: "GET",
  });
  return response.data;
};

export const fetchSocialConnectLink = async () => {
  await validateToken();
  const response = await API<{
    status?: boolean;
    content?: {
      url: string;
    };
  }>({
    url: `/onboard/connectaccounts`,
    method: "GET",
  });
  return response.data;
};

export const setPrimaryOrganization = async (id: string) => {
  await validateToken();
  const response = await API<{
    status?: boolean;
    content?: {
      url: string;
    };
  }>({
    url: `/onboard/setprimaryorg`,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    data: {
      id,
    },
  });

  if (response.data?.status) {
    let state = useUserStore.getState().globalUser;
    if (state) {
      useUserStore.getState().setGlobalUser({
        ...state,
        primaryOrganization: id,
      });
    }
  }
  return response.data;
};

export const checkOrganizationSlug = async (slug: string) => {
  await validateToken();
  const response = await API<{
    status?: boolean;
    content?: {
      url: string;
    };
  }>({
    url: `/onboard/checkorgslugs/${slug}`,
    method: "GET",
  });
  return response.data;
};

export const unlinkSocial = async (socialName: string) => {
  await validateToken();
  const response = await API({
    url: `/onboard/unlink/${socialName}`,
    method: "DELETE",
  });
  return response.data;
};

export const uploadChatFile = async (
  formData: FormData,
  fileId: string
): Promise<{ message: string; url: string }> => {
  await validateToken();
  const response = await API({
    url: `/ai/upload-chat-file?fileId=${fileId}`,
    method: "POST",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const fetchSocialsConnected = async () => {
  await validateToken();
  const response = await API<{
    status?: boolean;
    content?: SocialMedia[];
  }>({
    url: `/onboard/socialsinfo`,
    method: "GET",
  });
  return response.data;
};

export const fetchUserTags = async (
  pageIndex: number = 0,
  pageSize: number = 10,
  search?: string
) => {
  await validateToken();

  const response = await API<{
    totalCount: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    tags: Tag[];
    counts: Counts;
  }>({
    url:
      `/tag/fetch-tags?pageIndex=${pageIndex}&pageSize=${pageSize}` +
      (search && search.length ? `&search=${search}` : ""),
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const createUserTag = async (tag: string, color: string) => {
  await validateToken();

  const response = await API<Tag>({
    url: `/tag/create`,
    method: "POST",
    data: {
      name: tag,
      color: color,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const updateUserTag = async (id: string, tag: string, color: string) => {
  await validateToken();

  const response = await API<Tag>({
    url: `/tag/update/${id}`,
    method: "PUT",
    data: {
      name: tag,
      color: color,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const deleteUserTag = async (id: string) => {
  await validateToken();

  const response = await API<Tag>({
    url: `/tag/delete`,
    method: "DELETE",
    data: {
      id,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const fetchUserCompaigns = async (
  pageIndex: number = 0,
  pageSize: number = 10,
  search?: string
) => {
  await validateToken();

  const response = await API<{
    totalCount: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    campaigns: Compaign[];
    counts: Counts;
  }>({
    url:
      `/campaign/fetch-campaigns?pageIndex=${pageIndex}&pageSize=${pageSize}` +
      (search && search.length ? `&search=${search}` : ""),
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const createUserCompaign = async (name: string, color: string) => {
  await validateToken();

  const response = await API<Tag>({
    url: `/campaign/create`,
    method: "POST",
    data: {
      name,
      color,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const updateUserCompaign = async (
  id: string,
  name: string,
  color: string
) => {
  await validateToken();

  const response = await API<Tag>({
    url: `/campaign/update/${id}`,
    method: "PUT",
    data: {
      name: name,
      color: color,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const deleteUserCompaign = async (id: string) => {
  await validateToken();

  const response = await API<Tag>({
    url: `/campaign/delete`,
    method: "DELETE",
    data: {
      id,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const createMediaGallery = async (name: string, file: File) => {
  await validateToken();
  const formData = new FormData();

  formData.append("name", name);
  file && formData.append("file", file);

  const response = await API({
    url: `/media/create`,
    method: "POST",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const fetchMediaGallery = async (
  pageIndex: number = 0,
  pageSize: number = 10,
  type: string,
  search?: string,
  favoritesOnly?: boolean
) => {
  await validateToken();

  const response = await API<{
    totalCount: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    mediagallery: MediaGallery[];
  }>({
    url:
      `/media/fetch-mediagallery?pageIndex=${pageIndex}&pageSize=${pageSize}` +
      (search && search.length ? `&search=${search}` : "") +
      (type && type !== "all" ? `&type=${type}` : "") +
      (favoritesOnly ? `&favoritesOnly=true` : ""),
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

interface Src {
  original: string;
  large2x: string;
  large: string;
  medium: string;
  small: string;
  portrait: string;
  landscape: string;
  tiny: string;
}

interface Photo {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: Src;
  liked: boolean;
  alt: string;
}

interface User {
  id: number;
  name: string;
  url: string;
}

interface VideoFile {
  id: number;
  quality: string;
  file_type: string;
  width: number;
  height: number;
  fps: number;
  link: string;
  size: number;
}

interface VideoPicture {
  id: number;
  nr: number;
  picture: string;
}

interface Video {
  id: number;
  width: number;
  height: number;
  duration: number;
  full_res: string | null;
  tags: string[];
  url: string;
  image: string;
  avg_color: string | null;
  user: User;
  video_files: VideoFile[];
  video_pictures: VideoPicture[];
}

interface PexelsResponse {
  page: number;
  per_page: number;
  photos?: Photo[];
  videos?: Video[];
  total_results: number;
  next_page: string;
  url?: string;
}

export const fetchPexels = async (
  pageIndex: number = 0,
  pageSize: number = 10,
  type: string,
  search?: string
) => {
  await validateToken();

  const response = await API<{
    status: boolean;
    content: PexelsResponse;
  }>({
    url:
      `/media/fetch-pexels?pageIndex=${pageIndex}&pageSize=${pageSize}` +
      (search && search.length ? `&search=${search}` : "") +
      (type && type !== "all" ? `&type=${type}` : ""),
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const updateUserMedia = async (id: string, name: string) => {
  await validateToken();

  const response = await API<Tag>({
    url: `/media/update/${id}`,
    method: "PUT",
    data: {
      name: name,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const deleteUserMedia = async (id: string) => {
  await validateToken();

  const response = await API<Tag>({
    url: `/media/delete`,
    method: "DELETE",
    data: {
      id,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const getAllBrandVoice = async () => {
  await validateToken();

  const response = await API<BrandVoice[]>({
    url: `/brand-voice`,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const analyzeBrandVoice = async (type: string, value: string | File) => {
  await validateToken();

  const formData = new FormData();
  formData.append("type", type);
  if (typeof value === "string") {
    formData.append("value", value);
  } else {
    formData.append("file", value);
  }

  const response = await API<BrandVoice>({
    url: `/brand-voice/analyze`,
    method: "POST",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  console.log(response.data);
  return response.data;
};

export const createBrandVoice = async (data: BrandVoice) => {
  await validateToken();

  const response = await API<BrandVoice>({
    url: `/brand-voice`,
    method: "POST",
    data,
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const deleteBrandVoice = async (id: string) => {
  await validateToken();

  const response = await API<BrandVoice>({
    url: `/brand-voice/${id}`,
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};
export const updateBrandVoice = async (data: BrandVoice) => {
  await validateToken();
  const response = await API<BrandVoice>({
    url: `/brand-voice/${data.id}`,
    method: "PUT",
    data,
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const searchBrandVoice = async (search: string) => {
  await validateToken();
  const response = await API<BrandVoice[]>({
    url: `/brand-voice/search`,
    method: "GET",

    headers: {
      "Content-Type": "application/json",
    },
    data: {
      searchContent: search,
    },
  });
  return response.data;
};

export const fetchOrganizationAnalyzes = async (url: string) => {
  await validateToken();
  const response = await API({
    url: `/organization/analyze`,
    method: "POST",
    data: {
      url,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

export const getStats = async () => {
  await validateToken();
  const response = await API({
    url: `/stats`,
    method: "GET",
  });
  return response.data;
};
export const resetTokens = async () => {
  await validateToken();
  const response = await API({
    url: `/payment/reset-tokens`,
    method: "POST",
  });
  return response.data;
};

export const generateStyleSchema = async (data: {
  name: string;
  prompt: string;
  inspirationImage?: File;
  contextUrl?: string;
  quality?: string;
  numImages?: number;
  organizationId: string;
  emoji?: string;
}) => {
  await validateToken();

  const {
    name,
    prompt,
    inspirationImage,
    contextUrl,
    quality,
    numImages,
    organizationId,
    emoji,
  } = data;

  const formData = new FormData();
  formData.append('name', name);
  formData.append('prompt', prompt);
  if (inspirationImage) {
    formData.append('inspirationImage', inspirationImage);
  }
  if (contextUrl) {
    formData.append('contextUrl', contextUrl);
  }
  if (quality) {
    formData.append('quality', quality);
  }
  if (numImages) {
    formData.append('numImages', numImages.toString());
  }
  formData.append('organizationId', organizationId);
  if (emoji) {
    formData.append('emoji', emoji);
  }

  const response = await API({
    url: `/style/generate`,
    method: "POST",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const getStyleSchemas = async (): Promise<StyleSchema[]> => {
  await validateToken();
  
  const response = await API({
    url: `/style`,
    method: "GET", 
  });
  
  return response.data;
};

export const getStyleImages = async (id: string): Promise<ImageStyleResponse> => {
  await validateToken();
  
  const response = await API({
    url: `/style/${id}`,
    method: "GET", 
  });
  
  return response.data;
};
export const updateStyle = async (id: string, data: Partial<StyleSchema>) => {
  await validateToken();
  const response = await API({
    url: `/style/${id}`,
    method: "PUT",
    data,
  });
  return response.data;
};

export const deleteStyle = async (id: string) => {
  await validateToken();
  const response = await API({
    url: `/style/${id}`,
    method: "DELETE",
  });
  return response.data;
};

export const generateStyleImages = async (data: {
  numStyles?: number;
  userInput?: string;
  useHeadline?: boolean;
  useSubtext?: boolean;
  useCta?: boolean;
  headlineText?: string;
  subtextText?: string;
  ctaText?: string;
  styleSchemaId: string;
  quality?: string;
  numImages?: number;
  designStyle?: string;
}) => {
  await validateToken();
  const response = await API({
    url: "/style/images/generate",
    method: "POST",
    data,
  });
  return response.data;
};

export const deleteStyleImage = async (id: string) => {
  await validateToken();
  const response = await API({
    url: `/style/images/${id}`,
    method: "DELETE",
  });
  return response.data;
};

export const toggleStyleImageFavorite = async (id: string, isMediaGallery: boolean = false) => {
  await validateToken();
  const response = await API({
    url: `/style/images/${id}/favorite`,
    method: "PATCH",
    data: {
      isMediaGallery,
    },
  });
  return response.data;
};

export const replaceImage = async (id: string, file: Blob | File, imageToReplace?: string) => {
  await validateToken();
  
  const formData = new FormData();
  formData.append('image', file);
  imageToReplace && formData.append('imageToReplace', imageToReplace);  
  const response = await API({
    url: `/style/images/${id}/replace`,
    method: "PUT",
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};
export const replaceMediaGallery = async (id: string, file: Blob | File, imageToReplace?: string) => {
  await validateToken();
  
  const formData = new FormData();
  formData.append('image', file);
  imageToReplace && formData.append('imageToReplace', imageToReplace);  
  const response = await API({
    url: `/style/media-gallery/${id}/replace`,
    method: "PUT",
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};
// Fetch all styles
export const fetchStyles = async (): Promise<StyleSchemaExtended[]> => {
  const response = await API({
    url: "/style",
    method: "GET",
  });
  return response.data;
};

// analyze-image
export const analyzeImage = async (imageUrl: string | string[]) => {
  await validateToken();
  const response = await API({
    url: `/style/analyze-image`,
    method: "POST",
    data: {
      imageUrl,
    },
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response.data;
};

export const regnerateImagePost = async (imageUrl:string) => {
  await validateToken();
  const response = await API({
    url: `/style/regenerate-image-post`,
    method: "POST",
    data: {
      imageUrl,
    },
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response.data;
}

export const getAllFavoritesImage = async () => {
  await validateToken();
  const response = await API({
    url: `/style/favorites/all`,
    method: "GET",
  });
  return response.data;
}
export const generateImagePost = async (payload: {socialPostIds: string[], styleId: string, quality: string, designStyle: string}) => {
  await validateToken();
  const response = await API({
    url: `/clusters/generate-images-for-posts`,
    method: "POST",
    data: {
      ...payload,
    },
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response.data;
}

/**
 * Upload brand document (file, URL, or text content)
 */
export const uploadBrandDocument = async (
  organizationId: string,
  upload: {
    name: string;
    type: 'pdf' | 'doc' | 'text' | 'url';
    content: string; // base64 for files, text for textarea, url for links
  }
) => {
  await validateToken();

  const formData = new FormData();
  formData.append('organizationId', organizationId);
  formData.append('name', upload.name);

  if (upload.type === 'url') {
    formData.append('url', upload.content);
  } else if (upload.type === 'text') {
    formData.append('textContent', upload.content);
  } else {
    // Convert base64 to blob for file uploads
    const response = await fetch(upload.content);
    const blob = await response.blob();
    formData.append('file', blob, upload.name);
  }

  const result = await API({
    url: `/brand-documents/upload`,
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return result.data;
};

/**
 * Save Brand Kit to database
 * This stores ConfirmBrandKit data to BrandKit table
 */
export const saveBrandKit = async (data: {
  brandName: string;
  tagline?: string;
  brandSummary?: string;
  keyServices?: string[];
  toneIndicators?: string[];
  colorPalette?: {
    primary: string;
    secondary?: string;
    accent?: string;
    background?: string;
    text?: string;
  };
  typography?: {
    headingFont?: string;
    bodyFont?: string;
  };
  topImages?: string[];
  favicon?: string;
}) => {
  await validateToken();

  const response = await API({
    url: `/organization/brand-kit/save`,
    method: "POST",
    data: {
      brandName: data.brandName,
      tagline: data.tagline,
      brandSummary: data.brandSummary,
      keyServices: data.keyServices || [],
      toneIndicators: data.toneIndicators || [],
      colorPalette: data.colorPalette,
      typography: data.typography,
      topImages: data.topImages || [],
      favicon: data.favicon,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

/**
 * Save Brand Voice to BrandVoice table
 * This stores ReviewBrandVoice data
 */
export const saveBrandVoiceFromKit = async (
  organizationId: string,
  data: {
    voiceName?: string;
    purpose: string;
    audience: string;
    tone: string[];
    emotions: string[];
    character: string[];
    syntax: string[];
    language: string;
    competitors?: string[];
  }
) => {
  await validateToken();

  const payload = {
    voiceName: data.voiceName || "Brand Voice",
    purpose: data.purpose,
    audience: data.audience,
    tone: data.tone,
    emotion: data.emotions,
    character: data.character,
    syntax: data.syntax,
    language: [data.language], // Convert single language to array for BrandVoice table
    emoji: "📢", // Default emoji
    color: "#F723F7", // Default color (pink)
    organizationId,
  };

  const response = await API<BrandVoice>({
    url: `/brand-voice`,
    method: "POST",
    data: payload,
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};