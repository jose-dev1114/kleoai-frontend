import { FC, use, useEffect, useRef, useState } from "react";
import styles from "@/components/routes/settings/settings.module.scss";
import classNames from "classnames";
import UploadIcon from "@/icons/upload.svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OnboardStore, useModalStore, useUserStore } from "../../../store";
import BusinessUpgradeModal from "../../modals/business-upgrade-modal";
import { UniqueIdWrap } from "./UniqueId";
import ProfileImage from "@/imgs/profile.png";
import CrownIcon from "@/icons/prem-crown-2.svg";
import Image from "next/image";
import { updateOrganizationReq, updateSummary } from "@/utils/api.service";
import { toast } from "sonner";
import {
  OrganizationProfile,
  OrganizationSwitcher,
  useOrganizationList,
} from "@clerk/nextjs";
import AddMembersInfo from "@/components/modals/addmembersinfo";
import { toastError, toastSuccess } from "@/utils/toasters";
import { handleErrorRequest } from "@/utils/error-handler";
import DeleteOrgModal from "@/components/modals/deleteorg";

export const orgById = (id?: string | null) => {
  let orgs = useUserStore.getState().globalUser?.organizations;

  if (!orgs) {
    return null;
  }

  let _org = orgs.find((org) => org.id === id);

  return _org;
};

