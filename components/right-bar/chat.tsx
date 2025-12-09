import styles from "./right-bar.module.sass";
import Mascot from "../../public/imgs/kleo-face.png";
import cx from "classnames";
import InfoCircleIcon from "@/icons/info-circle.svg";
import Button from "../button/button";
import PlusIcon from "@/icons/plus.svg";
import ReloadIcon from "@/icons/refresh.svg";
import FromImage from "@/icons/from-image.svg";
import FromPrompt from "@/icons/from-prompt.svg";
import FromUrl from "@/icons/from-url.svg";
import { use, useEffect, useRef, useState } from "react";
import PromptArea from "./chatTextArea";
import Tilt from "react-parallax-tilt";
import { Skeleton } from "@/components/ui/skeleton";
import { Tone, SimpleBrandVoiceType } from "./tone-dropdown";
import DarkSocialTabs from "./dark-socials";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import ImagePrompt from "./image-prompt";
import LinksPrompt, { LinkType } from "./links-prompt";
import RefreshIcon from "@/icons/refresh.svg";
import { toast } from "sonner";
import HistoryChat from "./history-chat";
import {
  AiGeneratedPosts,
  API,
  chatWithAI,
  createClusterContainer,
  createDraftClusters,
  getPinterestBoards,
  getUrlFavicon,
  ImageChatWithAI,
  loadChatMessages,
  resetChat,
  SupportedSocialPlatforms,
  uploadChatFile,
  UrlChatWithAI,
  validateToken,
} from "@/utils/api.service";
import {
  generateRandomString,
  getFirstConnectedSocial,
  PostDataType,
  TheSocialsType,
} from "../routes/publish/publish-helpers";
import Messages from "./messages";
import ChatControls, { EmojiUsageType, PostLengthType } from "./chat-controls";
import {
  useModalStore,
  usePublishStore,
  useUserStore,
  useChatStore,
  useBrandVoiceStore,
  useCompaignStore,
} from "../../store";
import { DEFAULT_SOCIALS } from "@/lib/utils";
import { useRouter } from "next/router";
import { startLoading } from "@/utils/loadings";
import { Loader2 } from "lucide-react";
import { orgById } from "../routes/settings/Organization";
import { toastError, toastInfo, toastSuccess } from "@/utils/toasters";
import Image from "next/image";

export type ChatTabs = "From Prompt" | "From Image" | "From URL";
export type PromptTypes = "FROM_PROMPT" | "FROM_IMAGE" | "FROM_URL";
const tabs = [
  { text: "From Prompt", Icon: FromPrompt, type: "FROM_PROMPT" },
  { text: "From Image", Icon: FromImage },
  { text: "From URL", Icon: FromUrl },
];
const ExamplePrompt = ({
  examplePrompt,
  setRegenerate,
  setCurrentTab,
  examplePromptLoading,
}: {
  examplePrompt: string;
  setRegenerate: any;
  setCurrentTab: (tab: ChatTabs) => void;
  examplePromptLoading: boolean;
}) => {
  const { setOverrideTextPrompt } = usePublishStore();

  return (
    <div className={styles.examplePrompt}>
      <div className={styles.firtRow}>
        <h3>Example Prompt</h3>
        <div className={styles.rightPart}>
          <Button
            variant="default"
            className={styles.reGenBtn}
            icon={ReloadIcon}
            btnCustomSize={[24, 24]}
            iconCustomSize={[16, 16]}
            onClick={() => setRegenerate((prev: boolean) => !prev)}
          ></Button>
          <Button
            btnCustomSize={[24, 47]}
            className={styles.useBtn}
            variant="purple"
            onClick={() => {
              setCurrentTab("From Prompt");
              setOverrideTextPrompt(examplePrompt);
            }}
          >
            Use
          </Button>
        </div>
      </div>
      <p className={styles.examplePromptContent}>
        {examplePromptLoading ? (
          <div className={styles.skeletonContainer}>
            <Skeleton className={styles.skeleton} />
            <Skeleton
              style={{ width: "90%" }}
              className={cx(styles.skeleton)}
            />
            <Skeleton className={styles.skeleton} style={{ width: "95%" }} />
          </div>
        ) : (
          examplePrompt
        )}
      </p>
    </div>
  );
};

