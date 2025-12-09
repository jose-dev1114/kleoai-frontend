import cx from "classnames";
import { LottieSvg } from "@/components/lottie/lottie";
import { useRouter } from "next/router";
import EyeIcon from "@/icons/eye.svg";
import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Modal from "react-modal";
import {
  MediaGallery,
  useMediaStore,
  useModalStore,
  useUserStore,
} from "../../store";
import styles from "./styles/external-upload-media.module.scss";
import Button from "../button/button";
import { getGapWidth } from "@/utils/gap-width";
import { CreateOrganization, useClerk } from "@clerk/nextjs";
import CrossSvg from "@/icons/cross.svg";
import UploadIcon from "@/icons/upload-modal.svg";
import ImagesIcon from "@/icons/images.svg";
import PixelIcon from "@/icons/pixelicon.svg";
import DesignIcon from "@/icons/image-gen-chat/design.svg";
import ClickDropdowns from "../dropdown/click-dropdown";
import SearchIcon from "@/icons/search.svg";
import classNames from "classnames";
import { ImageContent } from "../../pages/mediagallery";
import { Skeleton } from "../ui/skeleton";
import Image from "next/image";
import VideoPreview from "../video-preview";
import PlayIcon from "@/icons/play-icon.svg";
import { handleErrorRequest } from "@/utils/error-handler";
import {
  createMediaGallery,
  fetchMediaGallery,
  fetchPexels,
  updateUserMedia,
  getStyleSchemas,
  getStyleImages,
  getAllFavoritesImage,
  toggleStyleImageFavorite,
} from "@/utils/api.service";
import { StyleSchema, ImageStyle } from "@/utils/api.types";
import ArrowLeftIcon from "@/icons/arrow-left.svg";
import LottieJson from "@/lottie/spinner-lottie.json";
import { formatFileSize, getFileType } from "@/utils/handlers";
import { toast } from "sonner";
import NoSearchResult from "@/imgs/NoSearchResult.png";
import NoMediaImage from "@/imgs/nomedia.png";
import { toastError, toastSuccess } from "@/utils/toasters";
import { Loader } from "@/utils/loading";
import { Star } from "lucide-react";
import StarIcon from "@/icons/star-upload-tab.svg";

Modal.setAppElement("#__next");

type LogoutModalProps = {} & React.HTMLAttributes<HTMLElement>;

const tabs = [
  {
    label: "Styles",
    Icon: ImagesIcon,
  },
  {
    label: "My Uploads",
    Icon: ImagesIcon,
  },
  {
    label: "Favorites",
    Icon: StarIcon,
  },
  {
    label: "Pexels",
    Icon: PixelIcon,
  },
  {
    label: "Upload",
    Icon: UploadIcon,
  },
];

const filters = [
  {
    value: "all",
    label: "All Media",
  },
  {
    value: "image",
    label: "Images",
  },
  {
    value: "video",
    label: "Videos",
  },
];

