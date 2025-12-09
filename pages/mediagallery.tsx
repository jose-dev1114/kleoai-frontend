import HorizontalDots from "@/icons/post-cards/horizontal-dots.svg";
import {
  ChangeEvent,
  FC,
  MouseEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import Layout from "../components/layout/layout";
import styles from "@/components/routes/mediagallery/media.module.scss";
import LottieJson from "@/lottie/spinner-lottie.json";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { PopoverTrigger } from "@radix-ui/react-popover";
import CrossSvg from "@/icons/cross.svg";
import Image from "next/image";
import { LottieSvg } from "@/components/lottie/lottie";
import { LoaderLottie } from "@/utils/loading-lottie";
import UpdateCompaignModal from "@/components/modals/update-tag";
import SearchBar from "@/components/search-bar/seach-bar";
import classNames from "classnames";
import Button from "@/components/button/button";
import PlusIcon from "@/icons/plus.svg";
import UploadIcon from "@/icons/upload-square.svg";
import CheckMarkIcon from "@/icons/checkmark.svg";
import EyeIcon from "@/icons/eye.svg";
import VerticalDotsIcon from "@/icons/threedots-vertical.svg";
import InfoCircleIcon from "@/icons/info-circle.svg";
import ClickDropdowns from "@/components/dropdown/click-dropdown";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import UploadMediaModal from "@/components/modals/upload-media";
import {
  MediaGallery,
  useMediaStore,
  useModalStore,
  useUserStore,
} from "../store";
import { toast } from "sonner";
import { formatFileSize, getFileType } from "@/utils/handlers";
import { handleErrorRequest } from "@/utils/error-handler";
import {
  createMediaGallery,
  deleteUserMedia,
  fetchMediaGallery,
  updateUserMedia,
} from "@/utils/api.service";
import { Skeleton } from "@/components/ui/skeleton";
import useClickOutside from "@/components/MultiChipInput/useClickOutside";
import VideoPreview from "@/components/video-preview";
import PlayIcon from "@/icons/play-icon.svg";
import NoSearchResult from "@/imgs/NoSearchResult.png";
import NoMediaImage from "@/imgs/nomedia.png";
import { toastError } from "@/utils/toasters";
import PageHead from "@/components/page-head";
import Head from "next/head";
import { Loader } from "@/utils/loading";

export interface Counts {
  draftsCount: Record<string, number>;
  failedCount: Record<string, number>;
  postsCount: Record<string, number>;
  scheduledCount: Record<string, number>;
}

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

export const allowedColors = [
  "#7C3AED",
  "#C026D3",
  "#DB2777",
  "#F43F5E",
  "#EA580C",
  "#F59E0B",
  "#EAB308",
  "#22C55E",
  "#06B6D4",
  "#374151",
  "#C4B5FD",
  "#F0ABFC",
  "#F9A8D4",
  "#FDA4AF",
  "#FDBA74",
  "#FDE68A",
  "#FEF08A",
  "#BBF7D0",
  "#A5F3FC",
  "#D1D5DB",
];

const MenuPopoverImage: FC<{
  onEditClick: () => void;
  onDeleteClick: () => void;
  onFocus: (focused: boolean) => void;
  loadingDelete?: boolean;
  disabled?: boolean;
  children: ReactNode;
  id: number | string;
  classNameTriggerButton: string;
}> = ({
  onEditClick,
  classNameTriggerButton,
  onDeleteClick,
  children,
  id,
  onFocus,
  loadingDelete,
  disabled,
}) => {
  return (
    <Popover key={id} onOpenChange={(open) => onFocus(open)}>
      <PopoverTrigger className={classNameTriggerButton}>
        {children}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={4}
        className={styles.popovercontent}
      >
        <button
          onClick={() => {
            onEditClick();
          }}
          disabled={!!disabled || loadingDelete}
        >
          Rename
        </button>
        <button
          onClick={() => onDeleteClick()}
          disabled={!!disabled || loadingDelete}
        >
          {loadingDelete ? "Removing.." : "Remove"}
        </button>
      </PopoverContent>
    </Popover>
  );
};

export const ImageContent: FC<{
  imageObject: MediaGallery;
  previewOnly?: boolean;
  classNamesStyle?: any;
  children?: ReactNode;
  onClick?: () => void;
}> = ({ imageObject, classNamesStyle, previewOnly, children, onClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [loadingImage, setLoadingImage] = useState(true);
  const [loadingDelete, setLoadingDelete] = useState<boolean>(false);
  const [loadingUpdate, setLoadingUpdate] = useState<boolean>(false);
  const { setUserGallery, setUpdateModal } = useMediaStore();

  useClickOutside(containerRef, (event) => {
    let _event = event as any;
    let innerText = _event?.target?.innerText ?? null;
    if (innerText !== "Remove" && innerText !== "Rename") {
      setFocused(false);
      setHover(false);
    }
  });

  const handleDeleteTag = async (id: string) => {
    try {
      setLoadingDelete(true);
      const deleteTag = await deleteUserMedia(id);
      setLoadingDelete(false);

      if (deleteTag) {
        let prevstate = useMediaStore.getState().mediagallery;

        if (prevstate) {
          setUserGallery(prevstate?.filter((tt) => tt.id !== id));
        }

        toast.success("Media has been deleted", {
          duration: 5000,
        });
      }
    } catch (e) {
      setLoadingDelete(false);
      toastError("Tags", handleErrorRequest(e));
    }
  };

  return (
    <div
      className={classNames(
        classNamesStyle ? classNamesStyle.imagecontent : styles.imagecontent,
        hover && (classNamesStyle ? classNamesStyle.active : styles.active)
      )}
      onMouseEnter={() => setHover(true)}
      ref={containerRef}
      onClick={() => onClick?.()}
      onMouseLeave={() => !focused && setHover(false)}
    >
      <Skeleton
        className={classNamesStyle ? classNamesStyle.skeleton : styles.skeleton}
        style={{ display: !loadingImage ? "none" : "block" }}
      />

      {imageObject.fileType.includes("video") ? (
        <>
          <VideoPreview
            videoSrc={imageObject.previewlink}
            isHovered={hover}
            onLoad={() => {
              setLoadingImage(false);
            }}
          />
          <PlayIcon
            className={(classNamesStyle ? classNamesStyle : styles)["playicon"]}
          />
        </>
      ) : (
        <Image
          className="object-cover"
          src={imageObject.previewlink}
          alt="Image"
          fill
          onLoad={() => {
            setLoadingImage(false);
          }}
          priority
          quality={75}
          style={{ display: loadingImage ? "none" : "block" }}
        />
      )}


      <div
        className={classNames(
          classNamesStyle ? classNamesStyle.overlay : styles.overlay
        )}
      >
        {(!previewOnly && (
          <>
            <MenuPopoverImage
              classNameTriggerButton={styles.buttondots}
              onEditClick={() => setUpdateModal(imageObject)}
              onFocus={(focused) => setFocused(focused)}
              onDeleteClick={() => handleDeleteTag(imageObject.id)}
              loadingDelete={loadingDelete}
              disabled={false}
              id={imageObject.id}
            >
              <HorizontalDots />
            </MenuPopoverImage>
            <button
              className={styles.buttoneye}
              onClick={() => {
                let mediaUrl = process.env.NEXT_PUBLIC_BASE;

                if (mediaUrl && !mediaUrl?.includes("localhost")) {
                  mediaUrl = `https://media.mykleo.ai/`;
                }

                window.open(
                  `${mediaUrl}${
                    imageObject.fileType.includes("video") ? "v" : "i"
                  }/${imageObject.id}`
                );
              }}
            >
              <EyeIcon />
            </button>
          </>
        )) ||
          null}
        {children}
      </div>
    </div>
  );
};

const MediaGalleryPage = () => {
  const inputHiddenRef = useRef<HTMLInputElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const { setShowModal, showUploadMediaModal, setShowExternalUpload } =
    useModalStore();
  const [nameInput, setNameInput] = useState<string>("");
  const [filterBy, setFilterBy] = useState<string>("all");
  const [uploadLoading, setUploadLoading] = useState<boolean>(false);
  const [cameFromUpload, setCFP] = useState<boolean>(false);
  const [resultUploaded, setResultUploaded] = useState<null | MediaGallery[]>(
    null
  );
  const [search, setSearch] = useState("");
  const {
    page,
    setPageState,
    setUserGallery,
    updateState,
    mediagallery,
    updateModal,
    isScrolledToBottom,
    setUpdateModal,
  } = useMediaStore();
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [loading, setLoading] = useState<boolean>(true);
  const { globalUser } = useUserStore();

  const fetchMedia = async (skip: boolean = false) => {
    try {
      // if (page.lastSearch && page.lastSearch === search) {
      //   return;
      // }

      const result = await fetchMediaGallery(
        page.index,
        page.size,
        filterBy,
        skip ? "" : debouncedSearch
      );

      if (result && result.totalCount === 0x0 && result.totalPages === 0x1) {
        setUserGallery([]);
      }

      if (
        !skip &&
        ((filterBy && filterBy !== "all") ||
          (debouncedSearch.length && Array.isArray(result?.mediagallery)))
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
      toastError("Fetch Media", handleErrorRequest(e));
    }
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

      // if (resultUploaded) {
      //   setResultUploaded(null);
      //   let prevstate = useMediaStore.getState().mediagallery;
      //   setUserGallery([resultUploaded, ...(prevstate ?? [])]);
      // }

      setShowModal("showUploadMediaModal", null);
      updateState("updateModal", null);

      let prev = useMediaStore.getState().mediagallery;

      if (prev) {
        setUserGallery(
          prev?.map((tt) =>
            tt.id === updateModal.id ? { ...tt, name: nameInput } : tt
          )
        );
      }

      toast.success("Media has been updated", {
        duration: 5000,
      });
    } catch (e) {
      setUploadLoading(false);
      console.log(e);
      toastError("Tags", handleErrorRequest(e));
    }
  };

  const handleUploadChange = async (event: ChangeEvent<HTMLInputElement>) => {
    // const selectedFile = event.target.files?.[0x0];
    // event.target.value = "";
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
          // 3gb
          const maxSize = 3 * 1024 * 1024* 1024;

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
              "Media size exceeds 3 GB. Please upload a smaller file."
            );
            return;
          }

          let name = generateDefaultName(selectedFile);
          console.log("NEW NAME", name);
          setNameInput(name);
          setResultUploaded(null);
          setShowModal("showUploadMediaModal", selectedFile);
          console.log(name);

          toUpload[name] = selectedFile;

          // handleUpload(name, selectedFile);
        }
      }
    }

    setUploadLoading(true);

    await Promise.all(
      Object.entries(toUpload).map(([name, file]) => {
        return handleUpload(name, file);
      })
    );

    setUploadLoading(false);

    toast.success(
      Object.keys(toUpload).length > 1
        ? "Media files uploaded successfully."
        : "Media uploaded successfully."
    );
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
        // toast.success("Media uploaded successfully");
        setResultUploaded((p) => [result?.content, ...(p ?? [])]);
      }
    } catch (e) {
      console.log(e);
      toastError("Upload Media", handleErrorRequest(e));
    }
  };

  const uid = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  const generateDefaultName = (file: File) => {
    if (!file) return "";
    return `${file.name.replace(/\..*/g, "").slice(0x0, 18)}-${uid()}`;
  };

  const hasMorefacts = (_page: number, limit: number, total: number) => {
    const startIndex = (_page - 1) * limit + 1;
    return total === 0 || startIndex < total - 1;
  };

  useEffect(() => {
    setLoading(true);
    page.index !== 0x0 && setPageState({ index: 0x0 });
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 1000);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  useEffect(() => {
    fetchMedia();
  }, [page.index, debouncedSearch, filterBy]);

  useEffect(() => {
    if (updateModal) {
      setNameInput(updateModal.name);
      setShowModal("showUploadMediaModal", true);
    }
  }, [updateModal]);

  useEffect(() => {
    const handleScroll = () => {
      let statetags = useMediaStore.getState();
      let prevTags = statetags.mediagallery;

      if (pageRef.current && prevTags !== null) {
        const { scrollTop, scrollHeight, clientHeight } = pageRef.current;
        let result = scrollTop + clientHeight >= scrollHeight;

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
    };
    const scrollableElement = pageRef.current;

    scrollableElement?.addEventListener("scroll", handleScroll);
    return () => {
      scrollableElement?.removeEventListener("scroll", handleScroll);
    };
  }, [pageRef]);

  useEffect(() => {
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
  }, []);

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
  }, [pageRef, mediagallery]);

  useEffect(() => {
    setLoading(true);
    setUserGallery?.([]);
    fetchMedia(true);
  }, [globalUser?.primaryOrganization]);

  return (
    <>
      <Head>
        <title>Kleo | Media Gallery</title>
      </Head>
      <div className={styles.mediaPage}>
        <input
          ref={inputHiddenRef}
          type="file"
          accept="image/png, image/jpg, image/jpeg, video/mp4, video/mov"
          onChange={handleUploadChange}
          multiple
          style={{ position: "absolute", opacity: "0", width: "0" }}
        />
        <UploadMediaModal
          classNameOverlay={styles.overlayModal}
          className={styles.modal}
          onCloseModalCallback={() => {
            if (updateModal && !uploadLoading) {
              setShowModal("showUploadMediaModal", false);

              setTimeout(() => {
                setUpdateModal(null);
                setCFP(false);
              }, 1000);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !uploadLoading) {
              if (updateModal) {
                handleUpdateMedia();
              } else {
                if (resultUploaded) {
                  setShowModal("showUploadMediaModal", null);
                  setResultUploaded(null);
                  let prevstate = useMediaStore.getState().mediagallery;
                  setUserGallery([...resultUploaded, ...(prevstate ?? [])]);
                }
              }
            }
          }}
        >
          <h2>
            {updateModal && !cameFromUpload ? "Update" : "Uploading"} media
          </h2>
          {/* <div className={styles.inputForm}>
            <input
              type="text"
              placeholder="Enter File Name"
              value={nameInput}
              disabled={uploadLoading}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (resultUploaded && e.target.value !== resultUploaded.name) {
                  setCFP(true);
                  setUpdateModal({ ...resultUploaded, name: e.target.value });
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
                  className={classNames(styles.loadingAnimation, styles.active)}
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
          <p style={{ color: "#6B7280", width: "100%", margin: "16px 0" }}>
            Wait until the media finished uploading to continue
          </p>

          <div className={styles.buttons}>
            <button
              style={{
                position: "relative",
                minWidth: "80px",
                minHeight: "36px",
              }}
              onClick={() => {
                if (updateModal) {
                  handleUpdateMedia();
                } else {
                  if (resultUploaded) {
                    setShowModal("showUploadMediaModal", null);
                    setResultUploaded(null);
                    let prevstate = useMediaStore.getState().mediagallery;
                    setUserGallery([...resultUploaded, ...(prevstate ?? [])]);
                  }
                }
              }}
              disabled={uploadLoading}
            >
              {uploadLoading ? <Loader /> : <span>Done</span>}
            </button>
          </div>
        </UploadMediaModal>

        <SearchBar
          onSearch={(value: string) => {
            setSearch(value);
            filterBy !== "all" && setFilterBy("all");
          }}
          placeholder="Search for media by name"
        />

        <div className={classNames(styles.pagecontent)} ref={pageRef}>
          <div className={styles.content}>
            <div className={styles.divider}>
              <div className={styles.left}>
                <h2>Media Gallery</h2>
                <Tooltip delayDuration={10}>
                  <TooltipTrigger>
                    <InfoCircleIcon />
                  </TooltipTrigger>
                  <TooltipContent
                    className={classNames(
                      "tooltip",
                      styles.disclaimerTooltipContent
                    )}
                    sideOffset={6}
                    side="top"
                    align="center"
                  >
                    PNG, JPG, WEBP, MP4, MOV or AVI up to 3 GB
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className={styles.right}>
                <ClickDropdowns
                  // disabled={!mediagallery || !mediagallery.length}
                  currentValue={
                    filters.find((l) => l.value === filterBy)?.label ??
                    "All Media"
                  }
                  buttonClassName={styles.buttonDropdownStyle}
                  buttonContainerClassName={styles.containerDropdown}
                  actionClassName={styles.actionStyle}
                  availableValues={filters.map((l) => l.label)}
                  handleSelect={() => {}}
                  handleSelectIndex={(index) => {
                    if (filters[index].value !== filterBy) {
                      setPageState({ index: 0x0 });
                      setLoading(true);
                      setFilterBy(filters[index].value);
                    }
                  }}
                />
                <Button
                  className={classNames(styles.newBtn, styles.ll)}
                  icon={UploadIcon}
                  variant="default"
                  // disabled={loading}
                  onClick={() => inputHiddenRef?.current?.click()}
                >
                  <span>Upload Media</span>
                </Button>
              </div>
            </div>

            <div
              className={classNames(
                styles.container,
                !loading &&
                  (!mediagallery || !mediagallery.length) &&
                  styles.noresultfound
              )}
            >
              {loading || (mediagallery && mediagallery.length) ? (
                !loading && mediagallery && mediagallery.length ? (
                  mediagallery?.map((image) => (
                    <ImageContent imageObject={image} key={image.id} />
                  ))
                ) : (
                  new Array(10)
                    .fill(null)
                    .map((_, i) => (
                      <Skeleton className={styles.skeleton} key={i} />
                    ))
                )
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
                    It’s empty now, but your best uploads are just a click away
                  </p>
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
        </div>
      </div>
    </>
  );
};

MediaGalleryPage.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default MediaGalleryPage;
