import create from "zustand";
import { devtools } from "zustand/middleware";
import { EnhancedOrganization, GlobalUserType, setAuthToken } from "./utils/api.service";
import { BrandVoice } from "./components/routes/brand-voice/types";
import { PostDataType } from "./components/routes/publish/publish-helpers";
import { Organization, StyleSchemaExtended } from "./utils/api.types";
//-----------USER STORE

export interface Tag {
  id: string;
  name: string;
  updatedAt: string;
  color: string;
  createdAt: string;
  userId: string;
}

export interface Compaign {
  id: string;
  name: string;
  updatedAt: string;
  color: string;
  createdAt: string;
  userId: string;
}

interface UserStoreType {
  globalUser: GlobalUserType | null;
  refreshToken: number;
  globalDetails: {
    amountPerChannel: number;
    amountPerMember: number;
    discountInChannel: number;
    rechargeTokenAmount: number;
  } | null;
  globalStats: any | null;
  historyChat: boolean;
  setGlobalUser: (user: GlobalUserType) => void;
  setRefreshToken: () => void;
  removeGlobalUser: () => void;
  setGlobalDetails: (details: UserStoreType["globalDetails"]) => void;
  setGlobalStats: (stats: any) => void;
  setHistoryChat: (historyChat: boolean) => void;
}

export const resetAllStores = () => {
  useUserStore.setState(useUserStore.getInitialState());
  useTagsStore.setState(useTagsStore.getInitialState());
  useMediaStore.setState(useMediaStore.getInitialState());
  useCompaignStore.setState(useCompaignStore.getInitialState());
  usePublishStore.setState(usePublishStore.getInitialState());
  useModalStore.setState(useModalStore.getInitialState());
  useOnboardStore.setState(useOnboardStore.getInitialState());
  useBrandVoiceStore.setState(useBrandVoiceStore.getInitialState());
  useStylesStore.setState(useStylesStore.getInitialState());
};

export const primaryOrg = () => {
  let state = useUserStore.getState().globalUser;
  let orgs = state?.organizations;

  if (!orgs) {
    return null;
  }

  let _org = orgs.find((org) => org.id === state?.primaryOrganization);

  return _org;
};

export const useUserStore = create(
  devtools<UserStoreType>((set) => ({
    globalUser: null,
    defaultOrgId: null,
    refreshToken: 0,
    globalDetails: null,
    globalStats: null,
    historyChat: false,
    setHistoryChat: (historyChat) => {
      set(() => ({
        historyChat,
      }));
    },
    setGlobalDetails: (details) => {
      set(() => ({
        globalDetails: details,
      }));
    },
    setGlobalStats: (stats) => {
      set(() => ({
        globalStats: stats,
      }));
    },
    setRefreshToken: () => {
      set((state) => ({
        refreshToken: state.refreshToken + 1,
      }));
    },

    setGlobalUser: (user) => {
      set((state) => {
        return {
          globalUser: { ...state.globalUser, ...user }, // merge the new user with the old one
        };
      });
    },

    removeGlobalUser: () => {
      setAuthToken(null);
      set(() => ({
        globalUser: null,
      }));
    },
  }))
);

interface TagsStoreType {
  tags: Tag[] | null;
  page: { index: number; size: number; lastSearch: string; total: number };
  isScrolledToBottom: boolean;
  tagsCount: number;
  setUserTags: (tags: Tag[]) => void;
  updateState: (
    key: keyof TagsStoreType,
    state: TagsStoreType[keyof TagsStoreType]
  ) => void;
  setPageState: (_page: Partial<TagsStoreType["page"]>) => void;
}

export const useTagsStore = create(
  devtools<TagsStoreType>((set) => ({
    page: {
      index: 0,
      size: 20,
      lastSearch: "",
      total: 0,
    },
    tagsCount: 0,
    tags: null,
    isScrolledToBottom: false,
    updateState: (key, newstate) => {
      set((state) =>
        key && key in state
          ? {
              [key]: newstate,
            }
          : state
      );
    },
    setUserTags: (tags: Tag[]) => {
      set((_) => ({
        tags,
      }));
    },
    setPageState: (_page: Partial<TagsStoreType["page"]>) => {
      set((state) => ({
        page: { ...state.page, ..._page },
      }));
    },
  }))
);