function UploadMediaExternalModal({ ...props }: LogoutModalProps) {
  const { showExternalUpload, setShowExternalUpload } = useModalStore(
    (state) => state
  );
  const gap = useMemo(() => getGapWidth("margin"), []);
  const [selectedTab, setSelectedTab] = useState(0);
  const [filterBy, setFilterBy] = useState<string>("all");
  const [searchFocus, setSearchFocus] = useState<boolean>(false);
  const [search, setSearch] = useState("");
  const pageRef = useRef<HTMLDivElement>(null);
  const inputHiddenRef = useRef<HTMLInputElement>(null);
  const [pexelsData, setPexelsData] = useState<MediaGallery[] | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [nameInput, setNameInput] = useState<string>("");
  const [resultUploaded, setResultUploaded] = useState<null | MediaGallery[]>(
    null
  );
  const [pxPagination, setPXPagination] = useState({
    index: 0x0,
    size: 20,
    count: 0,
    totalpages: 0,
  });
  const [cameFromUpload, setCFP] = useState<boolean>(false);
  const [styleSchemas, setStyleSchemas] = useState<StyleSchema[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<StyleSchema | null>(null);
  const [styleImages, setStyleImages] = useState<ImageStyle[]>([]);
  const [isLoadingStyles, setIsLoadingStyles] = useState(false);
  const [isLoadingStyleImages, setIsLoadingStyleImages] = useState(false);
  const [favoritesData, setFavoritesData] = useState<any[]>([]);
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(false);
  const [togglingFavorites, setTogglingFavorites] = useState<Set<string>>(new Set());

  const {
    page,
    setPageState,
    setUserGallery,
    updateState,
    updateModal,
    mediagallery,
    isScrolledToBottom,
    setUpdateModal,
  } = useMediaStore();
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [loading, setLoading] = useState<boolean>(true);
  const { setShowModal, showUploadMediaModal } = useModalStore();

  const uid = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  const generateDefaultName = (file: File) => {
    if (!file) return "";
    return `${file.name.replace(/\..*/g, "").slice(0x0, 18)}-${uid()}`;
  };

  const handleUpload = async (nameFile: string, fileUploaded: File) => {
    try {
      if (!nameFile || nameFile.length > 38) {
        toastError(
          "Upload Media",
          "Name must be valid and maximum 38 Characters"
        );
        return;
      }
      if (!fileUploaded) {
        toastError("Upload Media", "Something went wrong, Please upload again");
        return;
      }

      const result = await createMediaGallery(nameFile, fileUploaded);

      if (result?.status && result?.content) {
        // TODO: ADD LINK INTO PUBLISH
        setResultUploaded((l) => [result.content, ...(l ?? [])]);
      }
    } catch (e) {
      console.log(e);
      toastError("Upload Media", handleErrorRequest(e));
    }
  };

  const handleUploadChange = async (event: ChangeEvent<HTMLInputElement>) => {
    let toUpload: Record<string, File> = {};

    setUploadLoading(true);

    for (let selectedFileKey of Object.keys(event.target?.files ?? [])) {
      if (String(selectedFileKey).match(/^\d+$/)) {
        let selectedFile = event.target.files?.[Number(selectedFileKey)];
        if (selectedFile) {
          const validTypes = [
            "image/png",
            "image/jpeg",
            "video/mp4",
            "video/mov",
            "video/avi",
            "image/webp",
          ];
          const maxSize = 25 * 1024 * 1024;

          if (!validTypes.includes(selectedFile.type)) {
            toastError(
              "Upload Media",
              "Media type incompatible, Allowed extensions: JPG and PNG and MP4, MOV"
            );
            return;
          }

          if (selectedFile.size > maxSize) {
            toastError(
              "Upload Media",
              "Media size exceeds 25 MB. Please upload a smaller file."
            );
            return;
          }

          let name = generateDefaultName(selectedFile);

          setNameInput(name);
          setResultUploaded(null);
          setShowModal("showUploadMediaModal", selectedFile);

          toUpload[name] = selectedFile;
        }
      }
    }

    await Promise.all(
      Object.entries(toUpload).map(([name, file]) => {
        return handleUpload(name, file);
      })
    );

    setUploadLoading(false);
    setShowModal("showUploadMediaModal", null);
    setResultUploaded(null);
    let prevstate = useMediaStore.getState().mediagallery;
    resultUploaded && setUserGallery([...resultUploaded, ...(prevstate ?? [])]);
    setSelectedTab(0x0);
    toast.success("Media uploaded successfully");
  };

  const handleUpdateMedia = async () => {
    try {
      if (!nameInput || nameInput.length > 38) {
        return;
      }

      if (!updateModal) {
        return;
      }

      setUploadLoading(true);

      await updateUserMedia(updateModal.id, nameInput);

      setUploadLoading(false);

      let prev = useMediaStore.getState().mediagallery ?? [];

      if (resultUploaded) {
        setResultUploaded(null);
        setUserGallery((prev = [...resultUploaded, ...(prev ?? [])]));
      }

      setShowModal("showUploadMediaModal", null);
      updateState("updateModal", null);
      setCFP(false);

      if (prev) {
        setUserGallery(
          prev?.map((tt) =>
            tt.id === updateModal.id ? { ...tt, name: nameInput } : tt
          )
        );
      }

      setSelectedTab(0x0);

      toastSuccess("Update Media", "Media has been updated");
    } catch (e) {
      setUploadLoading(false);
      console.log(e);
      toastError("Update Media", handleErrorRequest(e));
    }
  };

  function closeModal() {
    // onCloseModalCallback();
    if (uploadLoading) return;
    setShowExternalUpload(false);
    document.body.style.overflow = "initial";
    document.body.style.paddingRight = "0px";
  }

  const fetchPexel = useCallback(async (forceRefresh = false) => {
    try {
      if (selectedTab !== 3 && !forceRefresh) {
        return;
      }

      const result = await fetchPexels(
        pxPagination.index,
        pxPagination.size,
        filterBy,
        debouncedSearch
      );

      if (result?.content) {
        let resultTotal: MediaGallery[] = [];
        let resultPhotosData = result.content?.photos ?? [];

        if (filterBy === "image") {
          for (let photo of resultPhotosData) {
            resultTotal.push({
              id: String(photo.id),
              name: photo.alt,
              updatedAt: new Date().toISOString(),
              createdAt: new Date().toISOString(),
              fileType: "images/jpeg",
              fileSize: 0,
              previewlink: photo.src.original,
              openLinkAdditional: photo.url,
              userId: String(photo.photographer_id),
            });
          }
        }

        let resultVideosData = result.content?.videos ?? [];

        if (filterBy === "video") {
          for (let video of resultVideosData) {
            resultTotal.push({
              id: String(video.id),
              name: "--",
              updatedAt: new Date().toISOString(),
              createdAt: new Date().toISOString(),
              fileType:
                video.video_files[video.video_files.length - 0x1].file_type,
              fileSize: 0,
              previewlink:
                video.video_files[video.video_files.length - 0x1].link,
              openLinkAdditional: video.url,
              userId: String(video.user.id),
            });
          }
        }

        if (
          (debouncedSearch.length && pxPagination.index === 0x0) ||
          (debouncedSearch.length && !resultTotal.length) ||
          forceRefresh
        ) {
          setPexelsData(resultTotal);
        } else if (resultTotal.length) {
          setPexelsData((prevTags) => {
            let ids = (prevTags ?? []).map((l) => l.id);
            let filtered = [
              ...(prevTags ?? []),
              ...(resultTotal ?? []).filter((l) => !ids.includes(l.id)),
            ];

            return filtered;
          });
        }

        updateState("isScrolledToBottom", false);
        setPXPagination((_p) => ({
          ..._p,
          count: result.content.total_results,
          totalpages: Math.ceil(result.content.total_results / page.size),
        }));
        setLoading(false);
      }
    } catch (e) {
      console.log(e);
      toastError("Failed to get Pixels images", handleErrorRequest(e));
    }
  }, [selectedTab, pxPagination.index, pxPagination.size, filterBy, debouncedSearch, page.size, updateState, setPXPagination, setLoading, setPexelsData]);

  const fetchMedia = useCallback(async (forceRefresh = false) => {
    try {
      // if (page.lastSearch && page.lastSearch === search) {
      //   return;
      // }

      if (selectedTab !== 1 && !forceRefresh) {
        return;
      }

      const result = await fetchMediaGallery(
        page.index,
        page.size,
        filterBy,
        debouncedSearch
      );

      if (
        (filterBy && filterBy !== "all") ||
        (debouncedSearch.length && Array.isArray(result?.mediagallery)) ||
        forceRefresh
      ) {
        debouncedSearch.length &&
          setPageState({ lastSearch: debouncedSearch, index: 0x0 });
        setUserGallery(result?.mediagallery);
      } else if (result?.mediagallery) {
        let prevTags = useMediaStore.getState().mediagallery;
        let ids = (prevTags ?? []).map((l) => l.id);
        let filtered = [
          ...(prevTags ?? []),
          ...(result?.mediagallery ?? []).filter((l) => !ids.includes(l.id)),
        ];

        setUserGallery(filtered);
      }

      updateState("isScrolledToBottom", false);
      updateState("mediaCount", result.totalCount);
      setLoading(false);

      if (typeof result?.totalPages === "number") {
        setPageState({
          total: result.totalPages,
        });
      }
    } catch (e) {
      updateState("isScrolledToBottom", false);
      setLoading(false);
      console.log(e);
      toastError("Failed", handleErrorRequest(e));
    }
  }, [selectedTab, page.index, page.size, filterBy, debouncedSearch, setPageState, setUserGallery, updateState]);

  const hasMorefacts = useCallback((_page: number, limit: number, total: number) => {
    const startIndex = (_page - 1) * limit + 1;
    return total === 0 || startIndex < total - 1;
  }, []);

  const fetchStyles = useCallback(async (forceRefresh = false) => {
    try {
      if (selectedTab !== 0 && !forceRefresh) {
        return;
      }

      setIsLoadingStyles(true);
      const result = await getStyleSchemas();
      setStyleSchemas(result);
      setIsLoadingStyles(false);
    } catch (e) {
      console.log(e);
      setIsLoadingStyles(false);
      toastError("Failed to load styles", handleErrorRequest(e));
    }
  }, [selectedTab]);

  const fetchFavorites = useCallback(async (forceRefresh = false) => {
    try {
      if (selectedTab !== 2 && !forceRefresh) {
        return;
      }

      setIsLoadingFavorites(true);
      const result = await getAllFavoritesImage();
      console.log('Favorites API result:', result);
      console.log('Favorites data:', result.data);
      setFavoritesData(result.data || []);
      setIsLoadingFavorites(false);
    } catch (e) {
      console.log(e);
      setIsLoadingFavorites(false);
      toastError("Failed to load favorites", handleErrorRequest(e));
    }
  }, [selectedTab]);

  const handleToggleFavorite = useCallback(async (imageId: string, imageType: 'mediaGallery' | 'aiGallery') => {
    try {
      setTogglingFavorites(prev => new Set(prev).add(imageId));

      // Optimistically remove from favorites list immediately
      setFavoritesData(prev => prev.filter(item => item.id !== imageId));
      toastSuccess("Favorites", "Removed from favorites");

      const isMediaGallery = imageType === 'mediaGallery';
      await toggleStyleImageFavorite(imageId, isMediaGallery);

    } catch (e) {
      console.log(e);
      
      // Rollback optimistic update on error - we need to re-fetch favorites
      // Since we don't have the original item data, we'll need to refresh
      if (selectedTab === 2) { // 2 is the favorites tab
        await fetchFavorites(true);
      }
      
      toastError("Failed to update favorites", handleErrorRequest(e));
    } finally {
      setTogglingFavorites(prev => {
        const newSet = new Set(prev);
        newSet.delete(imageId);
        return newSet;
      });
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    page.index !== 0x0 && setPageState({ index: 0x0 });
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 2000);

    return () => {
      clearTimeout(handler);
    };
  }, [search, page.index, setPageState]);

  useEffect(() => {
    fetchMedia();
    fetchPexel();
    fetchStyles();
    fetchFavorites();
  }, [
    page.index,
    debouncedSearch,
    filterBy,
    selectedTab,
    pxPagination.index,
    pxPagination.size,
    fetchMedia,
    fetchPexel,
    fetchStyles,
    fetchFavorites,
  ]);

  useEffect(() => {
    if (updateModal) {
      setNameInput(updateModal.name);
      setShowModal("showUploadMediaModal", true);
    }
  }, [updateModal, setShowModal]);

  useEffect(() => {
    setShowModal("showUploadMediaModal", null);
    setSelectedTab(0x0);
    setFilterBy("all");

    return () => {
      setPageState({
        index: 0,
        size: 20,
        lastSearch: "",
        total: 0,
      });
      setUpdateModal(null);
      updateState("isScrolledToBottom", false);
      setShowModal("showUploadMediaModal", null);
      setShowExternalUpload(false);
      setCFP(false);
    };
  }, [setShowModal, setPageState, setUpdateModal, updateState, setShowExternalUpload]);

  const _mediagallery = selectedTab === 3 ? pexelsData : selectedTab === 2 ? favoritesData : mediagallery;

  const fetchStyleImagesData = async (styleId: string) => {
    try {
      setIsLoadingStyleImages(true);
      const result = await getStyleImages(styleId);
      setStyleImages(result.images || []);
      setIsLoadingStyleImages(false);
    } catch (e) {
      console.log(e);
      setIsLoadingStyleImages(false);
      toastError("Failed to load style images", handleErrorRequest(e));
    }
  };


  const handleStyleClick = (style: StyleSchema) => {
    setSelectedStyle(style);
    fetchStyleImagesData(style.id);
  };

  const handleBackToStyles = () => {
    setSelectedStyle(null);
    setStyleImages([]);
  };

  const switchToTab = useCallback(async (tabIndex: number) => {
    console.log(`Switching to tab ${tabIndex}`);
    
    // Set tab immediately for instant UI feedback
    setSelectedTab(tabIndex);
    
    // Reset search and pagination for the new tab
    setSearch("");
    setDebouncedSearch("");
    setPageState({
      index: 0,
      size: 20,
      lastSearch: "",
      total: 0,
    });
    setPXPagination({
      index: 0x0,
      size: 20,
      count: 0,
      totalpages: 0,
    });
    
    // Only load data if not already loaded or if we need fresh data
    switch (tabIndex) {
      case 0: // Styles
        if (styleSchemas.length === 0) {
          setIsLoadingStyles(true);
          await fetchStyles(false);
        }
        break;
      case 1: // My Uploads
        setFilterBy("all");
        if (!mediagallery || mediagallery.length === 0) {
          setLoading(true);
          await fetchMedia(false);
        }
        break;
      case 2: // Favorites
        if (favoritesData.length === 0) {
          setIsLoadingFavorites(true);
          await fetchFavorites(false);
        }
        break;
      case 3: // Pexels
        setFilterBy("image");
        if (!pexelsData || pexelsData.length === 0) {
          setLoading(true);
          await fetchPexel(false);
        }
        break;
      case 4: // Upload
        // No data loading needed for upload tab
        break;
    }
  }, [styleSchemas.length, mediagallery, favoritesData.length, pexelsData, fetchStyles, fetchMedia, fetchFavorites, fetchPexel, setPageState]);

  const forceRefreshTabData = useCallback(async (tabIndex: number) => {
    console.log(`Force refreshing data for tab ${tabIndex}`);
    
    // Clear existing data for the specific tab
    switch (tabIndex) {
      case 0: // Styles
        setStyleSchemas([]);
        setStyleImages([]);
        setSelectedStyle(null);
        setIsLoadingStyles(true);
        await fetchStyles(true);
        break;
      case 1: // My Uploads
        setUserGallery([]);
        setFilterBy("all");
        setLoading(true);
        await fetchMedia(true);
        break;
      case 2: // Favorites
        setFavoritesData([]);
        setIsLoadingFavorites(true);
        await fetchFavorites(true);
        break;
      case 3: // Pexels
        setPexelsData(null);
        setFilterBy("image");
        setLoading(true);
        await fetchPexel(true);
        break;
    }
  }, [fetchStyles, fetchMedia, fetchFavorites, fetchPexel, setUserGallery]);

  const handleScroll = useCallback(() => {
    if (selectedTab === 0x1) {
      let statetags = useMediaStore.getState();
      let prevTags = statetags.mediagallery;

      if (pageRef.current && prevTags !== null && !loading) {
        const { scrollTop, scrollHeight, clientHeight } = pageRef.current;
        let result =
          scrollTop + clientHeight >= scrollHeight ||
          scrollTop + clientHeight >= scrollHeight - 1;

        if (
          statetags.mediagallery &&
          result &&
          hasMorefacts(
            statetags.page.index,
            statetags.page.size,
            statetags.page.total
          ) &&
          (statetags.mediaCount === 0x0 ||
            statetags.mediagallery.length !== statetags.mediaCount) &&
          !statetags.isScrolledToBottom
        ) {
          console.log("Increase page:", statetags.page.index + 1);
          updateState("isScrolledToBottom", true);
          setPageState({ index: statetags.page.index + 1 });
        }
      }
    } else if (selectedTab === 3 && pageRef.current && !loading) {
      let statetags = useMediaStore.getState();
      const { scrollTop, scrollHeight, clientHeight } = pageRef.current;
      let result =
        scrollTop + clientHeight >= scrollHeight ||
        scrollTop + clientHeight >= scrollHeight - 1;

      if (
        pexelsData &&
        result &&
        hasMorefacts(
          pxPagination.index,
          pxPagination.size,
          pxPagination.totalpages
        ) &&
        (pxPagination.count === 0x0 ||
          pexelsData.length !== pxPagination.count) &&
        !statetags.isScrolledToBottom
      ) {
        console.log("Increase page:", pxPagination.index + 1);
        updateState("isScrolledToBottom", true);
        setPXPagination((p) => ({ ...p, index: pxPagination.index + 1 }));
      }
    }
  }, [selectedTab, loading, pageRef, hasMorefacts, updateState, setPageState, pexelsData, pxPagination, setPXPagination]);

  useEffect(() => {
    if (updateModal) {
      setNameInput(updateModal.name);
      setShowModal("showUploadMediaModal", true);
    }
  }, [updateModal, setShowModal]);

  useEffect(() => {
    const scrollableElement = pageRef.current;

    scrollableElement?.addEventListener("scroll", handleScroll);
    return () => {
      scrollableElement?.removeEventListener("scroll", handleScroll);
    };
  }, [
    pageRef,
    selectedTab,
    pexelsData,
    pxPagination,
    loading,
    updateState,
    setPageState,
    handleScroll,
  ]);

  useEffect(() => {
    const scrollableElement = pageRef.current;
    let statetags = useMediaStore.getState();

    if (
      statetags.mediaCount !== 0x0 &&
      mediagallery &&
      mediagallery.length === statetags.mediaCount &&
      statetags.isScrolledToBottom
    ) {
      updateState("isScrolledToBottom", false);
    }

    if (
      !search.length &&
      scrollableElement &&
      scrollableElement?.scrollHeight === scrollableElement?.clientHeight &&
      mediagallery?.length &&
      statetags.page.total !== 0x0 &&
      statetags.page.total - 0x1 > statetags.page.index
    ) {
      console.log("Fill content page:", statetags.page.index + 1);
      setPageState({ index: statetags.page.index + 0x1 });
    }
  }, [pageRef, mediagallery, search.length, updateState, setPageState]);

  return (
    <>
      <input
        ref={inputHiddenRef}
        type="file"
        accept="image/png, image/jpg, image/jpeg, video/mp4, video/mov"
        onChange={handleUploadChange}
        multiple
        style={{ position: "absolute", opacity: "0", width: "0" }}
      />
      <Modal
        isOpen={!!showExternalUpload}
        onRequestClose={closeModal}
        contentLabel="Create Upload Media Modal"
        className={styles.externalMediaGalleryModal}
        closeTimeoutMS={100}
        overlayClassName={styles.overlayModal}
      >
        <button className={styles.closebutton} onClick={() => closeModal()}>
          <CrossSvg />
        </button>

        <div className={styles.headerpart}>
          <h2>Select your media</h2>
          <p>
            Explore stock media, choose from your gallery, or upload your own.
          </p>
          <div className={styles.tabs}>
            {tabs.map(({ label, Icon }, i) => (
              <button
                className={cx(
                  styles.buttonTab,
                  i === selectedTab && styles.active
                )}
                key={i}
onClick={async () => {
                  // Only switch if clicking a different tab
                  if (i !== selectedTab) {
                    await switchToTab(i);
                  }
                }}
              >
                <Icon />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.content} style={{ borderRadius: "0 0 8px 8px" }}>
          {((selectedTab === 1 || selectedTab === 3) && (
            <>
              <div className={styles.headercontent}>
                <ClickDropdowns
                  disabled={!_mediagallery || !_mediagallery.length}
                  currentValue={
                    filters
                      .filter((l, i) =>
                        selectedTab === 3 ? i !== 0 : true
                      )
                      .find((l) => l.value === filterBy)?.label ??
                    (selectedTab === 3 ? "Images" : "All Media")
                  }
                  buttonClassName={styles.buttonDropdownStyle}
                  buttonContainerClassName={styles.containerDropdown}
                  actionClassName={styles.actionStyle}
                  availableValues={filters
                    .map((l) => l.label)
                    .filter((l, i) => (selectedTab === 3 ? i !== 0 : true))}
                  handleSelect={() => { }}
                  handleSelectIndex={(index) => {
                    if (selectedTab === 3) index += 1;
                    if (filters[index].value !== filterBy) {
                      setLoading(true);
                      setPageState({ index: 0x0 });
                      setPexelsData(null);
                      setFilterBy(filters[index].value);
                    }
                  }}
                />

                <div
                  className={classNames(
                    styles.searchForm,
                    searchFocus && styles.focused
                  )}
                >
                  {search ? (
                    <CrossSvg
                      className={styles.cross}
                      onClick={() => setSearch("")}
                    />
                  ) : (
                    <SearchIcon />
                  )}
                  <input
                    type="text"
                    placeholder={`${selectedTab === 3
                        ? "Search Pexels for media"
                        : "Search your Media Gallery"
                      }`}
                    value={search}
                    onChange={(e) => {
                      setLoading(true);
                      selectedTab === 3 && setPexelsData(null);
                      let vl = e.target.value;
                      setSearch(vl);
                      search.length === 0x0 &&
                        pxPagination.index === 0x0 &&
                        setPXPagination({
                          index: 0x0,
                          size: 20,
                          count: 0,
                          totalpages: 0,
                        });
                      // filterBy !== "all" && setFilterBy("all");
                    }}
                    onFocus={() => setSearchFocus(true)}
                    onBlur={() => setSearchFocus(false)}
                  />
                </div>
              </div>
              <div
                className="h-[calc(100vh-250px)] max-h-[691px] overflow-y-auto"
                ref={
                  selectedTab === 1 || selectedTab === 3 ? pageRef : null
                }
              >
                <div
                  className={classNames(
                    styles.container,
                    loading && styles.loading,
                    !loading &&
                    (!_mediagallery || !_mediagallery.length) &&
                    _mediagallery !== null &&
                    styles.noresultfound
                  )}
                >
                  {loading ||
                    _mediagallery === null ||
                    (_mediagallery && _mediagallery.length) ? (
                    <>
                      {!loading && _mediagallery && _mediagallery.length
                        ? _mediagallery?.map((image, index) => (
                          <div
                            key={image.id}
                            className={styles.imagecontent}
                            onMouseEnter={(e) => {
                              e.currentTarget.classList.add(styles.active);
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.classList.remove(styles.active);
                            }}
                            onClick={() => {
                              if (showExternalUpload) {
                                showExternalUpload(image.previewlink);
                                closeModal();
                              }
                            }}
                          >
                            {/* Image/Video Content */}
                            {image.fileType?.includes("video") ? (
                              <>
                                <VideoPreview
                                  videoSrc={image.previewlink}
                                  isHovered={false}
                                  onLoad={() => { }}
                                />
                                <PlayIcon className={styles.playicon} />
                              </>
                            ) : (
                              <Image
                                className="object-cover"
                                src={image.previewlink}
                                alt="Image"
                                fill
                                priority
                                quality={75}
                              />
                            )}

                            {/* Eye Button - open in new tab */}
                            <button
                              className={styles.buttoneye}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (image?.openLinkAdditional) {
                                  window.open(image.openLinkAdditional, '_blank');
                                } else {
                                  let mediaUrl = process.env.NEXT_PUBLIC_BASE;
                                  if (mediaUrl && !mediaUrl?.includes('localhost')) {
                                    mediaUrl = `https://media.mykleo.ai/`;
                                  }
                                  const path = image.fileType?.includes('video') ? 'v' : 'i';
                                  window.open(`${mediaUrl}${path}/${image.id}`, '_blank');
                                }
                              }}
                            >
                              <EyeIcon />
                            </button>

                            <div className={styles.overlay}></div>
                          </div>
                        ))
                        : new Array(30)
                          .fill(null)
                          .map((_, i) => (
                            <Skeleton className={styles.skeleton} key={i} />
                          ))}
                    </>
                  ) : search && search.length ? (
                    <div className={styles.noresult}>
                      <div className={styles.emptywrapper}>
                        <Image
                          src={NoSearchResult}
                          alt="No result"
                          width={205}
                          height={205}
                        />
                      </div>
                      <h3>No media found</h3>
                      <p>Try searching for something else</p>
                    </div>
                  ) : (
                    <div className={styles.noresult}>
                      <div className={styles.emptywrapper}>
                        <Image
                          src={NoMediaImage}
                          alt="No media"
                          width={205}
                          height={205}
                        />
                      </div>
                      <h3>Upload something awesome</h3>
                      <p>
                        It’s empty now, but your best uploads are just a click
                        away
                      </p>
                      <button
                        disabled={uploadLoading}
                        onClick={() => setSelectedTab(0x3)}
                      >
                        <UploadIcon />
                        <span>Upload Media</span>
                      </button>
                    </div>
                  )}
                </div>
                <LottieSvg
                  lottieJson={LottieJson}
                  style={{ background: "transparent" }}
                  loop
                  autoPlay
                  className={classNames(
                    styles.loadingAnimation,
                    isScrolledToBottom &&
                    (page.total === 0x0 || page.total - 0x1 >= page.index) &&
                    styles.active
                  )}
                  color={"#F723F7"}
                  trigger={true}
                />
              </div>
              <br />
            </>
          )) ||
            null}

          {(selectedTab === 2 && (
            <> 
              <div
                className="h-[calc(100vh-250px)] max-h-[691px] overflow-y-auto mt-8"
                ref={pageRef}
              >
                <div
                  className={classNames(
                    styles.container,
                    isLoadingFavorites && styles.loading,
                    !isLoadingFavorites &&
                    (!favoritesData || !favoritesData.length) &&
                    favoritesData !== null &&
                    styles.noresultfound
                  )}
                >
                  {isLoadingFavorites ||
                    favoritesData === null ||
                    (favoritesData && favoritesData.length) ? (
                    <>
                      {!isLoadingFavorites && favoritesData && favoritesData.length
                        ? favoritesData?.map((image, index) => (
                          <div
                            key={image.id}
                            className={styles.imagecontent}
                            onMouseEnter={(e) => {
                              e.currentTarget.classList.add(styles.active);
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.classList.remove(styles.active);
                            }}
                            onClick={() => {
                              if (showExternalUpload) {
                                showExternalUpload(image.url);
                                closeModal();
                              }
                            }}
                          >
                            {/* Star Toggle for Favorites - Show on Hover */}
                            <button
                              className={styles.starToggle}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleFavorite(image.id, image.type);
                              }}
                              disabled={togglingFavorites.has(image.id)}
                            //  style={{ opacity: 1, pointerEvents: 'auto' }} // Force visible for debugging
                            >
                              <Star style={{
                                color: 'yellow',
                                fill: 'yellow'
                              }} />
                            </button>

                            {/* Eye Button for favorites - open in new tab */}
                            <button
                              className={styles.buttoneye}
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(image.url, '_blank');
                              }}
                            >
                              <EyeIcon />
                            </button>

                            {/* Image Content */}
                            <Image
                              className="object-cover"
                              src={image.url}
                              alt="Image"
                              fill
                              priority
                              quality={75}
                            />

                            <div className={styles.overlay}></div>
                          </div>
                        ))
                        : new Array(30)
                          .fill(null)
                          .map((_, i) => (
                            <Skeleton className={styles.skeleton} key={i} />
                          ))}
                    </>
                  ) : search && search.length ? (
                    <div className={styles.noresult}>
                      <div className={styles.emptywrapper}>
                        <Image
                          src={NoSearchResult}
                          alt="No result"
                          width={205}
                          height={205}
                        />
                      </div>
                      <h3>No favorites found</h3>
                      <p>Try searching for something else</p>
                    </div>
                  ) : (
                    <div className={styles.noresult}>
                      <div className={styles.emptywrapper}>
                    
                      </div>
                      <h3>No favorites yet</h3>
                      <p>
                        Start adding images to your favorites to see them here
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <br />
            </>
          )) ||
            null}

          {(selectedTab === 0x0 && (
            <div className={styles.stylesContent}>
              {selectedStyle ? (
                // Style detail view with images
                <>
                  <div className={styles.styleDetailHeader}>
                    <button
                      className={styles.backButton}
                      onClick={handleBackToStyles}
                    >
                      <ArrowLeftIcon />
                      <span>Back to Styles</span>
                    </button>
                    <div className={styles.styleInfo}>
                      <h3>{selectedStyle.emoji} {selectedStyle.name}</h3>
                    </div>
                  </div>

                  <div className="h-[calc(100vh-250px)] max-h-[691px] overflow-y-auto">
                    <div className={styles.styleImagesGrid}>
                      {isLoadingStyleImages ? (
                        new Array(8).fill(null).map((_, i) => (
                          <Skeleton className={styles.skeleton} key={i} />
                        ))
                      ) : (
                        styleImages.map((image) => (
                          <div
                            key={image.id}
                            className={styles.styleImageItem}
                            onMouseEnter={(e) => {
                              e.currentTarget.classList.add(styles.active);
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.classList.remove(styles.active);
                            }}
                            onClick={() => {
                              if (showExternalUpload) {
                                showExternalUpload(image.url);
                                closeModal();
                              }
                            }}
                          >
                            <Image
                              src={image.url}
                              alt={image.name}
                              className={styles.styleImage}
                              width={200}
                              height={200}
                            />

                            {/* Eye Button - preview in new tab */}
                            <button
                              className={styles.buttoneye}
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(image.url, '_blank');
                              }}
                            >
                              <EyeIcon />
                            </button>

                            <div className={styles.imageOverlay}>
                              {/* <span>Select</span> */}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              ) : (
                // Styles grid view
                <div className="h-[calc(100vh-200px)] max-h-[762px] overflow-y-auto mb-2.5">
                  <div className="grid grid-cols-3 gap-4 w-full">
                    {isLoadingStyles ? (
                      new Array(12).fill(null).map((_, i) => (
                        <Skeleton className={styles.styleSkeleton} key={i} />
                      ))
                    ) : styleSchemas.length > 0 ? (
                      styleSchemas.map((style) => (
                        <div
                          key={style.id}
                          className="group cursor-pointer"
                          onClick={() => handleStyleClick(style)}
                        >
                          <div className="overflow-hidden rounded-md bg-white shadow-sm transition-all group-hover:shadow-md group-hover:translate-y-[-2px] duration-200">
                            <div className="p-3">
                              <div className="grid grid-cols-2 gap-2">
                                {[0, 1, 2, 3].map((index) => {
                                  if (style.images && style.images.length > 0) {
                                    const image = style.images[index % style.images.length];
                                    return (
                                      <div key={index} className="aspect-square rounded-sm bg-gray-50 flex items-center justify-center overflow-hidden">
                                        <Image
                                          src={image.url}
                                          alt=""
                                          className="h-full w-full object-cover"
                                          width={100}
                                          height={100}
                                        />
                                      </div>
                                    );
                                  } else {
                                    return (
                                      <div key={index} className="aspect-square rounded-sm bg-gray-50 flex items-center justify-center overflow-hidden">
                                        <DesignIcon />
                                      </div>
                                    );
                                  }
                                })}
                              </div>
                            </div>
                          </div>
                          <div className="mt-2">
                            <h3 className="text-md font-inter font-medium text-[#696d73] px-1 transition-all group-hover:text-[#464a50] flex items-center overflow-hidden">
                              <span className="mr-2 text-xl flex-shrink-0">{style.emoji}</span>
                              <span className="truncate text-black">{style.name}</span>
                            </h3>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className={styles.noStyles}>
                        <div className={styles.emptywrapper}>
                          <DesignIcon width={60} height={60} />
                        </div>
                        <h3>No styles available</h3>
                        <p>Create your first style in the AI Gallery</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )) ||
            null}

          {(selectedTab === 0x4 && (
            <div
              className={cx(
                styles.uploadCenteral,
                showUploadMediaModal && styles.now
              )}
              style={{ borderRadius: "8px" }}
            >
              {showUploadMediaModal ? (
                <>
                  <h2>
                    {updateModal && !cameFromUpload ? "Update" : "Uploading"}{" "}
                    media
                  </h2>
                  {/* <div className={styles.inputForm}>
                    <input
                      type="text"
                      placeholder="Enter File Name"
                      value={nameInput}
                      disabled={uploadLoading}
                      onChange={(e) => {
                        setNameInput(e.target.value);
                        if (
                          resultUploaded &&
                          e.target.value !== resultUploaded.name
                        ) {
                          setCFP(true);
                          setUpdateModal({
                            ...resultUploaded,
                            name: e.target.value,
                          });
                        }
                      }}
                      maxLength={38}
                    />
                    <div className={styles.wrapper}>
                      {uploadLoading ? (
                        <LottieSvg
                          lottieJson={LottieJson}
                          style={{ background: "transparent" }}
                          loop
                          autoPlay
                          className={classNames(
                            styles.loadingAnimation,
                            styles.active
                          )}
                          color={"#F723F7"}
                          trigger={true}
                        />
                      ) : (resultUploaded && !updateModal) || cameFromUpload ? (
                        <CheckMarkIcon className={styles.checkmark} />
                      ) : (
                        ""
                      )}
                    </div>
                  </div> */}
                  {/* <div className={styles.filedetails}>
                    <div className={styles.wrap}>
                      {getFileType(
                        updateModal
                          ? updateModal?.fileType ?? ""
                          : showUploadMediaModal || undefined
                      )}
                    </div>
                    <div className={styles.wrap}>
                      {formatFileSize(
                        updateModal
                          ? updateModal?.fileSize ?? 0x0
                          : showUploadMediaModal?.size ?? 0x0
                      )}
                    </div>
                  </div> */}
                  <p style={{ color: "#6B7280" }}>
                    Wait until the media finished uploading to continue
                  </p>

                  <div className={styles.buttons} style={{ borderRadius: "0 0 8px 8px" }}>
                    <button
                      style={{ position: "relative", minWidth: "80px", borderRadius: "8px" }}
                      onClick={() => {
                        if (updateModal) {
                          handleUpdateMedia();
                          setCFP(false);
                        } else {
                          if (resultUploaded) {
                            setShowModal("showUploadMediaModal", null);
                            setResultUploaded(null);
                            let prevstate =
                              useMediaStore.getState().mediagallery;
                            setUserGallery([
                              ...resultUploaded,
                              ...(prevstate ?? []),
                            ]);
                            setSelectedTab(0x0);
                          }
                        }
                      }}
                      disabled={uploadLoading}
                    >
                      {uploadLoading ? <Loader /> : <span>Done</span>}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Image
                    src={NoMediaImage}
                    alt="No media"
                    width={124}
                    height={100.8}
                  />

                  <h3>Upload an image or video</h3>
                  <p>
                    File extensions: JPG, PNG, MP4, MOV
                    <br />
                    Max file size: 25 MB
                  </p>
                  <button
                    disabled={uploadLoading}
                    onClick={() => inputHiddenRef.current?.click()}
                    style={{ borderRadius: "8px" }}
                  >
                    <UploadIcon />
                    <span>Upload Media</span>
                  </button>
                </>
              )}
            </div>
          )) ||
            null}
        </div>
      </Modal>
      {/* No preview overlay; Eye button opens new tab */}
    </>
  );
}

export default UploadMediaExternalModal;