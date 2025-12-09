/* eslint-disable @next/next/no-img-element */
import InfoIcon from "@/icons/info.svg";
import UploadIcon from "@/icons/upload.svg";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import styles from "@/parts/onboard/index.module.scss";
import classNames from "classnames";
import { Button } from "@/components/ui/button";
import { ChangeEvent, FC, useEffect, useRef, useState } from "react";
import { useMediaQuery } from "../../../hooks/useMediaQuery";
import ChevronLeft from "@/icons/chevron-left.svg";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { TooltipCustom } from "@/components/ui/tooltip-custom";
import { toastError, toastSuccess } from "@/utils/toasters";
import { useOnboardStore, useUserStore } from "../../../store";
import { handleErrorRequest } from "@/utils/error-handler";
import { checkOrganizationSlug } from "@/utils/api.service";
import { useRouter } from "next/router";
import { orgById } from "../settings/Organization";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";
const industryOptions = [
  { label: "🛍️ Retail & eCommerce", value: "retail_ecommerce" },
  { label: "💻 Software", value: "software" },
  { label: "📈 Agency", value: "agency" },
  { label: "🎓 Education & Nonprofit", value: "education_nonprofit" },
  { label: "🏬 Local Small Business", value: "local_small_business" },
  { label: "🌀 Other", value: "other" },
];

