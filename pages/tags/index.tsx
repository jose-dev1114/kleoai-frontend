import { FC, MouseEvent, ReactNode, useEffect, useRef, useState } from "react";
import Layout from "../../components/layout/layout";
import Button from "@/components/button/button";
import { useModalStore, useTagsStore, useUserStore } from "../../store";
import styles from "@/components/routes/tags/tags.module.scss";
import {
  createCheckoutSession,
  createUserTag,
  deleteUserTag,
  fetchUserTags,
  updateUserTag,
} from "@/utils/api.service";
import { toast } from "sonner";
import classNames from "classnames";
import HorizontalDots from "@/icons/post-cards/horizontal-dots.svg";
import CrossSvg from "@/icons/cross.svg";
import LottieJson from "@/lottie/spinner-lottie.json";
import LottieLoadingJson from "@/lottie/loading-lottie.json";
import PlusIcon from "@/icons/plus.svg";
import {
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  Table,
} from "@/components/ui/table";
import { handleErrorRequest } from "@/utils/error-handler";
import { Skeleton } from "@/components/ui/skeleton";
import CreateTagModal from "@/components/modals/create-tag";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { PopoverTrigger } from "@radix-ui/react-popover";
import { LottieSvg } from "@/components/lottie/lottie";
import { LoaderLottie } from "@/utils/loading-lottie";
import UpdateTagModal from "@/components/modals/update-tag";
import SearchBar from "@/components/search-bar/seach-bar";
import Image from "next/image";
import { toastError, toastSuccess } from "@/utils/toasters";
import NoSearchResult from "@/imgs/NoSearchResult.png";
import NoTagsImage from "@/imgs/notags.png";
import { useRouter } from "next/navigation";
import TagModal from "./component/TagModal";
import useTagModals from "./hooks/useTagModals";
import PageHead from "@/components/page-head";

export interface Counts {
  draftsCount: Record<string, number>;
  failedCount: Record<string, number>;
  postsCount: Record<string, number>;
  scheduledCount: Record<string, number>;
}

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

export const MenuPopover: FC<{
  onEditClick: () => void;
  onDeleteClick: () => void;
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
  loadingDelete,
  disabled,
}) => {
  return (
    <Popover key={id}>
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
          Edit Tag
        </button>
        <button
          onClick={() => onDeleteClick()}
          disabled={!!disabled || loadingDelete}
        >
          {loadingDelete ? "Deleting..." : "Delete"}
        </button>
      </PopoverContent>
    </Popover>
  );
};

