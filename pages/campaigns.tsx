import { FC, MouseEvent, ReactNode, useEffect, useRef, useState } from "react";
import Layout from "../components/layout/layout";
import Button from "@/components/button/button";
import { useModalStore, useCompaignStore, useUserStore } from "../store";
import styles from "@/components/routes/tags/tags.module.scss";
import Image from "next/image";
import {
  createCheckoutSession,
  createUserCompaign,
  deleteUserCompaign,
  fetchUserCompaigns,
  updateUserCompaign,
} from "@/utils/api.service";
import { toast } from "sonner";
import { useRouter } from "next/router";
import { Checkbox } from "@/components/ui/checkbox";
import SearchIcon from "@/icons/search.svg";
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
  TableFooter,
  Table,
  TableCaption,
} from "@/components/ui/table";
import { handleErrorRequest } from "@/utils/error-handler";
import { Skeleton } from "@/components/ui/skeleton";
import CreateCompaignModal from "@/components/modals/create-tag";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { PopoverTrigger } from "@radix-ui/react-popover";
import { LottieSvg } from "@/components/lottie/lottie";
import { LoaderLottie } from "@/utils/loading-lottie";
import UpdateCompaignModal from "@/components/modals/update-tag";
import SearchBar from "@/components/search-bar/seach-bar";
import NoSearchResult from "@/imgs/NoSearchResult.png";
import NoCampaigns from "@/imgs/nocompaigns.png";
import { toastError } from "@/utils/toasters";
import PageHead from '@/components/page-head';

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
          Edit Campaign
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