export const CreateWorkspace: FC<{
  continueSlide: () => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}> = ({ continueSlide }) => {
  const router2 = useRouter();
  const { cancel, newOrg } = router2.query;
  const { workspaceFile, setWorkspaceDetails, workspaceDetails } =
    useOnboardStore();
  const { globalUser } = useUserStore();
  const primaryOrg = orgById(globalUser?.primaryOrganization);
  const inputRefLinkWrap = useRef<HTMLInputElement>(null);
  const inputRefLink = useRef<HTMLInputElement>(null);
  const inputRefName = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const isMobile = useMediaQuery("(max-width: 768px)");
  const handleClickUpload = () => {
    document.getElementById("onboard-workspace-avatar")?.click();
  };

  const handleContinue = async () => {
    try {
      if (
        primaryOrg?.createWorkspaceSkip === true &&
        primaryOrg.slug === slug &&
        primaryOrg.name === name
      ) {
        continueSlide();
        return;
      }
      if (inputRefName.current && !inputRefName.current.value.length) {
        inputRefName.current.style.border = "1px solid #EF4444";
        toastError("Workspace Name", "Please enter Workspace name");
        return;
      }

      if (
        inputRefLink.current &&
        inputRefLinkWrap.current &&
        !inputRefLink.current.value.length
      ) {
        inputRefLinkWrap.current.style.border = "1px solid #EF4444";
        toastError(
          "Workspace URL unavailable",
          "Please select a different Workspace URL"
        );
        return;
      }

      if (!workspaceDetails.industry.length) {
        toastError("Workspace Industry", "Please select a business type");
        return;
      }

      if (inputRefLink.current?.value) {
        try {
          setLoading(true);
          const checkSlug = await checkOrganizationSlug(
            inputRefLink.current.value
          );
          setLoading(false);
          console.log(checkSlug);

          if (!checkSlug?.status) {
            throw new Error("Workspace URL already exists");
          }
        } catch (e) {
          setLoading(false);
          inputRefLinkWrap.current &&
            (inputRefLinkWrap.current.style.border = "1px solid #EF4444");
          toastError(
            "Workspace URL unavailable",
            "Please select a different Workspace URL"
          );
          // toastError("Organization creation", handleErrorRequest(e));
          return;
        }
      }

      setWorkspaceDetails({
        name: workspaceDetails.name,
        slug: workspaceDetails.slug,
        industry: workspaceDetails.industry,
      });

      continueSlide();
    } catch (e) {
      setLoading(false);
      toastError("Workspace creation", handleErrorRequest(e));
    }
  };

  useEffect(() => {
    if (
      primaryOrg &&
      primaryOrg.createWorkspaceSkip &&
      primaryOrg.analyzeSkip === false &&
      primaryOrg.brandDetailSkip === false &&
      primaryOrg.purchaseSkip === false
    ) {
      setName(primaryOrg.name);
      setSlug(primaryOrg.slug);
      setWorkspaceDetails({
        name: primaryOrg.name,
        slug: primaryOrg.slug,
        industry: primaryOrg.industry || "",
      });
    }
  }, [primaryOrg, setWorkspaceDetails, newOrg]);
  console.log(workspaceDetails, "workspaceDetailsworkspaceDetails");
  return (
    <div
      className={styles.wrapper}
      style={
        isMobile
          ? { padding: "16px", boxShadow: "none", paddingBottom: "70px" }
          : {}
      }
    >
      <h1>Create Workspace</h1>
      <p>
        Organizations have their own Social Channels, posts, analytics and
        members
      </p>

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
            Upload Logo
          </Button>
          <span>Recommended size 1:1, up to 10 MBs.</span>
        </div>
      </div>

      <br />
      <div className={styles.inputForm}>
        <h5>Workspace name</h5>
        <Input
          type="text"
          placeholder="Workspace name"
          maxLength={24}
          ref={inputRefName}
          defaultValue={workspaceDetails.name}
          readOnly={!!workspaceDetails?.fetched}
          style={
            isMobile ? { boxShadow: "none", border: "1px solid #e1e1e1" } : {}
          }
          onChange={(e) => {
            setName(e.target.value);
            let processedSlug =
              e.target.value
                .toLowerCase()
                .replace(/\s/g, "-")
                .match(/[a-z0-9\-]/g)
                ?.join("") ?? "";

            // Ensure slug doesn't exceed 32 characters
            processedSlug = processedSlug.substring(0, 24);

            if (inputRefLink.current) {
              inputRefLink.current.value = processedSlug;
              setSlug(processedSlug);
            }

            setWorkspaceDetails({
              ...workspaceDetails,
              name: e.target.value,
              slug: processedSlug,
            });
          }}
          onBlur={(e) => {
            if (inputRefName.current) {
              if (e.target.value.length) {
                inputRefName.current.style.border = "1px solid #3a3a3a";
              }
            }
          }}
        />
      </div>

      <div className={styles.inputForm}>
        <h5>
          Organization URL
          <TooltipCustom label={"You can use letters, numbers and dashes."}>
            <InfoIcon style={{ cursor: "pointer" }} />
          </TooltipCustom>
        </h5>
        <div
          className={styles.inputUrlStyle}
          ref={inputRefLinkWrap}
          style={
            isMobile ? { boxShadow: "none", border: "1px solid #e1e1e1" } : {}
          }
        >
          <span
            onClick={() => {
              inputRefLink.current && inputRefLink.current.focus();
            }}
          >
            mykleo.ai/organization/
          </span>
          <Input
            type="text"
            ref={inputRefLink}
            maxLength={32}
            className={styles.urlstyle}
            defaultValue={workspaceDetails.slug}
            readOnly={!!workspaceDetails?.fetched}
            onChange={(e) => {
              let processedSlug =
                e.target.value
                  .toLowerCase()
                  .replace(/\s/g, "-")
                  .replace(/\-+/g, "-")
                  .match(/[a-z0-9\-]/g)
                  ?.join("") ?? "";

              // Ensure slug doesn't exceed 32 characters
              processedSlug = processedSlug.substring(0, 24);

              if (inputRefLink.current) {
                inputRefLink.current.value = processedSlug;
                setSlug(processedSlug);
              }

              setWorkspaceDetails({
                ...workspaceDetails,
                slug: processedSlug,
              });
            }}
            onFocus={() => {
              if (inputRefLinkWrap.current) {
                const borderStyle = isMobile
                  ? "1px solid #3a3a3a"
                  : "1px solid #3a3a3a";
                inputRefLinkWrap.current.style.border = borderStyle;
                // Remove any box-shadow on mobile
                if (isMobile) {
                  inputRefLinkWrap.current.style.boxShadow = "none";
                }
              }
            }}
            onBlur={() => {
              if (inputRefLinkWrap.current) {
                const borderStyle = isMobile
                  ? "1px solid #e1e1e1"
                  : "1px solid #e1e1e1";
                inputRefLinkWrap.current.style.border = borderStyle;
                // Remove any box-shadow on mobile
                if (isMobile) {
                  inputRefLinkWrap.current.style.boxShadow = "none";
                }
              }
              inputRefLink.current &&
                (inputRefLink.current.value =
                  inputRefLink.current.value.replace(/(\-$|^\-)/g, ""));
            }}
          />
        </div>
      </div>

      <div className={styles.inputForm}>
        <h5>What is your business type?</h5>
        <Select
          value={workspaceDetails.industry ?? ""}
          onValueChange={(vl) =>
            setWorkspaceDetails({
              ...workspaceDetails,
              industry: vl,
            })
          }
        >
          <SelectTrigger
            className={classNames("w-[180px]", styles.selectText)}
            style={isMobile ? { boxShadow: "none" } : {}}
          >
            <SelectValue placeholder="Select a business type" />
          </SelectTrigger>
          <SelectContent className={styles.selectItems}>
            {industryOptions.map((size, i) => (
              <SelectItem
                value={size.value}
                className={styles.selectItem}
                key={i}
              >
                {size.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div style={{ marginTop: "24px", display: isMobile ? "none" : "block" }}>
        {/* This div is hidden on mobile but maintains the original structure */}
      </div>

      <div
        style={
          isMobile
            ? {
                position: "fixed",
                bottom: 0,
                left: 0,
                right: 0,
                width: "100%",
                padding: "10px 16px",
                paddingBottom: "calc(10px + env(safe-area-inset-bottom, 10px))",
                margin: 0,
                zIndex: 100,
                backgroundColor: "white",
                boxShadow: "0px -2px 10px rgba(0, 0, 0, 0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }
            : {}
        }
      >
        <Button
          className={isMobile ? "" : styles.btncontinue}
          style={
            isMobile
              ? {
                  width: "100%",
                  height: "38px",
                  margin: 0,
                  boxShadow: "none",
                  WebkitAppearance: "none",
                }
              : {}
          }
          disabled={
            loading ||
            (!name.length && !workspaceDetails.name.length) ||
            (!slug.length && !workspaceDetails.slug.length) ||
            !workspaceDetails.industry.length
          }
          onClick={() => handleContinue()}
        >
          {loading ? (
            <div>
              <LottieSvg
                className={styles.loadingButton}
                color="white"
                autoPlay
                loop
                trigger
                lottieJson={LottieLoadingJson}
              />
            </div>
          ) : (
            "Continue"
          )}
        </Button>
      </div>
    </div>
  );
};