export const OrganizationHandler: FC = () => {
  const orgsClerk = useOrganizationList();
  const { globalUser } = useUserStore();
  const inputHiddenRef = useRef<HTMLInputElement>(null);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [loading, setloading] = useState(false);
  const [orgLoaded, setOrgLoad] = useState(false);
  const inputRefLink = useRef<HTMLInputElement>(null);
  const inputRefLinkWrap = useRef<HTMLInputElement>(null);
  const inputRefName = useRef<HTMLInputElement>(null);
  const { setShowModal } = useModalStore();
  const [bouncedSummary, setBouncedSummary] = useState<string>("");
  const [summary, setSummary] = useState<string | null>(null);
  const [originalValues, setOriginalValues] = useState<{
    name: string;
    slug: string;
    imageUrl: string | null;
  }>({
    name: "",
    slug: "",
    imageUrl: null,
  });
  const [workspaceDetails, setWorkspaceDetails] = useState<
    OnboardStore["workspaceDetails"]
  >({
    name: "",
    slug: "",
    industry: "",
  });

  const [workspaceFile, setWorkspaceFile] = useState<File | string | null>(
    null
  );

  const handleUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setWorkspaceFile(file);
  };

  const handleClickUpload = () => {
    inputHiddenRef.current?.click();
  };

  const handleSaveChangs = async () => {
    try {
      let _org = orgById(globalUser?.primaryOrganization);

      if (!_org) {
        return;
      }

      setloading(true);

      const workspaceDetailsPayload = {
        name: workspaceDetails.name,
        slug: workspaceDetails.slug,
        file: typeof workspaceFile !== "string" ? workspaceFile : null,
      };

      const result = await updateOrganizationReq(
        _org.id,
        workspaceDetailsPayload,
        null
      );

      setloading(false);

      if (result && result?.status) {
        toast.success("Workspace details updated successfully");
      } else {
        throw new Error("Failed to update workspace details");
      }
    } catch (e) {
      setloading(false);
      toastError("Update Workspace", String(e));
    }
  };

  const handleUpdateSummary = async (newSummary: string) => {
    try {
      if (!newSummary.length || newSummary === bouncedSummary) {
        return;
      }
      const updateOrg = await updateSummary(newSummary);

      if (updateOrg) {
        // toastSuccess("Update Summary", "Summary updated successfully");
      } else {
        throw new Error("Failed to update summary");
      }
    } catch (e) {
      toastError("Update Summary", handleErrorRequest(e));
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      handleUpdateSummary(summary ?? "").catch(console.log);
    }, 2000);

    return () => {
      clearTimeout(handler);
    };
  }, [summary]);

  useEffect(() => {
    if (globalUser?.organizations) {
      let _org = orgById(globalUser.primaryOrganization);
      if (_org) {
        (workspaceDetails.name !== _org.name ||
          workspaceDetails.slug !== _org.slug) &&
          setWorkspaceDetails({
            name: _org.name,
            slug: _org.slug,
            industry: "",
          });
        workspaceFile === null && setWorkspaceFile(_org.imageUrl ?? null);

        // Store original values for comparison
        setOriginalValues({
          name: _org.name,
          slug: _org.slug,
          imageUrl: _org.imageUrl ?? null,
        });

        if (orgsClerk && orgsClerk.isLoaded && _org?.orgId) {
          orgsClerk
            .setActive({ organization: _org.orgId })
            .then(() => {
              setOrgLoad(true);
            })
            .catch(() => {});
        }
      }
    }
  }, [
    globalUser?.primaryOrganization,
    globalUser?.organizations,
    orgsClerk.isLoaded,
  ]);

  // Check if any field has been updated
  const hasChanges = () => {
    // Check if name or slug has changed
    const nameChanged = workspaceDetails.name !== originalValues.name;
    const slugChanged = workspaceDetails.slug !== originalValues.slug;

    // Check if image has changed
    const imageChanged =
      (typeof workspaceFile === "string" &&
        workspaceFile !== originalValues.imageUrl) ||
      (typeof workspaceFile !== "string" && workspaceFile !== null);

    return nameChanged || slugChanged || imageChanged;
  };

  const primaryOrg = orgById(globalUser?.primaryOrganization);

  useEffect(() => {
    const handleClick = () => {
      setShowModal("showInviteConfirmation", true);
    };

    const observer = new MutationObserver(() => {
      const button = document.querySelector(".cl-membersPageInviteButton");
      if (button) {
        button.addEventListener("click", handleClick);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      document
        .querySelector(".cl-membersPageInviteButton")
        ?.removeEventListener("click", handleClick);
    };
  }, []);
  const isSubscribed = globalUser?.subscription;
  return (
    (primaryOrg &&
      (!primaryOrg.orgId || orgLoaded || isSubscribed) && (
        <>
          {/* <AddMembersInfo /> */}
          <DeleteOrgModal />
          <input
            ref={inputHiddenRef}
            type="file"
            accept="image/png, image/jpg, image/jpeg, video/mp4, video/mov"
            onChange={handleUploadChange}
            style={{ position: "absolute", opacity: "0", width: "0" }}
          />
          <div className={styles.wrapper}>
            {orgById(globalUser?.primaryOrganization)?.orgId &&
            isSubscribed ? (
              orgLoaded ? (
                <OrganizationProfile routing="hash" />
              ) : null
            ) : (
              <>
                <h3>Workspace Details</h3>
                <div className={styles.uploadContent}>
                  <div
                    className={classNames(
                      styles.uploadSquare,
                      workspaceFile && styles.nodash
                    )}
                    onClick={() => {
                      handleClickUpload();
                    }}
                  >
                    {workspaceFile ? (
                      <img
                        src={
                          typeof workspaceFile === "string"
                            ? workspaceFile
                            : URL.createObjectURL(workspaceFile)
                        }
                        alt=""
                      />
                    ) : (
                      <UploadIcon />
                    )}
                  </div>
                  <div className={styles.left}>
                    <Button
                      onClick={() => {
                        handleClickUpload();
                      }}
                    >
                      Upload
                    </Button>
                    <span>Recommended size 1:1, up to 10 MBs.</span>
                  </div>
                </div>
                <div className={styles.inputFormOrg}>
                  <h5>Workspace name</h5>
                  <Input
                    type="text"
                    placeholder="Workspace name"
                    maxLength={64}
                    ref={inputRefName}
                    defaultValue={workspaceDetails.name}
                    readOnly={!!workspaceDetails?.fetched}
                    onChange={(e) => {
                      if (inputRefLink.current) {
                        inputRefLink.current.value =
                          e.target.value
                            .toLowerCase()
                            .replace(/\s/g, "-")
                            .match(/[a-z0-9\-]/g)
                            ?.join("") ?? "";
                        setWorkspaceDetails((_w) => ({
                          ..._w,
                          name: e.target.value,
                          slug: inputRefLink.current?.value ?? "",
                        }));
                      }
                    }}
                    onBlur={(e) => {
                      if (inputRefName.current) {
                        if (e.target.value.length) {
                          inputRefName.current.style.border =
                            "1px solid #3a3a3a";
                        }
                      }
                    }}
                  />
                </div>
                <div className={styles.inputFormOrg}>
                  <h5>Workspace URL</h5>
                  <div className={styles.inputUrlStyle} ref={inputRefLinkWrap}>
                    <span
                      onClick={() => {
                        inputRefLink.current && inputRefLink.current.focus();
                      }}
                    >
                      mykleo.ai/organization/
                    </span>
                    <input
                      type="text"
                      ref={inputRefLink}
                      className={styles.urlstyle}
                      defaultValue={workspaceDetails.slug}
                      readOnly={!!workspaceDetails?.fetched}
                      onChange={(e) => {
                        inputRefLink.current &&
                          (inputRefLink.current.value =
                            e.target.value
                              .toLowerCase()
                              .replace(/\s/g, "-")
                              .replace(/\-+/g, "-")
                              .match(/[a-z0-9\-]/g)
                              ?.join("") ?? "");

                        setWorkspaceDetails((_w) => ({
                          ..._w,
                          slug: inputRefLink.current?.value ?? "",
                        }));
                      }}
                      onFocus={() => {
                        inputRefLinkWrap.current &&
                          (inputRefLinkWrap.current.style.border =
                            "1px solid #3a3a3a");
                      }}
                      onBlur={() => {
                        inputRefLinkWrap.current &&
                          (inputRefLinkWrap.current.style.border =
                            "1px solid #e1e1e1");
                        inputRefLink.current &&
                          (inputRefLink.current.value =
                            inputRefLink.current.value.replace(
                              /(\-$|^\-)/g,
                              ""
                            ));
                      }}
                    />
                  </div>
                </div>
                <div className={styles.bottomButtons}>
                  <Button
                    className={styles.buttonCancel}
                    onClick={() => {
                      setShowModal("showDeleteOrgModal", true);
                    }}
                  >
                    Delete workspace
                  </Button>
                  <Button
                    className={styles.buttonPrimary}
                    disabled={loading || loadingUpload || !hasChanges()}
                    onClick={() => handleSaveChangs()}
                  >
                    Save
                  </Button>
                </div>
              </>
            )}
          </div>
          {/*  */}
          {/* <UniqueIdWrap
          label="Organization"
          id={orgById(globalUser?.primaryOrganization)?.id}
        /> */}

          {(primaryOrg.brandSummary && primaryOrg.brandSummary.length && (
            <div className={styles.wrapper}>
              <h3>Brand summary</h3>
              <p>
                Kleo AI will utilize this information for context when creating
                content for you.
              </p>

              <div className={styles.textcontainer}>
                <textarea
                  defaultValue={primaryOrg.brandSummary}
                  onChange={(e) =>
                    e.target.value !== primaryOrg.brandSummary &&
                    e.target.value.length <= 1000 &&
                    setSummary(e.target.value)
                  }
                  maxLength={1000}
                ></textarea>
                <div className={styles.lengthSpan}>
                  {Math.max(
                    0x0,
                    1000 -
                      (summary === null
                        ? primaryOrg.brandSummary.length
                        : summary?.length ?? 0)
                  )}
                </div>
              </div>
            </div>
          )) ||
            null}

          {(!primaryOrg.orgId && (
            <div className={styles.wrapper}>
              <div className={styles.centeredContentUpgrade}>
                <Image
                  src={ProfileImage}
                  alt="Profile Image"
                  width={83}
                  height={83}
                />
                <h3>Upgrade to add members</h3>
                <p>
                  In order to add members you have to upgrade your plan to
                  business.
                </p>
                <Button
                  className={styles.pgradecro}
                  onClick={() => setShowModal("showBusinessUpgradeModal", true)}
                >
                  <CrownIcon />
                  <span>Upgrade to Business</span>
                </Button>
              </div>
            </div>
          )) ||
            null}
        <BusinessUpgradeModal />
        </>
      )) ||
    null
  );
};