export interface MediaGallery {
  id: string;
  name: string;
  updatedAt: string;
  createdAt: string;
  fileType: string;
  fileSize: number;
  previewlink: string;
  userId: string;
  openLinkAdditional?: string;
  isFavorite?: boolean;
}

interface MediaStoreType {
  mediagallery: MediaGallery[] | null;
  page: { index: number; size: number; lastSearch: string; total: number };
  isScrolledToBottom: boolean;
  mediaCount: number;
  updateModal: MediaGallery | null;
  setUpdateModal: (m: MediaGallery | null) => void;
  setUserGallery: (tags: MediaGallery[]) => void;
  updateState: (
    key: keyof MediaStoreType,
    state: MediaStoreType[keyof MediaStoreType]
  ) => void;
  setPageState: (_page: Partial<MediaStoreType["page"]>) => void;
}

export const useMediaStore = create(
  devtools<MediaStoreType>((set) => ({
    page: {
      index: 0,
      size: 20,
      lastSearch: "",
      total: 0,
    },
    updateModal: null,
    mediaCount: 0,
    mediagallery: null,
    isScrolledToBottom: false,
    setUpdateModal: (m) => {
      set((_) => ({
        updateModal: m,
      }));
    },
    updateState: (key, newstate) => {
      set((state) =>
        key && key in state
          ? {
              [key]: newstate,
            }
          : state
      );
    },
    setUserGallery: (mediagallery: MediaGallery[]) => {
      set((_) => ({
        mediagallery,
      }));
    },
    setPageState: (_page: Partial<MediaStoreType["page"]>) => {
      set((state) => ({
        page: { ...state.page, ..._page },
      }));
    },
  }))
);

interface CompaignStoreType {
  compaigns: Compaign[] | null;
  page: { index: number; size: number; lastSearch: string; total: number };
  isScrolledToBottom: boolean;
  compaignCount: number;
  selectedCampaignId: {
    id: string;
    name: string;
    color: string;
  } | null;
  setUserCompaigns: (tags: Compaign[] | null) => void;
  updateState: (
    key: keyof CompaignStoreType,
    state: CompaignStoreType[keyof CompaignStoreType]
  ) => void;
  setPageState: (_page: Partial<CompaignStoreType["page"]>) => void;
}

export const useCompaignStore = create(
  devtools<CompaignStoreType>((set) => ({
    page: {
      index: 0,
      size: 20,
      lastSearch: "",
      total: 0,
    },
    selectedCampaignId: null,
    compaignCount: 0,
    compaigns: null,
    isScrolledToBottom: false,
    updateState: (key, newstate) => {
      set((state) =>
        key && key in state
          ? {
              [key]: newstate,
            }
          : state
      );
    },
    setUserCompaigns: (compaigns: Compaign[] | null) => {
      set((_) => ({
        compaigns,
      }));
    },
    setPageState: (_page: Partial<CompaignStoreType["page"]>) => {
      set((state) => ({
        page: { ...state.page, ..._page },
      }));
    },
  }))
);

//------ PUBLISH STORE
type PublishStoreType = {
  globalPosts: PostDataType[];
  toBeDelted: string[];
  setTobeDelted: (ids: string[]) => void;
  setGlobalPosts: (update: (prev: PostDataType[]) => PostDataType[]) => void;
  postsLoading: boolean;
  saveLoading: boolean;
  generatedPostsIds: Record<string, Record<string, string>>; // {CLUSTERID: {PLATFORM: POSTID}}
  setPostsLoading: (loading: boolean) => void;
  overrideTextPrompt: {
    trigger: boolean;
    text: string | null;
  };
  setGeneratedPostsIds: (ids: Record<string, Record<string, string>>) => void;
  setOverrideTextPrompt: (prompt: string | null) => void;
  setSaveLoading: (loading: boolean) => void;
};

