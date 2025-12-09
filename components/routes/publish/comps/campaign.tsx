import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Search, Loader2, X } from "lucide-react";
import BackArrow from "@/icons/back-arrow.svg";
import cx from "classnames";
import OrSepSvg from "@/icons/or-sep.svg";
import styles from "../publish.module.sass";
import CampaignSvg from "@/icons/campaign.svg";
import { FC, useEffect, useState } from "react";
import Button from "@/components/button/button";
import { toast } from "sonner";
import { allowedColors } from "../../../../pages/campaigns";
import { useCompaignStore, usePublishStore } from "../../../../store";
import {
  createUserCompaign,
  fetchUserCompaigns,
  savePost,
} from "@/utils/api.service";
import { handleErrorRequest } from "@/utils/error-handler";
import { toastError } from "@/utils/toasters";
import { generateSavePostPayload } from "../publish-helpers";
import { useRouter } from "next/router";

interface CampaignDropdownProps {
  onSelectCampaign?: (campaignId: string) => void;
  selectedCampaignId?: string;
}

const CampaignDropdown: FC<CampaignDropdownProps> = ({
  onSelectCampaign,
  selectedCampaignId,
}) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"NEW" | "EXISTING">("NEW");
  const [selectedColor, setSelectedColor] = useState<string>("#7C3AED");
  const [loadingCreate, setLoadingCreate] = useState<boolean>(false);
  const [loadingFetch, setLoadingFetch] = useState<boolean>(false);
  const [campaignInput, setCampaignInput] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  // Migrated to Zustand store - using selectedCampaignId from useCompaignStore
  const router = useRouter();
  const { genId } = router.query;
  const {
    compaigns,
    setUserCompaigns,
    page,
    setPageState,
    updateState,
    selectedCampaignId: selectedCampaignStore,
  } = useCompaignStore();
  const { globalPosts, setGlobalPosts } = usePublishStore();
  const payload = generateSavePostPayload(globalPosts, []);
  const fetchCampaigns = async (skip: boolean = false) => {
    try {
      setLoadingFetch(true);
      if (
        !skip &&
        search.length &&
        page.lastSearch &&
        page.lastSearch === search
      ) {
        setLoadingFetch(false);
        return;
      }

      const result = await fetchUserCompaigns(
        page.index,
        page.size,
        skip ? "" : debouncedSearch
      );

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
      setLoadingFetch(false);

      if (typeof result?.totalPages === "number") {
        setPageState({
          total: result.totalPages,
        });
      }
    } catch (e) {
      updateState("isScrolledToBottom", false);
      setLoadingFetch(false);
      console.log(e);
      toastError("Load Campaigns", handleErrorRequest(e));
    }
  };

  const handleCreateCampaign = async () => {
    try {
      if (!campaignInput || campaignInput.length > 38) {
        return;
      }

      setLoadingCreate(true);

      const userCreated = await createUserCompaign(
        campaignInput,
        selectedColor
      );

      search.length && setSearch("");

      let prevcompaigns = useCompaignStore.getState().compaigns;

      setUserCompaigns([userCreated, ...(prevcompaigns ?? [])]);
      setLoadingCreate(false);

      // Reset input and close dropdown
      setCampaignInput("");
      setOpen(false);

      // Select the newly created campaign
      updateState("selectedCampaignId", {
        id: userCreated.id,
        name: userCreated.name,
        color: userCreated.color,
      });
      onSelectCampaign?.(userCreated.id);

      toast.success("Campaign has been created", {
        duration: 5000,
      });
    } catch (e) {
      setLoadingCreate(false);
      console.log(e);
      toastError("Create Campaign", handleErrorRequest(e));
    }
  };

  const handleSelectCampaign = async (
    id: string,
    name: string,
    color: string
  ) => {
    try {
      // Update Zustand store state
      updateState("selectedCampaignId", { id, name, color });
      // Call the parent callback
      onSelectCampaign?.(id);
      // Close the dropdown
      // console.log(id, "idididid");
      setGlobalPosts((prev) =>
        prev.map((post) => ({
          ...post,
          campaignId: id,
          edited: true,
        }))
      );


      const payload = generateSavePostPayload(globalPosts, []);
      usePublishStore.getState().setSaveLoading(true);
      for (let i = 0; i < payload.container.length; i++) {
        payload.container[i].edited = true;
      }
      await savePost(genId as string, payload);
      setOpen(false);
      // Reset tab to NEW after a 0.6s timeout
      setTimeout(() => {
        setTab("NEW");
      }, 600);
    } catch (e) {}
    usePublishStore.getState().setSaveLoading(false);
  };

  useEffect(() => {
    // if (open && tab === "EXISTING" && (!compaigns || compaigns.length === 0)) {
    fetchCampaigns();
  }, [open, tab]);

  // Initialize selected campaign state from props when component mounts or when props change
  useEffect(() => {
    if (selectedCampaignId && compaigns) {
      const campaign = compaigns.find((camp) => camp.id === selectedCampaignId);
      if (campaign) {
        updateState("selectedCampaignId", {
          id: campaign.id,
          name: campaign.name,
          color: campaign.color,
        });
      }
    } else if (!selectedCampaignId) {
      // If selectedCampaignId is empty, clear the store state
      updateState("selectedCampaignId", null);
    }
  }, [selectedCampaignId, compaigns]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 1000);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  useEffect(() => {
    if (tab === "EXISTING" && open) {
      fetchCampaigns();
    }
  }, [debouncedSearch, tab]);

  // We'll use inline loading state instead of a separate component

  // Get the selected campaign details from Zustand store
  const selectedCampaign = selectedCampaignStore || null;

  // Handle dropdown open/close
  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);

    // When opening the dropdown, fetch the latest campaigns
    if (isOpen) {
      fetchCampaigns(true); // Force refresh campaigns
    }

    // Reset color selector and tab when closing
    if (!isOpen) {
      setSelectedColor("#7C3AED"); // Reset to default color
      setCampaignInput("");

      // Reset tab to NEW after a 0.6s timeout
      setTimeout(() => {
        setTab("NEW");
      }, 600);
    }
  };

  // Handle deselecting a campaign
  const handleDeselectCampaign = async (e: React.MouseEvent) => {
    try {
      // console.log("x clicked");
      e.stopPropagation(); // Prevent dropdown from opening
      e.preventDefault(); // Prevent any default actions
  
      // Make sure the dropdown stays closed
      setOpen(false);
  
      const payload = generateSavePostPayload(globalPosts, []);
      usePublishStore.getState().setSaveLoading(true);
      for (let i = 0; i < payload.container.length; i++) {
        payload.container[i].edited = true;
      }
      await savePost(genId as string, payload);
      // Clear Zustand store state immediately
      updateState("selectedCampaignId", null);
  
      // Clear the selection in parent
      if (onSelectCampaign) {
        onSelectCampaign(" ");
        console.log("Campaign deselected");
      }
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className={styles.campaignDropdownWrapper}>
      <DropdownMenu open={open} onOpenChange={handleOpenChange}>
        <DropdownMenuTrigger
          style={{
            border: "none",
            height: "100%",
            outline: "none",
          }}
          className={selectedCampaign ? styles.selectedTrigger : ""}
        >
          <Button
            className={`${styles.enableCampBtn} ${
              selectedCampaign ? styles.selectedCampBtn : ""
            }`}
            variant="none"
            icon={CampaignSvg}
          >
            {selectedCampaign ? (
              <div className={styles.selectedCampaignDisplay}>
                <div
                  className={styles.dot}
                  style={{ background: selectedCampaign.color }}
                ></div>
                <span>{selectedCampaign.name}</span>
                {/* X button moved outside the trigger */}
              </div>
            ) : (
              "Enable Campaign"
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          sideOffset={7}
          style={{
            outline: "none",
            minWidth: "280px!important",
          }}
          side="bottom"
          align="start"
          className={styles.campaignContent}
        >
          {tab === "NEW" ? (
            <div className={styles.createNewCampContainer}>
              <h1 className={styles.newCampH1}>New Campaign</h1>
              <Input
                className={styles.mainInput}
                placeholder="Campaign name"
                maxLength={38}
                value={campaignInput}
                onChange={(e) => setCampaignInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateCampaign();
                }}
              />
              <div className={styles.colorDrops}>
                {allowedColors.map((color, i) => (
                  <div
                    key={i}
                    className={cx(
                      styles.colorDrop,
                      color === selectedColor && styles.active
                    )}
                    onClick={() => !loadingCreate && setSelectedColor(color)}
                    style={{ background: color }}
                  ></div>
                ))}
              </div>
              <Button
                variant="default"
                className={styles.createCampBtn}
                disabled={
                  loadingCreate ||
                  !campaignInput.length ||
                  campaignInput.length > 38
                }
                onClick={() => handleCreateCampaign()}
              >
                {loadingCreate ? (
                  <>
                    <Loader2
                      className="animate-spin mr-2"
                      size={16}
                      stroke="currentColor"
                    />
                    Creating...
                  </>
                ) : (
                  "Create Campaign"
                )}
              </Button>
              {compaigns && compaigns.length > 0 && (
                <>
                  <div className={styles.sepContainer}>
                    <OrSepSvg className={styles.sepSvg} />
                  </div>
                  <Button
                    onClick={() => setTab("EXISTING")}
                    variant="default"
                    className={styles.addToExistingBtn}
                    disabled={loadingCreate}
                  >
                    Add to existing Campaign
                  </Button>
                </>
              )}
            </div>
          ) : (
            <div className={styles.existingCamp}>
              <div
                onClick={() => setTab("NEW")}
                className={styles.backContainer}
              >
                <BackArrow />
                <p>Back</p>
              </div>
              <h1 className={styles.h1}>My Campaigns</h1>
              <div className={cx("relative", styles.searchInput)}>
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search Campaigns"
                  className="pl-8 focus-visible:ring-0 focus-visible:outline-none"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <ul className={styles.campsContainer}>
                {loadingFetch ? (
                  <div className={styles.loadingContainer}>
                    <div className="flex items-center justify-center flex-col gap-2">
                      <Loader2
                        style={{ marginTop: "1em" }}
                        className="animate-spin text-gray-500"
                        size={20}
                        stroke="currentColor"
                      />
                    </div>
                  </div>
                ) : compaigns && compaigns.length > 0 ? (
                  compaigns
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    )
                    .map((campaign) => (
                      <li
                        key={campaign.id}
                        onClick={() =>
                          handleSelectCampaign(
                            campaign.id,
                            campaign.name,
                            campaign.color
                          )
                        }
                        className={cx(
                          campaign.id === selectedCampaignStore?.id &&
                            styles.activeCampaign
                        )}
                      >
                        <div
                          style={{ background: campaign.color }}
                          className={styles.dot}
                        ></div>
                        <p>{campaign.name}</p>
                      </li>
                    ))
                ) : (
                  <li className={styles.noCampaigns}>
                    <p>No campaigns found</p>
                  </li>
                )}
              </ul>
            </div>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {/* X button positioned absolutely relative to the wrapper */}
      {selectedCampaign && (
        <button
          onClick={handleDeselectCampaign}
          className={styles.deselectButtonAbsolute}
          aria-label="Deselect campaign"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default CampaignDropdown;