const CampaignPage = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [counts, setCounts] = useState<Counts>({
    draftsCount: {},
    failedCount: {},
    postsCount: {},
    scheduledCount: {},
  });
  const pageRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [tagInput, setCompaignInput] = useState("");
  const { setShowModal, showUpdateCompaignModal, showCreateCompaignModal } =
    useModalStore((state) => state);
  const [selectedColor, setSelectedColor] = useState<string>("#7C3AED");
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingCreate, setLoadingCreate] = useState<boolean>(false);
  const [loadingDelete, setLoadingDelete] = useState<boolean>(false);
  const [loadingUpdate, setLoadingUpdate] = useState<boolean>(false);
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  const {
    compaigns,
    setUserCompaigns,
    page,
    setPageState,
    isScrolledToBottom,
    updateState,
  } = useCompaignStore();
  const { globalUser } = useUserStore();

  const fetchcompaigns = async (skip: boolean = false) => {
    try {
      if (
        !skip &&
        search.length &&
        page.lastSearch &&
        page.lastSearch === search
      ) {
        return;
      }

      const result = await fetchUserCompaigns(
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
        setUserCompaigns([]);
      } else {
        if (
          !skip &&
          debouncedSearch.length &&
          Array.isArray(result?.campaigns)
        ) {
          setPageState({ lastSearch: debouncedSearch, index: 0x0 });
          setUserCompaigns(result?.campaigns);
        } else if (result?.campaigns) {
          let prevcompaigns = useCompaignStore.getState().compaigns;
          let ids = (prevcompaigns ?? []).map((l) => l.id);
          let filtered = [
            ...(prevcompaigns ?? []),
            ...(result?.campaigns ?? []).filter((l) => !ids.includes(l.id)),
          ];

          setUserCompaigns(filtered);
        }
      }

      updateState("isScrolledToBottom", false);
      updateState("compaignCount", result.totalCount);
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
      toastError("Load Campaigns", handleErrorRequest(e));
    }
  };

  const handleDeleteCompaign = async (id: string) => {
    try {
      setLoadingDelete(true);
      const deleteCompaign = await deleteUserCompaign(id);
      setLoadingDelete(false);

      if (deleteCompaign) {
        let prevcompaigns = useCompaignStore.getState().compaigns;

        if (prevcompaigns) {
          setUserCompaigns(prevcompaigns?.filter((tt) => tt.id !== id));
        } else {
          fetchcompaigns().then(console.log).catch(console.log);
        }
        toast.success("Campaign has been deleted", {
          duration: 5000,
        });
      }
    } catch (e) {
      setLoadingDelete(false);
      toastError("Campaign", handleErrorRequest(e));
    }
  };

  const handleCreateCompaign = async () => {
    try {
      if (!tagInput || tagInput.length > 38) {
        return;
      }

      setLoadingCreate(true);

      const userCreated = await createUserCompaign(tagInput, selectedColor);

      search.length && setSearch("");

      let prevcompaigns = useCompaignStore.getState().compaigns;

      setCounts((l) => ({
        ...l,
        draftsCount: { ...l.draftsCount, [userCreated.id]: 0x0 },
        failedCount: { ...l.failedCount, [userCreated.id]: 0x0 },
        postsCount: { ...l.postsCount, [userCreated.id]: 0x0 },
        scheduledCount: {
          ...l.scheduledCount,
          [userCreated.id]: 0x0,
        },
      }));
      setUserCompaigns([userCreated, ...(prevcompaigns ?? [])]);
      setLoadingCreate(false);
      setShowModal("showCreateCompaignModal", false);
      toast.success("Campaign has been created", {
        duration: 5000,
      });
    } catch (e) {
      setLoadingCreate(false);
      console.log(e);
      toastError("Campaign", handleErrorRequest(e))
    }
  };

  const handleUpdateCompaign = async () => {
    try {
      if (!tagInput || tagInput.length > 38) {
        return;
      }

      if (!showUpdateCompaignModal) {
        return;
      }

      setLoadingUpdate(true);

      await updateUserCompaign(
        showUpdateCompaignModal,
        tagInput,
        selectedColor
      );
      setLoadingUpdate(false);
      setShowModal("showUpdateCompaignModal", null);

      let prevcompaigns = useCompaignStore.getState().compaigns;

      if (prevcompaigns) {
        setUserCompaigns(
          prevcompaigns?.map((tt) =>
            tt.id === showUpdateCompaignModal
              ? { ...tt, color: selectedColor, name: tagInput }
              : tt
          )
        );
      } else {
        fetchcompaigns().then(console.log).catch(console.log);
      }

      toast.success("Campaign has been updated", {
        duration: 5000,
      });
    } catch (e) {
      setLoadingUpdate(false);
      console.log(e);
      toastError("Campaign", handleErrorRequest(e))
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
    fetchcompaigns();
  }, [page.index, debouncedSearch]);

  // useEffect(() => {
  //   setLoading(true);
  //   setUserCompaigns?.(null);
  //   fetchcompaigns(true);
  // }, [globalUser?.primaryOrganization]);

  useEffect(() => {
    const handleScroll = () => {
      let statecompaigns = useCompaignStore.getState();
      let prevcompaigns = statecompaigns.compaigns;

      if (pageRef.current && prevcompaigns !== null) {
        const { scrollTop, scrollHeight, clientHeight } = pageRef.current;
        let result = scrollTop + clientHeight >= scrollHeight;

        if (
          statecompaigns.compaigns &&
          result &&
          hasMorefacts(
            statecompaigns.page.index,
            statecompaigns.page.size,
            statecompaigns.page.total
          ) &&
          (statecompaigns.compaignCount === 0x0 ||
            statecompaigns.compaigns.length !== statecompaigns.compaignCount) &&
          !statecompaigns.isScrolledToBottom
        ) {
          console.log("Increase page:", statecompaigns.page.index + 1);
          updateState("isScrolledToBottom", true);
          setPageState({ index: statecompaigns.page.index + 1 });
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
    let statecompaigns = useCompaignStore.getState();

    if (
      statecompaigns.compaignCount !== 0x0 &&
      compaigns &&
      compaigns.length === statecompaigns.compaignCount &&
      statecompaigns.isScrolledToBottom
    ) {
      updateState("isScrolledToBottom", false);
    }

    if (
      !search.length &&
      scrollableElement &&
      scrollableElement?.scrollHeight === scrollableElement?.clientHeight &&
      compaigns?.length &&
      statecompaigns.page.total !== 0x0 &&
      statecompaigns.page.total - 0x1 > statecompaigns.page.index
    ) {
      console.log("Fill content page:", statecompaigns.page.index + 1);
      setPageState({ index: statecompaigns.page.index + 0x1 });
    }
  }, [pageRef, compaigns]);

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

  return (
    <>
      <div className={styles.tagsPage}>
        <CreateCompaignModal
          classNameOverlay={styles.overlayModal}
          className={styles.tagmodal}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleCreateCompaign();
          }}
        >
          <div className={styles.divider}>
            <h5>New Campaign</h5>
            <button
              className={styles.closebutton}
              onClick={() => setShowModal("showCreateCompaignModal", false)}
            >
              <CrossSvg />
            </button>
          </div>
          <input
            type="text"
            placeholder="Campaign name"
            autoFocus
            maxLength={38}
            onChange={(e) => setCompaignInput(e.target.value.trim())}
          />
          <div className={styles.colors}>
            {allowedColors.map((color, i) => (
              <div
                className={classNames(
                  styles.color,
                  color === selectedColor && styles.active
                )}
                onClick={() => !loadingCreate && setSelectedColor(color)}
                style={{ background: color }}
                key={i}
              ></div>
            ))}
          </div>
          <button
            className={styles.submit}
            disabled={loadingCreate || !tagInput.length || tagInput.length > 38}
            onClick={() => handleCreateCompaign()}
          >
            {loadingCreate ? <LoadingButton /> : "Create Campaign"}
          </button>
        </CreateCompaignModal>
        <UpdateCompaignModal
          classNameOverlay={styles.overlayModal}
          className={styles.tagmodal}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleUpdateCompaign();
          }}
        >
          <div className={styles.divider}>
            <h5>Edit Campaign</h5>
            <button
              className={styles.closebutton}
              onClick={() => setShowModal("showUpdateCompaignModal", null)}
            >
              <CrossSvg />
            </button>
          </div>
          <input
            type="text"
            placeholder="Campaign name"
            autoFocus
            defaultValue={
              compaigns?.find((t) => t.id === showUpdateCompaignModal)?.name ??
              undefined
            }
            maxLength={38}
            onChange={(e) => setCompaignInput(e.target.value.trim())}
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
              (compaigns?.find((t) => t.id === showUpdateCompaignModal)?.name ===
                tagInput &&
                selectedColor ===
                  compaigns?.find((t) => t.id === showUpdateCompaignModal)?.color)
            }
            onClick={() => handleUpdateCompaign()}
          >
            {loadingUpdate ? <LoadingButton /> : "Update Campaign"}
          </button>
        </UpdateCompaignModal>

        <SearchBar
          onSearch={(value: string) => {
            setLoading(true);
            page.lastSearch.length && setPageState({ lastSearch: "" });
            setSearch(value);
          }}
          placeholder="Search for a Campaign"
        />

        <div className={classNames(styles.pagecontent)} ref={pageRef}>
          <div className={styles.content}>
            <div className={styles.divider}>
              <h2>Campaigns</h2>
              <Button
                className={classNames(styles.newBtn, styles.ll)}
                icon={PlusIcon}
                variant="default"
                disabled={loading}
                onClick={() => {
                  setCompaignInput("");
                  setSelectedColor("#7C3AED");
                  setShowModal("showCreateCompaignModal", true);
                }}
              >
                <span>Create Campaign</span>
              </Button>
            </div>

            {loading || compaigns !== null ? (
              loading || (compaigns && compaigns.length) ? (
                <>
                  <div className={styles.tablecontainer}>
                    <Table className={styles.table}>
                      <TableHeader className={styles.head}>
                        <TableRow className={styles.row}>
                          <TableHead className={styles.firstColm}>Name</TableHead>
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
                                className={classNames(styles.row, styles.loading)}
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
                          : compaigns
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
                                        setCompaignInput(tag.name);
                                        setSelectedColor(tag.color);
                                        setShowModal(
                                          "showUpdateCompaignModal",
                                          tag.id
                                        );
                                      }}
                                      onDeleteClick={() =>
                                        handleDeleteCompaign(tag.id)
                                      }
                                      loadingDelete={loadingDelete}
                                      disabled={
                                        loadingUpdate ||
                                        loadingCreate ||
                                        loadingDelete ||
                                        !compaigns.find((l) => l.id === tag.id)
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
                        (page.total === 0x0 || page.total - 0x1 >= page.index) &&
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
                  <p>We couldn’t find a Campaign with that name</p>
                </div>
              ) : (
                <div className={styles.noresult}>
                  <div className={styles.emptywrapper}>
                    <Image
                      src={NoCampaigns}
                      alt="No result"
                      width={205}
                      height={205}
                    />
                  </div>
                  <h3>You have no Campaigns</h3>
                  <p>Create a Campaign to categorize your content</p>
                </div>
              )
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
};

CampaignPage.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default CampaignPage;
