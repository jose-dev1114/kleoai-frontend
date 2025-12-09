export interface GetClusterContainerResponse {
  message: string;
  content: {
    container: ChatContainer;
    clusters: Cluster[];
  };
}

interface ChatContainer {
  id: string;
  chatTitle: string;
  chatDescription: string;
  chatHistorySummary: string;
  createdAt: string;
  compaignId: string | null;
  updatedAt: string;
  userId: string;
  messages: ChatMessage[];
}

interface ChatMessage {
  id: string;
  content: string;
  attachments: any[];
  action: "CREATE" | "EDIT" | "EDIT_DATES" | "CHAT" | null;
  index: number;
  role: "USER" | "ASSISTANT";
  promptType: string;
  genStageId: string;
}

interface Cluster {
  id: string;
  status: "DRAFT" | "POSTED" | "SCHEDULED";
  linkShorten: boolean;
  archived: boolean;
  compaignId: string | null;
  userId: string;
  updatedAt: string;
  createdAt: string;
  generationStageId: string;
  compaign: string | null;
  tags: { id: string; name: string; color: string }[];
  theSocials: Record<SocialPlatform, SocialPost>;
}

export type AllPostsSingletype = Cluster & {
  publisherId: string;
  scheduleDate: string;
  publisher: {
    avatar: string;
    id: string;
    lastName: string;
    firstName: string;
  };
};

export interface SocialPost {
  id: string;
  platform: SocialPlatform;
  postUrl: string;
  failed: boolean;
  mediaUrls: string[];
  postText: string;
  postType: "POST" | "EVENT";
  postClusterId: string;
  status: "NOTPOSTED" | "POSTED" | "SCHEDULED";
  usedQuota: number;
  updatedAt: string;
  createdAt: string;
  threads: any[];
  title?: string;
  firstComment?: string;
  board?: string;
  allBoards?: { name: string; id: string }[];
  description?: string;
  startDate?: string;
  endDate?: string;
  button?: string;
  link?: string;
  buttonLinks?: string[];
  addTime?: boolean;
  moreDetails?: boolean;
  couponCode?: string;
  offerLink?: string;
  tos?: string;
}

export type SocialPlatform =
  | "LINKEDIN"
  | "X"
  | "INSTAGRAM"
  | "FACEBOOK"
  | "PINTEREST"
  | "BUSINESS";

type Message = {
  id: string;
  content: string;
  attachments: any[];
  action: string | null;
  index: number;
  role: "USER" | "ASSISTANT";
  promptType: string;
  genStageId: string;
};

export type ChatStatus = {
  DRAFT: number;
  SCHEDULED: number;
  POSTED: number;
  FAILED: number;
};

type Chat = {
  id: string;
  campaign: {
    color: string;
    id: string;
    name: string;
  } | null;
  chatTitle: string;
  chatDescription: string;
  chatHistorySummary: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  messages: Message[];
  status: ChatStatus;
};

export type AllChatsResponse = {
  message: string;
  content: Chat[];
  _pageIndex: number;
  _pageSize: number;
};

export interface OrganizationMember {
  role: string;
  userId: string;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
}

export enum ServiceLocation {
  LOCAL = "local",
  ONLINE = "online",
}

export enum OfferingType {
  PRODUCTS = "products",
  SERVICES = "services",
}

export interface Organization {
  id: string;
  name: string;
  imageUrl?: string | null;
  slug: string;
  brandDetailSkip: boolean;
  analyzeSkip: boolean;
  purchaseSkip: boolean;
  createWorkspaceSkip: boolean;

  industry?: string | null;
  userRoleInOrg?: string | null;
  howDidHear?: string | null;
  companySize?: string | null;
  bussinesName?: string | null;
  serviceLocation: ServiceLocation;
  offeringType: OfferingType;
  brandSummary?: string | null;
  createdAt: Date;
  updatedAt: Date;

  cancelAtPeriodEnd: boolean;
  userId: string;
  profile: AyrshareProfile[];

  orgId?: string | null;
  maxAllowedMemberships: number;
  adminDeleteEnabled: boolean;
  createdBy?: string | null;

  plan: Plan;
  channelsLinkLimit: number;
  seats: number;

  transactions: Transaction[];
  stripeCustomerId?: string | null;
  startTrial?: Date | null;
  doneTrial: boolean;
  nextBillingDate?: string | null;
  upgradedUntil?: Date | null;
  commitment?: Commitment | null;
  tokensUsed: number;
  remainingTokens: number;
  subscriptionId?: string | null;
  subStarted?: Date | null;
  subEnded?: Date | null;
  subEndReason?: SubEndReason | null;
  subUpdated?: Date | null;
  paymentFailureMsg?: string | null;
  totalPaid?: number;
  members: OrganizationMember[];
}

export type AyrshareProfile = {
  id: string;
  name: string;
  updatedAt: Date;
  createdAt: Date;
  webhookRegistered: string[];
  userId: string;
  organizationId?: string | null;
  linkedaccounts: SocialMedia[];
};

export type SocialMedia = {
  id: string;
  socialname: string;
  displayName: string;
  avatar: string;
  socialId: string;
  hookId: string;
  updatedAt: Date;
  createdAt: Date;
  ayrshareProfileId?: string | null;
};

export type Transaction = {
  id: string;
  amount: number;
  commitment: Commitment;
  withPromo: boolean;
  desc: string;
  status: TransactionStatus;
  organizationId: string;
  invoiceId?: string | null;
  createdAt: Date;
  updatedAt: Date;
  Organization: Organization;
};

export enum Commitment {
  MONTHLY = "MONTHLY",
  YEARLY = "YEARLY",
}

export enum SubEndReason {
  CANCELLED = "CANCELLED",
  PAYMENT_FAILED = "PAYMENT_FAILED",
  DOWNGRADED = "DOWNGRADED",
}

export enum Plan {
  FREE = "FREE",
  FREETRIAL = "FREETRIAL",
  BUSINESS = "BUSINESS",
}

export enum TransactionStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export interface StyleSchema {
  id: string;
  name: string;
  emoji?: string;
  organizationId: string;
  images: ImageStyle[];
  createdAt: string;
  updatedAt: string;
  organization: Organization;
}

export interface ImageStyle {
  id: string;
  name: string;
  url: string;
  isFavorite: boolean;
  styleSchemaId: string;
  createdAt: string;
  styleSchema: StyleSchema;
}

export interface ImageStyleResponse {
  name: string;
  emoji?: string;
  images: ImageStyle[];
  contextUrl?: string;
  inspirationImageUrl?: string;
  headlineText?: string;
  subtextText?: string;
  ctaText?: string;
  useHeadline?: boolean;
  useSubtext?: boolean;
  useCta?: boolean;
}

// Extended StyleSchema interface based on API response
export interface StyleSchemaExtended {
  id: string;
  name: string;
  emoji?: string;
  organizationId: string;
  contextUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  ctaText?: string | null;
  headlineText?: string | null;
  subtextText?: string | null;
  inspirationImageUrl?: string | null;
  prompt?: string;
  seed?: number;
  useCta?: boolean;
  useHeadline?: boolean;
  useSubtext?: boolean;
  images: ImageStyle[];
}