export const usePublishStore = create(
  devtools<PublishStoreType>((set) => ({
    globalPosts: [],
    toBeDelted: [],
    generatedPostsIds: {},
    saveLoading: false,
    setSaveLoading: (loading: boolean) => {
      set((state) => ({
        ...state,
        saveLoading: loading,
      }));
    },
    setTobeDelted: (ids: string[]) => {
      set((state) => ({
        ...state,
        toBeDelted: ids,
      }));
    },

    setGeneratedPostsIds: (ids: Record<string, Record<string, string>>) => {
      set((state) => ({
        ...state,
        generatedPostsIds: Object.assign(state.generatedPostsIds, ids),
      }));
    },
    postsLoading: false,
    overrideTextPrompt: {
      trigger: false,
      text: null,
    },
    setOverrideTextPrompt: (prompt: string | null) => {
      set((state) => ({
        ...state,
        overrideTextPrompt: {
          trigger: !state.overrideTextPrompt.trigger,
          text: prompt,
        },
      }));
    },
    setPostsLoading: (loading: boolean) => {
      set((state) => ({
        ...state,
        postsLoading: loading,
      }));
    },
    setGlobalPosts: (update) => {
      set((state) => ({
        globalPosts:
          typeof update === "function" ? update(state.globalPosts) : update,
      }));
    },
  }))
);

//------ MODAL STORE
interface ModalStoreTypes {
  showManagePlanModal: boolean;
  showBusinessUpgradeModal: boolean;
  showSelectPlanModal: boolean;
  showNoCreditsLeft: boolean;
  showLogoutModal: boolean;
  showCreateOrgModal: boolean;
  showOrgListModal: boolean;
  showOrgProfileModal: boolean;
  showOrgSwitchModal: boolean;
  showCreateCompaignModal: boolean;
  showEarlyAccessModal: boolean;
  showCreateTagModal: boolean;
  showExtraSlotsModal: boolean;
  showUpdateCompaignModal: string | null;
  showCreateBrandVoiceModal: boolean;
  showVerificationBrand: boolean;
  showShortcutsModal: boolean;
  showUploadMediaModal: File | null;
  showUpdateTagModal: string | null;
  showDeleteOrgModal: boolean;
  showTokensReset: boolean;
  showCreditPacksModal: boolean;
  chatOpened: boolean;
  setShowExternalUpload: (value: ((link: string) => void) | false) => void;
  showExternalUpload: ((link: string) => void) | false;
  showRemoveExtraSlotsModal: boolean;
  showUpgradeModal: boolean;
  showExtraSeatsModal: boolean;
  showMoveToDraftsModal: boolean;
  showDeleteChatModal: "ALL_CHATS" | string[] | false;
  showInviteConfirmation: boolean;
  showSocialSettingsModal: boolean;
  setDeleteChatModal: (chatIds: string[] | "ALL_CHATS" | false) => void;
  setShowModal: (
    modalName: keyof ModalStoreTypes | string,
    value: boolean | string | null | File
  ) => void;
  showPostsPreviewModal: boolean;
  showSubscriptionModal: boolean;
}