type ImageLinks = { link: string };
export type MessageType = {
  id: string;
  isSystem: boolean;
  isLoading: boolean;
  content: string | null;
  imageLinks: ImageLinks[] | null;
  links: LinkType[] | null;
  attachedFiles: string[] | null;
  isError: boolean;
  errorContent?: string;
  retryCallback?: (...args: any[]) => void;
};
export type ImageType = {
  status: "uploading" | "success" | "error";
  blobUrl: string;
  hostedUrl: string | null;
  id: string;
};
const ChatBar = ({ isOpened }: { isOpened: boolean }) => {
  const [attachedFiles, setAttachedFile] = useState<
    | {
        name: string;
        type: string;
        size: number;
        id: string;
        status: "uploading" | "success" | "error";
      }[]
  >([]);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [selectedLength, setSelectedLength] =
    useState<PostLengthType>("standard");
  const [emojiUsage, setEmojiUsage] = useState<EmojiUsageType>("none");
  const [images, setImages] = useState<ImageType[]>([]);
  const [links, setLinks] = useState<LinkType[]>([]);
  const [currentTab, setCurrentTab] = useState<ChatTabs>("From Prompt");
  const [isUnique, setIsUnique] = useState(false);
  const [genStageId, setGenStageId] = useState<string | null>(null);
  const handleSelect = (newVal: boolean) => {
    setIsUnique(newVal);
  };
  const {
    updateState,
    selectedCampaignId: selectedCampaignStore,
  } = useCompaignStore();
  const { historyMode, setHistoryMode, triggerResetChat } = useChatStore();
  const router = useRouter();
  const { selectedBrandVoice, setSelectedBrandVoice } = useBrandVoiceStore();
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [tones, setTones] = useState<Tone[]>([
    { emoji: "💬", title: "Conversational", checked: true },
    { emoji: "😊", title: "Friendly", checked: false },
    { emoji: "😂", title: "Funny", checked: false },
    { emoji: "🎯", title: "Persuasive", checked: false },
    { emoji: "✨", title: "Compelling", checked: false },
    { emoji: "🔥", title: "Assertive", checked: false },
    { emoji: "💼", title: "Professional", checked: false },
    { emoji: "📚", title: "Informative", checked: false },
    { emoji: "🙏", title: "Courteous", checked: false },
    { emoji: "🤝", title: "Empathetic", checked: false },
    { emoji: "🖤", title: "Emotive", checked: false },
    { emoji: "💀", title: "Engaging", checked: false },
    { emoji: "✨", title: "Clear", checked: false },
    { emoji: "⚡", title: "Concise", checked: false },
  ]);
  const [platforms, setPlatforms] = useState<{
    [key: string]: string;
  }>({});
  const allConnectedSocials = useUserStore(
    ({ globalUser }) => globalUser?.allConnectedSocials
  );
  const {
    setGlobalPosts,
    setTobeDelted,
    setPostsLoading,
    postsLoading,
    globalPosts,
  } = usePublishStore();
  const updatePlatforms = (newVal: { [key: string]: string }) => {
    setPlatforms(newVal);
  };
  const primaryOrg = useUserStore(
    (prev) => prev.globalUser?.primaryOrganization
  );
 
  const globalUser = useUserStore((prev) => prev.globalUser);
  const noSubscription = globalUser?.subscription === null;
  const setShowModal = useModalStore((state) => state.setShowModal);
  const [examplePromptContent, setExamplePromptContent] = useState("");
  const [examplePromptLoading, setExamplePromptLoading] = useState(false);
  const [reGenerate, setReGenerate] = useState(false);
  // Modified frontend fetch with explicit stream handling
  const loadPrompt = async () => {
    setExamplePromptContent("");
    setExamplePromptLoading(true);
    await validateToken();

    if (!primaryOrg) return;

    try {
      const response = await fetch(
        new URL(`ai/suggest-prompt`, process.env.NEXT_PUBLIC_BASE).toString() +
          `?primaryOrgId=${primaryOrg}`,
        {
          headers: {
            "ngrok-skip-browser-warning": "true",
            Authorization: String(API.defaults.headers.common["Authorization"]),
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }

      // Check if we got a proper streaming response
      if (!response.body) {
        throw new Error("Response body is null - streaming not supported");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      setExamplePromptLoading(false);

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        setExamplePromptContent((prev) => prev + chunk);
      }
    } catch (error) {
      console.error("Error loading prompt:", error);
      setExamplePromptLoading(false);
    }
  };

  useEffect(() => {
    loadPrompt();
  }, [reGenerate, primaryOrg]);

  const { genId, isNew, clearChat, only1Cluster } = router.query;
  const handleLoadMessages = async (genId: string) => {
    setLoadingMessages(true);
    const { content } = await loadChatMessages(genId as string);
    setMessages(content);
    setLoadingMessages(false);
  };
  useEffect(() => {
    if (genId) {
      if (isNew === "true") {
        setHistoryMode(false);
      }
      setGenStageId(genId as string);
      if (isNew === "true" && clearChat === "true") {
        setMessages([]);
        toast.success("Chat cleared");
        setLoadingMessages(false);
        return;
      }
      handleLoadMessages(genId as string);
    }
  }, [genId]);
  // console.log({ genStageId });
  // Track first render for primaryOrg effect
  const isPrimaryOrgFirstRender = useRef(true);

  useEffect(() => {
    if (isPrimaryOrgFirstRender.current) {
      isPrimaryOrgFirstRender.current = false;
      return;
    }

    if (primaryOrg) {
      // Reset genId when primary organization is changed, because it was using the old one
      // and causing issues, because the old exists in different org;
      // setGenStageId(null);
      console.log("primaryOrg changed");
    }
  }, [primaryOrg]);

  //--- Attached File
  const handleRemoveAttachedFile = (index: number) => {
    setAttachedFile((prev) => prev?.filter((_, i) => i !== index) || []);
    const fileInput = document.querySelector(
      ".attachedFileInput"
    ) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = ""; // This clears the file input
    }
  };

  // Track first render to prevent effect from running on mount
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    console.log("ran reset");
    setMessages([]);
    setGenStageId(null);
  }, [triggerResetChat]);

  const handleRemoveAttachedFileById = (id: string) => {
    setAttachedFile(
      (prev) => prev?.filter(({ id: fileId }) => fileId !== id) || []
    );
    const fileInput = document.querySelector(
      ".attachedFileInput"
    ) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = ""; // This clears the file input
    }
  };
  const [resettingChat, setResettingChat] = useState(false);
  const [newChatLoading, setNewChatLoading] = useState(false);

  const handleNewChat = async () => {
    if (!allConnectedSocials?.length) {
      setShowModal("showSocialSettingsModal", true);
      return;
    }
    setNewChatLoading(true);
    startLoading();
    const { clusterContainerId } = await createClusterContainer();
    const { ids } = await createDraftClusters(clusterContainerId, 1);
    router.push(`/publish/${clusterContainerId}?isNew=true&clearChat=true`);
    setGlobalPosts(() => {
      if (!allConnectedSocials) return [];
      const defaultSocials: any = {};
      allConnectedSocials.forEach(({ socialName }) => {
        defaultSocials[socialName] = {
          ...DEFAULT_SOCIALS.SOCIAL_LEVEL_DEFAULTS,
          ...DEFAULT_SOCIALS[socialName],
          enabled: true,
        };
      });
      return [
        {
          ...DEFAULT_SOCIALS.POST_LEVEL_DEFAULTS,
          date: new Date(),
          id: ids[0],
          currentTab: getFirstConnectedSocial(
            allConnectedSocials.map((s) => s.socialName)
          ),
          theSocials: defaultSocials,
          campaignId: undefined,
        },
      ];
    });
    setMessages([]);
    // setPlatforms({});
    updateState("selectedCampaignId", null);
    setImages([]);
    setLinks([]);
    setNewChatLoading(false);
  };

  const handleDeleteCurrentChat = async (
    chatIdsConfirmation: string[] | "ALL_CHATS"
  ) => {
    console.log("trying to delete current chat");
    console.log({
      genId,
      chatIdsConfirmation,
      condition:
        chatIdsConfirmation.includes(genId as string) ||
        chatIdsConfirmation === "ALL_CHATS",
    });

    if (
      chatIdsConfirmation.includes(genId as string) ||
      chatIdsConfirmation === "ALL_CHATS"
    ) {
      setMessages([]);
      setGenStageId(null);
      router.push("/calendar");
    }
  };

  const handleUploadFile = async (file: File, fileId: string) => {
    try {
      if (!file) return;
      const formData = new FormData();
      formData.append("file", file);
      await uploadChatFile(formData, fileId);
      setAttachedFile((prev) => [
        ...(prev?.map((item) =>
          item.id === fileId
            ? { ...item, status: "success" as "success" }
            : item
        ) || []),
      ]);
    } catch (err: any) {
      handleRemoveAttachedFileById(fileId);
      toastError(
        "Failed to upload file!",
        err?.response?.data?.error ?? err.message
      );
    }
  };

  const handleUploadImage = async (
    file: File,
    fileId: string,
    blobUrl: string
  ) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      await uploadChatFile(formData, fileId);
      setImages((prev) => [
        ...(prev?.map((item) =>
          item.id === fileId
            ? { ...item, status: "success" as "success" }
            : item
        ) || []),
      ]);
    } catch (err: any) {
      handleRemoveImage(blobUrl);
      toastError(
        "Failed to upload file!",
        err?.response?.data?.error ?? err.message
      );
    }
  };

  const handleAddAttachedFile = (file: File) => {
    if (!file) return;
    const id = generateRandomString(10);
    setAttachedFile((prev) => [
      ...(prev || []),
      {
        name: file.name,
        type: file.type.split("/")[1],
        size: file.size,
        id: id,
        status: "uploading",
      },
    ]);

    handleUploadFile(file, id);
  };

  const loadPinterestBoards = async () => {
    if (allConnectedSocials?.find((s) => s.socialName === "PINTEREST")) {
      const boards = await getPinterestBoards();
      setGlobalPosts((prev) => {
        return prev.map((post) => ({
          ...post,
          theSocials: {
            ...post.theSocials,
            PINTEREST: {
              ...post.theSocials.PINTEREST,
              allBoards: boards ?? [],
            },
          },
        }));
      });
    }
  };

  const populateUIFromScratch = async (
    posts: AiGeneratedPosts,
    genStageId: string,
    addOnTopOfExisting: boolean | undefined
  ) => {
    if (router.pathname !== "/publish/[genId]") startLoading();

    const postsBuildUp: PostDataType[] = [];
    if (!posts || !posts.length) return;
    const { ids } = await createDraftClusters(genStageId, posts.length);
    posts.forEach(async (postObject, i) => {
      const theSocialsCopy: any = {};
      allConnectedSocials
        ?.map(({ socialName }) => socialName)
        .forEach((socialName) => {
          theSocialsCopy[socialName] = {
            ...DEFAULT_SOCIALS.SOCIAL_LEVEL_DEFAULTS,
            text: postObject.socialPosts?.[socialName]?.content ?? "",
            photos: postObject.socialPosts?.[socialName]?.postImage ?? [],
            postType: postObject.socialPosts?.[socialName]?.type ?? "Post",
            enabled: !!postObject.socialPosts?.[socialName]?.content,
          };
        });

      const { X, INSTAGRAM, LINKEDIN, FACEBOOK, BUSINESS, PINTEREST } =
        postObject.socialPosts;
      if (X) {
        if (X.threads) {
          theSocialsCopy.X.threads = X.threads ?? undefined;
          theSocialsCopy.X.threads = X.threads.map((thread: any) => {
            const threadContent = thread.content ?? "";
            return {
              photos: [],
              text: threadContent,
              active: true,
              id: generateRandomString(10),
            };
          });
        }
      }
      if (INSTAGRAM) {
        theSocialsCopy.INSTAGRAM.firstComment = INSTAGRAM.firstComment ?? "";
      }
      if (LINKEDIN) {
        theSocialsCopy.LINKEDIN.firstComment = LINKEDIN.firstComment ?? "";
      }
      if (FACEBOOK) {
        theSocialsCopy.FACEBOOK.firstComment = FACEBOOK.firstComment ?? "";
      }
      if (PINTEREST) {
        theSocialsCopy.PINTEREST.title = PINTEREST.title ?? "";
        // theSocialsCopy.PINTEREST.board = boards?.[0] ?? { name: "", id: "" };
        // theSocialsCopy.PINTEREST.allBoards = boards ?? [];
      }
      if (BUSINESS) {
        theSocialsCopy.BUSINESS.startDate = new Date();
        theSocialsCopy.BUSINESS.endDate = new Date(
          new Date().setDate(new Date().getDate() + 5)
        );
        theSocialsCopy.BUSINESS.button = "None";
        theSocialsCopy.BUSINESS.title = BUSINESS.title ?? "";
        theSocialsCopy.BUSINESS.description = BUSINESS.description ?? "";
        theSocialsCopy.BUSINESS.type = "EVENT";
      }

      postsBuildUp.push({
        ...DEFAULT_SOCIALS.POST_LEVEL_DEFAULTS,
        edited: true,
        currentTab: getFirstConnectedSocial(
          Object.keys(postObject.socialPosts) as SupportedSocialPlatforms[]
        ),
        id: ids[i],
        isCollapsed: false,
        date: new Date(postObject.aiDate),
        theSocials: theSocialsCopy,
      });
    });
    loadPinterestBoards();

    setGlobalPosts((prev) => {
      if (addOnTopOfExisting) return [...prev, ...postsBuildUp];
      setTobeDelted(prev.map(({ id }) => id));
      return postsBuildUp;
    });
    if (router.pathname !== "/publish/[genId]") {
      router.push(`/publish/${genStageId}?isNew=true`);
    }
    setPostsLoading(false);
  };

  const modifyExistingUI = (modifiedPosts: TheSocialsType[]) => {
    setGlobalPosts((prev) => {
      const newPosts = [...prev].map((post, index) => {
        return { ...post, edited: true, theSocials: modifiedPosts[index] };
      });
      return newPosts;
    });
    setPostsLoading(false);
  };

  const handleSubmitImage = async () => {
    try {
      if (
        !images.length ||
        messages.some(({ isLoading }) => isLoading) ||
        !images.every((image) => image.status !== "uploading")
      )
        return;

      if (noSubscription) {
        setShowModal("showUpgradeModal", true);
        return;
      }
      if (!allConnectedSocials?.length) {
        setShowModal("showSocialSettingsModal", true);
        return;
      }
      const dd = images.map(({ hostedUrl, blobUrl }) => hostedUrl ?? blobUrl);
      console.log({ dd });
      setMessages((prev) => [
        ...prev,
        {
          id: generateRandomString(10),
          isSystem: false,
          isLoading: false,
          content: null,
          imageLinks: null,
          links: null,
          attachedFiles: dd,
          isError: false,
        },
        {
          id: generateRandomString(10),
          isSystem: true,
          isLoading: true,
          content: null,
          imageLinks: null,
          links: null,
          attachedFiles: null,
          isError: false,
        },
      ]);
      setPostsLoading(true);
      const imageIds = images
        .filter(({ status }) => status === "success")
        .map(({ id }) => id);
      setImages([]);

      const {
        responseType,
        showModal,
        posts,
        genStageId: returnedStageId,
        addOnTopOfExisting,
        aiResponse,
      } = await ImageChatWithAI(
        primaryOrg,
        genStageId,
        selectedBrandVoice as any,
        tones.filter(({ checked }) => checked).map(({ title }) => title),
        platforms,
        new Date().toString(),
        emojiUsage,
        selectedLength,
        imageIds
      );
      if (showModal) {
        if (showModal === "BUY_TOKENS" || showModal === "UPGRADE_PLAN")
          setShowModal(
            showModal === "BUY_TOKENS" ? "showTokensReset" : "showUpgradeModal",
            true
          );
        setMessages([]);
        setPostsLoading(false);
        return;
      }
      if (responseType === "CREATE_FROM_SCRATCH") {
        populateUIFromScratch(posts, returnedStageId, addOnTopOfExisting);
      }

      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];
        return [
          ...prev.slice(0, -1),
          {
            ...lastMessage,
            content: aiResponse,
            isLoading: false,
          },
        ];
      });
      setPostsLoading(false);
    } catch (err: any) {
      setPostsLoading(false);
      toastError(
        "Something went wrong",
        err.response?.data?.error ?? err.message,
        "try again",
        () => {
          handleSubmitImage();
        }
      );
      setMessages((prev) => {
        const clone = [...prev];
        if (clone.length > 0) {
          clone[clone.length - 1].isLoading = false;
          clone[clone.length - 1].isError = true;
          clone[clone.length - 1].errorContent =
            err.response?.data?.error ?? err.message;
          clone[clone.length - 1].retryCallback = handleSubmitImage;
        }
        return clone;
      });
    }
  };

  const handleSubmit = async (promptText: string, clearInput: () => void) => {
    try {
      if (!promptText) return true;
      if (promptText.length > 1000) {
        toastError("Prompt must be less than 1000 characters");
        return false;
      }
      // if (promptText.length < 10 && !messages.length) {
      //   toastError("Prompt must be more than 10 characters");
      //   return false;
      // }
      if (messages.some(({ isLoading }) => isLoading)) return true;
      if (noSubscription) {
        setShowModal("showUpgradeModal", true);
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: generateRandomString(10),
          isSystem: false,
          isLoading: false,
          content: promptText,
          imageLinks: null,
          links: null,
          attachedFiles: attachedFiles.map(({ name, type, id }) =>
            type === "pdf" ? name : id
          ),
          isError: false,
        },
        {
          id: generateRandomString(10),
          isSystem: true,
          isLoading: true,
          content: null,
          imageLinks: null,
          links: null,
          attachedFiles: null,
          isError: false,
        },
      ]);
      setPostsLoading(true);
      clearInput();
      const attachedFileIds = attachedFiles.map(
        (file) => file.id + "." + file.type + "--split--" + file.name
      );
      setAttachedFile([]);
      const {
        aiResponse,
        posts,
        responseType,
        addOnTopOfExisting,
        showModal,
        modifiedPosts,
        genStageId: returnedStageId,
        newDates,
      } = await chatWithAI(
        primaryOrg,
        genStageId,
        attachedFileIds,
        selectedBrandVoice as any,
        tones.filter(({ checked }) => checked).map(({ title }) => title),
        "FROM_PROMPT",
        platforms,
        new Date().toString(),
        globalPosts.map(({ theSocials, date }) => ({
          theSocials,
          date: date.toString(),
        })),
        emojiUsage,
        selectedLength,
        promptText
      );
      if (showModal) {
        if (showModal === "BUY_TOKENS" || showModal === "UPGRADE_PLAN")
          setShowModal("showNoCreditsLeft", true);
        setMessages([]);
        setPostsLoading(false);
        return;
      }
      if (!allConnectedSocials?.length) {
        setShowModal("showSocialSettingsModal", true);
        return;
      }
      setGenStageId(returnedStageId);
      if (responseType === "CREATE_FROM_SCRATCH")
        populateUIFromScratch(posts, returnedStageId, addOnTopOfExisting);
      else if (responseType === "EDIT_EXISTING" && modifiedPosts)
        modifyExistingUI(modifiedPosts);
      else if (responseType === "EDIT_DATES" && newDates) {
        setGlobalPosts((prev) => {
          const newPosts = [...prev].map((post, index) => ({
            ...post,
            date: new Date(newDates[index]),
            edited: true,
          }));
          return newPosts;
        });
        setPostsLoading(false);
      } else if (responseType === "CHAT_NORMALLY") {
        setPostsLoading(false);
      }
      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];
        return [
          ...prev.slice(0, -1),
          {
            ...lastMessage,
            content: aiResponse,
            isLoading: false,
          },
        ];
      });
    } catch (err: any) {
      setPostsLoading(false);
      if (err.response?.data?.error === "Platforms are required") {
        setShowModal("showSocialSettingsModal", true);
      } else {
        toastError(
          "Something went wrong",
          err.response?.data?.error ?? err.message,
          "try again",
          () => {
            handleSubmit(promptText, clearInput);
          }
        );
      }
      setMessages((prev) => {
        const clone = [...prev];
        clone[clone.length - 1].isLoading = false;
        clone[clone.length - 1].isError = true;
        clone[clone.length - 1].errorContent =
          err.response?.data?.error ?? err.message;
        clone[clone.length - 1].retryCallback = () =>
          handleSubmit(promptText, clearInput);
        return clone;
      });
    }
  };
  const prevPrimaryOrg = useRef(primaryOrg);
  const resetComp = () => {
    setMessages([]);
    setGlobalPosts(() => []);
    setPostsLoading(false);
    setGenStageId(null);
    setAttachedFile([]);
    setLinks([]);
  };

  useEffect(() => {
    if (!primaryOrg || prevPrimaryOrg.current === primaryOrg) return;
    prevPrimaryOrg.current = primaryOrg;
    resetComp();
  }, [primaryOrg]);

  const handleSubmitUrls = async () => {
    try {
      console.log(
        links,
        messages,
        !links.length || messages.some(({ isLoading }) => isLoading)
      );
      if (!links.length || messages.some(({ isLoading }) => isLoading)) return;
      if (noSubscription) {
        setShowModal("showUpgradeModal", true);
        return;
      }
      if (!allConnectedSocials?.length) {
        setShowModal("showSocialSettingsModal", true);
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: generateRandomString(10),
          isSystem: true,
          isLoading: true,
          content: null,
          imageLinks: null,
          links: null,
          attachedFiles: null,
          isError: false,
        },
      ]);
      setPostsLoading(true);
      setLinks([]);
      const {
        responseType,
        showModal,
        posts,
        genStageId: returnedStageId,
        addOnTopOfExisting,
        aiResponse,
      } = await UrlChatWithAI(
        primaryOrg,
        genStageId,
        selectedBrandVoice as any,
        tones.filter(({ checked }) => checked).map(({ title }) => title),
        platforms,
        new Date().toString(),
        emojiUsage,
        selectedLength,
        links.map(({ link }) => link)
      );
      if (showModal) {
        if (showModal === "BUY_TOKENS" || showModal === "UPGRADE_PLAN")
          setShowModal(
            showModal === "BUY_TOKENS" ? "showTokensReset" : "showUpgradeModal",
            true
          );
        setMessages([]);
        setPostsLoading(false);
        return;
      }
      if (responseType === "CREATE_FROM_SCRATCH") {
        populateUIFromScratch(posts, returnedStageId, addOnTopOfExisting);
      }

      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];
        return [
          ...prev.slice(0, -1),
          {
            ...lastMessage,
            content: aiResponse,
            isLoading: false,
          },
        ];
      });
      setPostsLoading(false);
    } catch (err: any) {
      setPostsLoading(false);
      toastError(
        "Something went wrong",
        err.response?.data?.error ?? err.message,
        "try again",
        () => {
          handleSubmitUrls();
        }
      );
      setMessages((prev) => {
        const clone = [...prev];
        clone[clone.length - 1].isLoading = false;
        clone[clone.length - 1].isError = true;
        clone[clone.length - 1].errorContent =
          err.response?.data?.error ?? err.message;
        clone[clone.length - 1].retryCallback = handleSubmitUrls;
        return clone;
      });
    }
  };

  //--- Links
  const handleRemoveLink = (link: string) => {
    setLinks((prev) => prev.filter((item) => item.link !== link));
  };

  const handleAddLink = async (url: string) => {
    try {
      if (!url.length) return;
      if (links.length >= 15)
        throw new Error("You can only submit 14 URLs. There's already 1 post");

      setLinks((prev) => [
        ...prev,
        {
          favicon: "",
          loading: true,
          link: url,
          title: "",
        },
      ]);
      if (links.some((item) => item.link === url))
        throw new Error("This link is already added.");
      const { favicon, title } = await getUrlFavicon(url);
      // fill in the last link and change loading
      setLinks((prev) => [
        ...prev.slice(0, prev.length - 1),
        {
          favicon,
          link: url,
          title: title.length > 34 ? title.slice(0, 34) + "..." : title,
          loading: false,
        },
      ]);
    } catch (err: any) {
      setLinks((prev) => prev.slice(0, prev.length - 1));
      toastError(
        "Something went wrong",
        err.response?.data?.error ?? err.message
      );
    }
  };

  //--- Images
  const handleAddPhotos = async (
    event: React.ChangeEvent<HTMLInputElement> | null,
    file?: File
  ): Promise<void> => {
    if (images.length >= 15) {
      toastError("Max images added", "You can only addd 15 images at a time");
      return;
    }
    const files: File[] =
      event && !file ? Array.from(event.target.files || []) : [file as File]; // Convert FileList to an array

    if (images.length + files.length > 15) {
      toastError("Max images added", "You can only addd 15 images at a time");
      return;
    }

    const maxFileSize = 50 * 1024 * 1024; // 50MB
    const validImages: any[] = []; // Array of Blob URLs
    const allowedTypes = ["image/png", "image/jpeg", "image/gif", "image/webp"];

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        toastError(
          "Invalid file type",
          `${file.name} is not a supported image type. Please use PNG, JPEG, GIF, or WEBP.`
        );
        continue;
      }

      if (file.size > maxFileSize) {
        console.error(`${file.name} exceeds the maximum file size.`);
        continue;
      }
      validImages.push({
        blobUrl: URL.createObjectURL(file),
        hostedUrl: null,
        status: "uploading",
        id: generateRandomString(10),
        file: file,
      });
    }

    // Update state with new images
    if (validImages.length > 0) {
      setImages((prev) => [...prev, ...validImages]);

      // Upload all images concurrently
      await Promise.all(
        validImages.map(async ({ id, blobUrl, file }) => {
          return handleUploadImage(file, id, blobUrl).then(() => {
            setImages((prev) =>
              prev.map((img) =>
                img.id === id ? { ...img, status: "success" } : img
              )
            );
          });
        })
      );
    }
  };
  // for uploading images only on past
  const handlePaste = async (
    event: React.ClipboardEvent<HTMLDivElement>
  ): Promise<void> => {
    console.log({ images });
    if (images.length >= 15) {
      toastError("Max images added", "You can only addd 15 images at a time");
      return;
    }

    const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
    const files = Array.from(event.clipboardData.files);
    const validImages: any[] = [];

    // Process only valid images
    for (const file of files) {
      if (file.type.startsWith("image/") && file.size <= MAX_FILE_SIZE) {
        validImages.push({
          hostedUrl: null,
          status: "uploading",
          blobUrl: URL.createObjectURL(file),
          id: generateRandomString(10),
          file: file,
        });
      } else if (file.size > MAX_FILE_SIZE) {
        console.error(`${file.name} exceeds the maximum file size.`);
      }
    }

    // Update state with new images
    if (validImages.length > 0) {
      setImages((prev) => [...prev, ...validImages]);

      // Upload all images concurrently
      await Promise.all(
        validImages.map(async ({ id, blobUrl, file }) => {
          return handleUploadImage(file, id, blobUrl).then(() => {
            setImages((prev) =>
              prev.map((img) =>
                img.id === id ? { ...img, status: "success" } : img
              )
            );
          });
        })
      );
    }
  };

  const handleRemoveImage = (link: string) => {
    setImages((prev) => prev.filter(({ blobUrl }) => blobUrl !== link));
  };

  const handleCloseHistoryChat = () => {
    setHistoryMode(false);
  };
  const handleChatClicked = (chatId: string) => {
    if (chatId !== genId) {
      setLoadingMessages(true);
      setMessages([]);
      setGlobalPosts(() => []);
      router.push(`/publish/${chatId}?fromHistory=true`);
    } else if (only1Cluster) {
      //remove it from url ?
      router.replace(`/publish/${genId}`);
    }
    setHistoryMode(false);
  };

  const handleReset = async () => {
    try {
      setResettingChat(true);
      await resetChat(genId as string);
      setMessages([]);
      setResettingChat(false);
    } catch (err: any) {
      toastError("Failed to reset chat!", err.response.data.message);
      setResettingChat(false);
    }
  };

  if (historyMode) {
    return (
      <HistoryChat
        handleDeleteCurrentChat={handleDeleteCurrentChat}
        handleChatClicked={handleChatClicked}
        onClose={handleCloseHistoryChat}
        handleNewChat={handleNewChat}
      />
    );
  }

  return (
    <div id="chatContainer" className={styles.chatContainer}>
      <div className={styles.firstRow}>
        <div className={styles.leftPart}>
          {isOpened ? (
            <Tilt
              perspective={50}
              tiltReverse
              glareEnable={false}
              glareColor="transparent"
              trackOnWindow={true}
            >
              <Image
                src={Mascot}
                width={34}
                height={34}
                className={styles.mascotSvg}
                alt="Kleo Logo"
              />
            </Tilt>
          ) : (
            <Image
              src={Mascot}
              width={34}
              height={34}
              className={styles.mascotSvg}
              alt="Kleo Logo"
            />
          )}

          <h1>Kleo AI Assistant</h1>
        </div>
        <div className={styles.rightPart}>
          <Button
            icon={PlusIcon}
            className={styles.newChatBtn}
            variant="default"
            onClick={handleNewChat}
            disabled={!messages?.length || newChatLoading}
          >
            {newChatLoading ? "Loading..." : "New Chat"}
          </Button>
        </div>
      </div>
      <div className={styles.messagesContainer}>
        {!messages?.length && !loadingMessages && (
          <ExamplePrompt
            setCurrentTab={setCurrentTab}
            setRegenerate={setReGenerate}
            examplePrompt={examplePromptContent}
            examplePromptLoading={examplePromptLoading}
          />
        )}
        {loadingMessages ? (
          <div className={styles.messagesLoadingContainer}>
            <Loader2 className="animate-spin" />
          </div>
        ) : (
          <Messages
            globalPostsLength={globalPosts?.length ?? 0}
            genId={genStageId}
            messages={messages}
          />
        )}
      </div>
      <div className={styles.bottomPart}>
        <div className={styles.tabsContainer}>
          {tabs.map(({ Icon, text }) => (
            <div
              key={text}
              onClick={() => setCurrentTab(text as ChatTabs)}
              className={cx(
                styles.tab,
                currentTab === text && styles.activeTab
              )}
            >
              <span className={styles.borderBottom}></span>
              <Icon />
              <p>{text}</p>
            </div>
          ))}
          <Tooltip delayDuration={10}>
            <TooltipTrigger>
              <Button
                icon={RefreshIcon}
                variant="grey"
                disabled={resettingChat || !messages?.length}
                className={styles.resetButton}
                btnCustomSize={[24, 24]}
                iconCustomSize={[16, 16]}
                onClick={handleReset}
              ></Button>
            </TooltipTrigger>
            <TooltipContent className={"tooltip"} sideOffset={1} side="top">
              <p>{"Reset Chat"}</p>
            </TooltipContent>
          </Tooltip>
        </div>
        {currentTab === "From Prompt" ? (
          <PromptArea
            onSubmit={handleSubmit as any}
            handleRemoveAttachedFile={handleRemoveAttachedFile}
            handleAddAttachedFile={handleAddAttachedFile}
            attachedFiles={attachedFiles}
            disableSendBtn={postsLoading}
            isConvoStart={!messages?.length}
            ChatControls={
              <ChatControls
                chatTab={"From Prompt"}
                emojiUsage={emojiUsage}
                setEmojiUsage={setEmojiUsage}
                handleAddAttachedFile={handleAddAttachedFile}
                selectedLength={selectedLength}
                setSelectedLength={setSelectedLength}
                selectedBrandVoice={selectedBrandVoice as any}
                setSelectedBrandVoice={setSelectedBrandVoice as any}
                tones={tones}
                setTones={setTones}
              />
            }
          />
        ) : currentTab === "From Image" ? (
          <ImagePrompt
            handleSubmitImage={handleSubmitImage}
            handleRemove={handleRemoveImage}
            handleAddPhoto={handleAddPhotos}
            handlePaste={handlePaste}
            imageLinks={images}
            disableSendBtn={postsLoading}
            ChatControls={
              <ChatControls
                chatTab={"From Image"}
                emojiUsage={emojiUsage}
                setEmojiUsage={setEmojiUsage}
                handleAddAttachedFile={(file) => handleAddPhotos(null, file)}
                selectedLength={selectedLength}
                setSelectedLength={setSelectedLength}
                selectedBrandVoice={selectedBrandVoice as any}
                setSelectedBrandVoice={setSelectedBrandVoice as any}
                tones={tones}
                acceptOnlyImage={true}
                setTones={setTones}
              />
            }
          />
        ) : (
          <LinksPrompt
            handleRemoveLink={handleRemoveLink}
            handleAddLink={handleAddLink}
            links={links}
            handleSubmitUrls={handleSubmitUrls}
            disableSendBtn={postsLoading}
            ChatControls={
              <ChatControls
                chatTab={"From URL"}
                emojiUsage={emojiUsage}
                setEmojiUsage={setEmojiUsage}
                handleAddAttachedFile={handleAddAttachedFile}
                selectedLength={selectedLength}
                setSelectedLength={setSelectedLength}
                selectedBrandVoice={selectedBrandVoice as any}
                setSelectedBrandVoice={setSelectedBrandVoice as any}
                tones={tones}
                setTones={setTones}
              />
            }
          />
        )}
        <div className={styles.lastRow}>
          <DarkSocialTabs
            platforms={platforms}
            updatePlatforms={updatePlatforms}
          />
        </div>
        <p className={styles.kleoDisclaimer}>
          Kleo can make mistakes. Check important info.
        </p>
      </div>
    </div>
  );
};
export default ChatBar;