const TagsPage = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [counts, setCounts] = useState<Counts>({
    draftsCount: {},
    failedCount: {},
    postsCount: {},
    scheduledCount: {},
  });
  const pageRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [tagInput, setTagInput] = useState("");
  const { globalUser } = useUserStore();

  const [selectedColor, setSelectedColor] = useState<string>("#7C3AED");
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingCreate, setLoadingCreate] = useState<boolean>(false);
  const [loadingDelete, setLoadingDelete] = useState<boolean>(false);
  const [loadingUpdate, setLoadingUpdate] = useState<boolean>(false);
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  const {
    tags,
    setUserTags,
    page,
    setPageState,
    isScrolledToBottom,
    updateState,
  } = useTagsStore();

  const fetchTags = async (skip: boolean = false) => {
    try {
      if (
        !skip &&
        search.length &&
        page.lastSearch &&
        page.lastSearch === search
      ) {
        return;
      }

      const result = await fetchUserTags(
        page.index,
        page.size,
        skip ? "" : debouncedSearch
      );

      if (result?.counts) {
        setCounts((l) => ({
          ...l,
          draftsCount: { ...l.draftsCount, ...result?.counts.draftsCount },
          failedCount: { ...l.failedCount, ...result?.counts.failedCount },
          postsCount: { ...l.postsCount, ...result?.counts.postsCount },
          scheduledCount: {
            ...l.scheduledCount,
            ...result?.counts.scheduledCount,
          },
        }));
      }

      if (result.totalCount === 0x0 && result.totalPages === 0x1) {
        setUserTags([]);
      } else {
        if (!skip && debouncedSearch.length && Array.isArray(result?.tags)) {
          setPageState({ lastSearch: debouncedSearch, index: 0x0 });
          setUserTags(result?.tags);
        } else if (result?.tags) {
          let prevTags = useTagsStore.getState().tags;
          let ids = (prevTags ?? []).map((l) => l.id);
          let filtered = [
            ...(prevTags ?? []),
            ...(result?.tags ?? []).filter((l) => !ids.includes(l.id)),
          ];

          setUserTags(filtered);
        }
      }

      updateState("isScrolledToBottom", false);
      updateState("tagsCount", result.totalCount);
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
      toastError("Tags", handleErrorRequest(e));
    }
  };

  const handleDeleteTag = async (id: string) => {
    try {
      setLoadingDelete(true);
      const deleteTag = await deleteUserTag(id);
      setLoadingDelete(false);

      if (deleteTag) {
        let prevTags = useTagsStore.getState().tags;

        if (prevTags) {
          setUserTags(prevTags?.filter((tt) => tt.id !== id));
        } else {
          fetchTags().then(console.log).catch(console.log);
        }
        toastSuccess("Tag deleted", "The tag was deleted successfully");
      }
    } catch (e) {
      setLoadingDelete(false);
      toastError("Tags", handleErrorRequest(e));
    }
  };

  // const handleCreateTag = async () => {
  //   try {
  //     if (!tagInput || tagInput.length > 38) {
  //       return;
  //     }

  //     setLoadingCreate(true);

  //     const userCreated = await createUserTag(tagInput, selectedColor);

  //     search.length && setSearch("");

  //     let prevTags = useTagsStore.getState().tags;

  //     setCounts((l) => ({
  //       ...l,
  //       draftsCount: { ...l.draftsCount, [userCreated.id]: 0x0 },
  //       failedCount: { ...l.failedCount, [userCreated.id]: 0x0 },
  //       postsCount: { ...l.postsCount, [userCreated.id]: 0x0 },
  //       scheduledCount: {
  //         ...l.scheduledCount,
  //         [userCreated.id]: 0x0,
  //       },
  //     }));
  //     setUserTags([userCreated, ...(prevTags ?? [])]);
  //     setLoadingCreate(false);
  //     setShowModal("showCreateTagModal", false);
  //     toast.success("Tag has been created", {
  //       duration: 5000,
  //     });
  //   } catch (e) {
  //     setLoadingCreate(false);
  //     console.log(e);
  //     toast.error(handleErrorRequest(e), {
  //       duration: 5000,
  //     });
  //   }
  // };

  const handleUpdateTag = async () => {
    try {
      if (!tagInput || tagInput.length > 38) {
        return;
      }

      if (!showUpdateTagModal) {
        return;
      }

      setLoadingUpdate(true);

      await updateUserTag(showUpdateTagModal, tagInput, selectedColor);
      setLoadingUpdate(false);

      let prevTags = useTagsStore.getState().tags;

      if (prevTags) {
        setUserTags(
          prevTags?.map((tt) =>
            tt.id === showUpdateTagModal
              ? { ...tt, color: selectedColor, name: tagInput }
              : tt
          )
        );
      } else {
        fetchTags().then(console.log).catch(console.log);
      }

      toast.success("Tag has been updated", {
        duration: 5000,
      });
    } catch (e) {
      setLoadingUpdate(false);
      console.log(e);
      toastError("Tags", handleErrorRequest(e));
    }
  };

  const hasMorefacts = (_page: number, limit: number, total: number) => {
    const startIndex = (_page - 1) * limit + 1;
    return total === 0 || startIndex < total - 1;
  };

  const handleKeyDown = (event: any) => {
    if (event.ctrlKey && event.key === "z") {
      event.preventDefault();
    }
  };

  useEffect(() => {
    const inputElement = inputRef.current;
    inputElement?.addEventListener("keydown", handleKeyDown);
    return () => {
      inputElement?.removeEventListener("keydown", handleKeyDown);
    };
  }, [inputRef.current]);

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
    fetchTags();
  }, [page.index, debouncedSearch]);

  // useEffect(() => {
  //   setLoading(true);
  //   setUserTags?.([]);
  //   fetchTags(true);
  // }, [globalUser?.primaryOrganization]);

  useEffect(() => {
    const handleScroll = () => {
      let statetags = useTagsStore.getState();
      let prevTags = statetags.tags;

      if (pageRef.current && prevTags !== null) {
        const { scrollTop, scrollHeight, clientHeight } = pageRef.current;
        let result = scrollTop + clientHeight >= scrollHeight;

        if (
          statetags.tags &&
          result &&
          hasMorefacts(
            statetags.page.index,
            statetags.page.size,
            statetags.page.total
          ) &&
          (statetags.tagsCount === 0x0 ||
            statetags.tags.length !== statetags.tagsCount) &&
          !statetags.isScrolledToBottom
        ) {
          console.log("Increase page:", statetags.page.index + 1);
          updateState("isScrolledToBottom", true);
          setPageState({ index: statetags.page.index + 1 });
        }
      }
    };
    const scrollableElement = pageRef.current;
    console.log(
      scrollableElement?.scrollHeight,
      scrollableElement?.clientHeight
    );

    scrollableElement?.addEventListener("scroll", handleScroll);
    return () => {
      scrollableElement?.removeEventListener("scroll", handleScroll);
    };
  }, [pageRef]);

  useEffect(() => {
    const scrollableElement = pageRef.current;
    let statetags = useTagsStore.getState();

    if (
      statetags.tagsCount !== 0x0 &&
      tags &&
      tags.length === statetags.tagsCount &&
      statetags.isScrolledToBottom
    ) {
      updateState("isScrolledToBottom", false);
    }

    if (
      !search.length &&
      scrollableElement &&
      scrollableElement?.scrollHeight === scrollableElement?.clientHeight &&
      tags?.length &&
      statetags.page.total !== 0x0 &&
      statetags.page.total - 0x1 > statetags.page.index
    ) {
      console.log("Fill content page:", statetags.page.index + 1);
      setPageState({ index: statetags.page.index + 0x1 });
    }
  }, [pageRef, tags]);

  const LoadingButton = () => {
    return (
      <LottieSvg
        className={styles.loadingButton}
        color="white"
        autoPlay
        loop
        trigger
        lottieJson={LottieLoadingJson}
      />
    );
  };
  const {
    showCreateTagModal,
    closeCreate,
    createTag,
    createLoading,
    openCreate,
    closeUpdate,
    openUpdate,
    showUpdateTagModal,
    updateLoading,
    updateTag,
    updateTagData,
  } = useTagModals();
  return (
    <>
      <div className={styles.tagsPage}>
        <TagModal
          mode="create"
          visible={showCreateTagModal}
          onClose={closeCreate}
          onSubmit={createTag}
          defaultName=""
          defaultColor="#7C3AED"
          loading={createLoading}
        />

        <TagModal
          mode="edit"
          visible={!!showUpdateTagModal}
          onClose={closeUpdate}
          onSubmit={updateTag}
          defaultName={updateTagData?.name || ""}
          defaultColor={updateTagData?.color || "#7C3AED"}
          loading={updateLoading}
        />
        <UpdateTagModal
          classNameOverlay={styles.overlayModal}
          className={styles.tagmodal}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleUpdateTag();
          }}
        >
          <div className={styles.divider}>
            <h5>Edit Tag</h5>
            <button className={styles.closebutton} onClick={closeUpdate}>
              <CrossSvg />
            </button>
          </div>
          <input
            type="text"
            placeholder="Tag name"
            autoFocus
            defaultValue={
              tags?.find((t) => t.id === showUpdateTagModal)?.name ?? undefined
            }
            maxLength={38}
            onChange={(e) => setTagInput(e.target.value.trim())}
          />
          <div className={styles.colors}>
            {allowedColors.map((color, i) => (
              <div
                className={classNames(
                  styles.color,
                  color === selectedColor && styles.active
                )}
                onClick={() => !loadingUpdate && setSelectedColor(color)}
                style={{ background: color }}
                key={i}
              ></div>
            ))}
          </div>
          <button
            className={styles.submit}
            disabled={
              loadingUpdate ||
              !tagInput.length ||
              tagInput.length > 38 ||
              (tags?.find((t) => t.id === showUpdateTagModal)?.name ===
                tagInput &&
                selectedColor ===
                  tags?.find((t) => t.id === showUpdateTagModal)?.color)
            }
            onClick={() => handleUpdateTag()}
          >
            {loadingUpdate ? <LoadingButton /> : "Update Tag"}
          </button>
        </UpdateTagModal>

        <SearchBar
          onSearch={(value: string) => {
            setLoading(true);
            page.lastSearch.length && setPageState({ lastSearch: "" });
            setSearch(value);
          }}
          placeholder="Search for a Tag"
        />

        <div className={classNames(styles.pagecontent)} ref={pageRef}>
          <div className={styles.content}>
            <div className={styles.divider}>
              <h2>Tags</h2>
              <Button
                className={styles.newBtn}
                icon={PlusIcon}
                variant="default"
                disabled={loading}
                onClick={() => {
                  setTagInput("");
                  setSelectedColor("#7C3AED");
                  openCreate();
                }}
              >
                <span>Create Tag</span>
              </Button>
            </div>

            {loading || tags !== null ? (
              loading || (tags && tags.length) ? (
                <>
                  <div className={styles.tablecontainer}>
                    <Table className={styles.table}>
                      <TableHeader className={styles.head}>
                        <TableRow className={styles.row}>
                          <TableHead className={styles.firstColm}>
                            Name
                          </TableHead>
                          <TableHead>Draft</TableHead>
                          <TableHead>Scheduled</TableHead>
                          <TableHead>Posted</TableHead>
                          <TableHead>Failed</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className={styles.body}>
                        {loading
                          ? new Array(5).fill(null).map((_, i) => (
                              <TableRow
                                className={classNames(
                                  styles.row,
                                  styles.loading
                                )}
                                key={i}
                              >
                                <TableCell>
                                  <div className={styles.flexy}>
                                    <Skeleton className="h-4 w-[280px]" />
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Skeleton className="h-4 w-4" />
                                </TableCell>
                                <TableCell>
                                  <Skeleton className="h-4 w-4" />
                                </TableCell>
                                <TableCell>
                                  <Skeleton className="h-4 w-4" />
                                </TableCell>
                                <TableCell>
                                  <Skeleton className="h-4 w-4" />
                                </TableCell>
                                <TableCell></TableCell>
                              </TableRow>
                            ))
                          : tags
                              ?.sort(
                                (a, b) =>
                                  new Date(b.createdAt).getTime() -
                                  new Date(a.createdAt).getTime()
                              )
                              .map((tag, i) => (
                                <TableRow className={styles.row} key={tag.id}>
                                  <TableCell>
                                    <div className={styles.flexy}>
                                      <div
                                        className={styles.color}
                                        style={{ background: tag.color }}
                                      ></div>
                                      <span>{tag.name}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    {counts.draftsCount?.[tag.id] ?? "--"}
                                  </TableCell>
                                  <TableCell>
                                    {counts.scheduledCount?.[tag.id] ?? "--"}
                                  </TableCell>
                                  <TableCell>
                                    {counts.postsCount?.[tag.id] ?? "--"}
                                  </TableCell>
                                  <TableCell>
                                    {counts.failedCount?.[tag.id] ?? "--"}
                                  </TableCell>
                                  <TableCell>
                                    <MenuPopover
                                      classNameTriggerButton={styles.openpopup}
                                      onEditClick={() => {
                                        setTagInput(tag.name);
                                        setSelectedColor(tag.color);
                                        openUpdate(tag.id);
                                      }}
                                      onDeleteClick={() =>
                                        handleDeleteTag(tag.id)
                                      }
                                      loadingDelete={loadingDelete}
                                      disabled={
                                        loadingUpdate ||
                                        loadingCreate ||
                                        loadingDelete ||
                                        !tags.find((l) => l.id === tag.id)
                                      }
                                      id={tag.id}
                                    >
                                      <HorizontalDots />
                                    </MenuPopover>
                                  </TableCell>
                                </TableRow>
                              ))}
                      </TableBody>
                    </Table>
                  </div>
                  <LottieSvg
                    lottieJson={LottieJson}
                    style={{ background: "transparent" }}
                    loop
                    autoPlay
                    className={classNames(
                      styles.loadingAnimation,
                      isScrolledToBottom &&
                        (page.total === 0x0 ||
                          page.total - 0x1 >= page.index) &&
                        styles.active
                    )}
                    color={"#F723F7"}
                    trigger={true}
                  />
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
                  <h3>No results found</h3>
                  <p>We couldn’t find a Tag with that name</p>
                </div>
              ) : (
                <div className={styles.noresult}>
                  <div className={styles.emptywrapper}>
                    <Image
                      src={NoTagsImage}
                      alt="No result"
                      width={205}
                      height={205}
                    />
                  </div>
                  <h3>You have no Tags</h3>
                  <p>Create a Tag to categorize your content</p>
                </div>
              )
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
};

TagsPage.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default TagsPage;