export const useModalStore = create(
  devtools<ModalStoreTypes>((set) => ({
    showUpgradePlanModal: false,
    showManagePlanModal: false,
    showBusinessUpgradeModal: false,
    showSelectPlanModal: false,
    showNoCreditsLeft: false,
    showLogoutModal: false,
    showCreateOrgModal: false,
    showUploadMediaModal: null,
    showOrgListModal: false,
    showOrgProfileModal: false,
    showOrgSwitchModal: false,
    showExtraSlotsModal: false,
    showCreateTagModal: false,
    showCreateCompaignModal: false,
    showEarlyAccessModal: false,
    showUpdateTagModal: null,
    showUpdateCompaignModal: null,
    showInviteConfirmation: false,
    showExtraSeatsModal: false,
    showMoveToDraftsModal: false,
    showDeleteOrgModal: false,
    showExternalUpload: false,
    showTokensReset: false,
    showCreditPacksModal: false,
    showCreateBrandVoiceModal: false,
    chatOpened: true,
    showVerificationBrand: false,
    showShortcutsModal: false,
    showRemoveExtraSlotsModal: false,
    showUpgradeModal: false,
    showDeleteChatModal: false,
    showPostsPreviewModal: false,
    showSocialSettingsModal: false,
    showSubscriptionModal: false,
    setShowExternalUpload: (value) => {
      set(() => ({
        showExternalUpload: value,
      }));
    },
    setDeleteChatModal: (chatIds: string[] | "ALL_CHATS" | false) =>
      set(() => ({
        showDeleteChatModal: chatIds,
      })),
    setShowModal: (modalName, value) =>
      set(() => ({
        [modalName]: value,
      })),
  }))
);
type Channel =
  | "FACEBOOK"
  | "INSTAGRAM"
  | "PINTEREST"
  | "LINKEDIN"
  | "GOOGLE"
  | "X";
type Location = "local" | "online";
type Offer = "products" | "services";
type PlanName =
  | "kleoFree"
  | "kleoMonthly"
  | "kleoYearly"
  | "businessMonthly"
  | "businessYearly"
  | "extraSeat"
  | "extraSocial";

export interface BrandDetails {
  bussinesName: string;
  serviceLocation: Location | "";
  offeringType: Offer | "";
  brandSummary: string;
  brandVoice: string;
  brandDetailSkip: boolean;
}
export interface OnboardStore {
  workspaceFile: File | string | null;
  socialAccounts: {
    avatar: string;
    name: string;
    social: string;
  }[];
  inviteMembers: { email: string; role: string | null }[];
  workspaceDetails: {
    id?: string;
    name: string;
    slug: string;
    industry: string;
    fetched?: boolean;
  };
  subscriptionDetails: {
    payment: "monthly" | "annually";
    plan: PlanName;
    channels: Channel[];
  };
  brandDetails: {
    bussinesName: string;
    serviceLocation: Location | "";
    offeringType: Offer | "";
    brandSummary: string;
    brandVoice: string;
    brandDetailSkip: boolean;
  };
  companyDetails: {
    size: string;
    howdidhear: string;
    role: string;
  };
  swiperControll: number;
  setSwiperControll: (modal: number) => void;
  setCompanyDetails: (details: OnboardStore["companyDetails"]) => void;
  setWorkspaceDetails: (details: OnboardStore["workspaceDetails"]) => void;
  setWorkspaceFile: (file: File | null | string) => void;
  setSocialAccount: (accounts: OnboardStore["socialAccounts"]) => void;
  setInviteMembers: (accounts: OnboardStore["inviteMembers"]) => void;
  setSubscriptionDetails: (
    details: OnboardStore["subscriptionDetails"]
  ) => void;
  setBrandDetails: (details: OnboardStore["brandDetails"]) => void;
}

export const useOnboardStore = create(
  devtools<OnboardStore>((set) => ({
    workspaceFile: null,
    socialAccounts: [],
    swiperControll: 0x0,
    workspaceDetails: {
      name: "",
      slug: "",
      industry: "",
    },
    companyDetails: {
      size: "",
      howdidhear: "",
      role: "",
    },
    subscriptionDetails: {
      channels: ["FACEBOOK"],
      payment: "annually",
      plan: "kleoYearly",
    },
    brandDetails: {
      bussinesName: "",
      serviceLocation: "",
      offeringType: "",
      brandSummary: "",
      brandVoice: "",
      brandDetailSkip: false,
    },
    inviteMembers: [
      {
        email: "",
        role: "member",
      },
    ],
    setSubscriptionDetails: (details) => {
      set(() => ({
        subscriptionDetails: details,
      }));
    },
    setBrandDetails: (details) => {
      set(() => ({
        brandDetails: details,
      }));
    },
    setSwiperControll: (cd) => {
      set(() => ({
        swiperControll: cd,
      }));
    },
    setCompanyDetails: (cd) => {
      set(() => ({
        companyDetails: cd,
      }));
    },
    setWorkspaceFile: (file) => {
      set(() => ({
        workspaceFile: file,
      }));
    },
    setInviteMembers: (members) => {
      set(() => ({
        inviteMembers: members,
      }));
    },
    setWorkspaceDetails: (details) => {
      set(() => ({
        workspaceDetails: details,
      }));
    },
    setSocialAccount: (accounts) => {
      set(() => ({
        socialAccounts: accounts,
      }));
    },
  }))
);

//------ BRAND VOICE STORE
interface BrandVoiceStoreType {
  brandVoices: BrandVoice[] | null;
  selectedBrandVoice: BrandVoice | null;
  setBrandVoices: (brandVoices: BrandVoice[]) => void;
  setSelectedBrandVoice: (brandVoice: BrandVoice | null) => void;
}

export const useBrandVoiceStore = create(
  devtools<BrandVoiceStoreType>((set) => ({
    brandVoices: null,
    selectedBrandVoice: null,
    setBrandVoices: (brandVoices: BrandVoice[]) => {
      set({
        brandVoices,
      });
    },
    setSelectedBrandVoice: (brandVoice: BrandVoice | null) => {
      set({
        selectedBrandVoice: brandVoice,
      });
    },
  }))
);

//------ CHAT STORE
interface ChatStoreType {
  isChatOpen: boolean;
  triggerResetChat: boolean;
  handleTriggerChat: () => void;
  historyMode: boolean;
  chatWidth: number;
  setChatOpen: (isOpen: boolean) => void;
  toggleChat: () => void;
  setHistoryMode: (isHistory: boolean) => void;
  setChatWidth: (width: number) => void;
  initializeFromLocalStorage: () => void;
}

// Safe localStorage access helper
const getFromStorage = (key: string, defaultValue: any) => {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(key);
    if (stored !== null) {
      return JSON.parse(stored);
    }
  }
  return defaultValue;
};

const saveToStorage = (key: string, value: any) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

export const useChatStore = create(
  devtools<ChatStoreType>((set) => ({
    // Initialize with default values
    isChatOpen: false,
    historyMode: false,
    chatWidth: 0,
    triggerResetChat: false,
    handleTriggerChat: () => {
      set((state) => ({
        triggerResetChat: !state.triggerResetChat,
      }));
    },
    // Method to initialize state from localStorage (call this in useEffect in components)
    initializeFromLocalStorage: () => {
      // const isChatOpen = getFromStorage("chatOpened", false);
      const isChatOpen = true;
      set(() => ({
        isChatOpen,
        chatWidth: isChatOpen ? 424 : 0,
      }));
    },

    setChatOpen: (isOpen) => {
      saveToStorage("chatOpened", isOpen);
      set(() => ({
        isChatOpen: isOpen,
        chatWidth: isOpen ? 424 : 0,
      }));
    },

    toggleChat: () => {
      set((state) => {
        const newIsOpen = !state.isChatOpen;
        saveToStorage("chatOpened", newIsOpen);
        return {
          isChatOpen: newIsOpen,
          chatWidth: newIsOpen ? 424 : 0,
        };
      });
    },

    setHistoryMode: (isHistory) => {
      set(() => ({
        historyMode: isHistory,
      }));
    },

    setChatWidth: (width) => {
      const isOpen = width > 0;
      saveToStorage("chatOpened", isOpen);
      set(() => ({
        chatWidth: width,
        isChatOpen: isOpen,
      }));
    },
  }))
);

export const useOrganizationSelectedStore = create(
  devtools<{
    organizationSelected: EnhancedOrganization | null;
    setOrganizationSelected: (org: EnhancedOrganization) => void;
  }>((set) => ({
    organizationSelected: null,
    setOrganizationSelected: (org) => {
      set(() => ({
        organizationSelected: org,
      }));
    },
  }))
);

//------ STYLES STORE
type QualityType = "High" | "Ultra";
type DesignStyleType = "AUTO" | "REALISTIC" | "GENERAL" | "DESIGN" | "FICTION";

interface StylesStoreType {
  styles: StyleSchemaExtended[] | null;
  page: { index: number; size: number; lastSearch: string; total: number };
  isScrolledToBottom: boolean;
  stylesCount: number;
  isLoading: boolean;
  error: string | null;
  selectedStyle: StyleSchemaExtended | null;
  selectedQuality: QualityType;
  selectedDesignStyle: DesignStyleType;
  setStyles: (styles: StyleSchemaExtended[]) => void;
  addStyle: (style: StyleSchemaExtended) => void;
  updateStyle: (id: string, updates: Partial<StyleSchemaExtended>) => void;
  removeStyle: (id: string) => void;
  setSelectedStyle: (style: StyleSchemaExtended | null) => void;
  setSelectedQuality: (quality: QualityType) => void;
  setSelectedDesignStyle: (designStyle: DesignStyleType) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateState: (
    key: keyof StylesStoreType,
    state: StylesStoreType[keyof StylesStoreType]
  ) => void;
  setPageState: (_page: Partial<StylesStoreType["page"]>) => void;
  clearStyles: () => void;
}

export const useStylesStore = create(
  devtools<StylesStoreType>((set) => ({
    styles: null,
    page: {
      index: 0,
      size: 20,
      lastSearch: "",
      total: 0,
    },
    isScrolledToBottom: false,
    stylesCount: 0,
    isLoading: false,
    error: null,
    selectedStyle: null,
    selectedQuality: "Ultra",
    selectedDesignStyle: "AUTO",
    
    setStyles: (styles: StyleSchemaExtended[]) => {
      set(() => ({
        styles,
        stylesCount: styles.length,
        error: null,
      }));
    },
    
    addStyle: (style: StyleSchemaExtended) => {
      set((state) => ({
        styles: state.styles ? [style, ...state.styles] : [style],
        stylesCount: state.stylesCount + 1,
      }));
    },
    
    updateStyle: (id: string, updates: Partial<StyleSchemaExtended>) => {
      set((state) => ({
        styles: state.styles
          ? state.styles.map((style) =>
              style.id === id ? { ...style, ...updates } : style
            )
          : null,
        selectedStyle:
          state.selectedStyle?.id === id
            ? { ...state.selectedStyle, ...updates }
            : state.selectedStyle,
      }));
    },
    
    removeStyle: (id: string) => {
      set((state) => ({
        styles: state.styles
          ? state.styles.filter((style) => style.id !== id)
          : null,
        stylesCount: Math.max(0, state.stylesCount - 1),
        selectedStyle:
          state.selectedStyle?.id === id ? null : state.selectedStyle,
      }));
    },
    
    setSelectedStyle: (style: StyleSchemaExtended | null) => {
      set(() => ({
        selectedStyle: style,
      }));
    },
    
    setSelectedQuality: (quality: QualityType) => {
      set(() => ({
        selectedQuality: quality,
      }));
    },
    
    setSelectedDesignStyle: (designStyle: DesignStyleType) => {
      set(() => ({
        selectedDesignStyle: designStyle,
      }));
    },
    
    setLoading: (loading: boolean) => {
      set(() => ({
        isLoading: loading,
      }));
    },
    
    setError: (error: string | null) => {
      set(() => ({
        error,
      }));
    },
    
    updateState: (key, newstate) => {
      set((state) =>
        key && key in state
          ? {
              [key]: newstate,
            }
          : state
      );
    },
    
    setPageState: (_page: Partial<StylesStoreType["page"]>) => {
      set((state) => ({
        page: { ...state.page, ..._page },
      }));
    },
    
    clearStyles: () => {
      set(() => ({
        styles: null,
        stylesCount: 0,
        selectedStyle: null,
        selectedQuality: "Ultra",
        selectedDesignStyle: "AUTO",
        error: null,
        page: {
          index: 0,
          size: 20,
          lastSearch: "",
          total: 0,
        },
      }));
    },
  }))
);
