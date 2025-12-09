/* eslint-disable @next/next/no-img-element */
import CompanyIcon from "@/icons/company.svg";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import styles from "@/parts/onboard/index.module.scss";
import classNames from "classnames";
import ChevronLeft from "@/icons/chevron-left.svg";
import { FC, useEffect, useMemo, useState } from "react";
import { useMediaQuery } from "../../../hooks/useMediaQuery";
import { useOnboardStore, useUserStore } from "../../../store";
import {
  createOrganizationReq,
  getUser,
  updateOrganizationReq,
} from "@/utils/api.service";
import { toastError } from "@/utils/toasters";
import { handleErrorRequest } from "@/utils/error-handler";
import { Button } from "@/components/ui/button";
import { Loader } from "@/utils/loading";

import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";

// NOTE: If you change any of these values you have to change it in backend too

const companySizeOptions = [
  { label: "Just me", value: "justMe" },
  { label: "2-10 employees", value: "2-10" },
  { label: "11-50 employees", value: "11-50" },
  { label: "51-100 employees", value: "51-100" },
  { label: "101-500 employees", value: "101-500" },
  { label: "501-1000 employees", value: "501-1000" },
  { label: "1000+ employees", value: "1000plus" },
];

const roleOptions = [
  { label: "🎯 CEO or Leadership", value: "ceo_leadership" },
  {
    label: "📊 Marketing Director or Manager",
    value: "marketing_director_manager",
  },
  { label: "🚀 Founder or Owner", value: "founder_owner" },
  { label: "📱 Social Media Manager", value: "social_media_manager" },
  { label: "🌱 Freelancer", value: "freelancer" },
  {
    label: "✍️ Content Marketer or Copywriter",
    value: "content_marketer_copywriter",
  },
  { label: "🎨 Creator", value: "creator" },
  { label: "🌀 Other", value: "other" },
];

const hearAboutOptions = [
  { label: "🌐 Search Engine", value: "search_engine" },
  { label: "🏘️ Community", value: "community" },
  { label: "🚀 Product Hunt", value: "product_hunt" },
  { label: "🤝 Recommended by a friend", value: "recommended_friend" },
  { label: "📰 Newsletter", value: "newsletter" },
  { label: "📱 Social Media", value: "social_media" },
  { label: "🎙️ Webinar", value: "webinar" },
  { label: "🌀 Other", value: "other" },
];

export const CompanyDetails: FC<{
  continueSlide: () => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}> = ({ continueSlide }) => {
  const [isLoading, setIsLoading] = useState(false);
  const isMobile = useMediaQuery("(max-width: 768px)");
  const { globalUser, setGlobalUser } = useUserStore();
  const {
    workspaceFile,
    workspaceDetails,
    setCompanyDetails,
    setWorkspaceDetails,
    companyDetails,
  } = useOnboardStore();
  const primaryOrg = globalUser?.organizations.find(
    (x) => x.id === globalUser?.primaryOrganization
  );
  const handleGetUser = async () => {
    try {
      const theUser = await getUser();

      const connectedSocialsByName = theUser.allConnectedSocials?.reduce(
        (acc: any, social: any) => {
          acc[social.socialName] = social;
          return acc;
        },
        {} as Record<string, any>
      );
      // console.log({ connectedSocialsByName });

      setGlobalUser({
        ...theUser,
        connectedSocialsByName,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const onCreateOrganization = async () => {
    setIsLoading(true);
    try {
      let response: any;
      
      // Always create a new organization if primaryOrg is undefined
      if (!globalUser?.primaryOrganization || !primaryOrg) {
        response = await createOrganizationReq(
          workspaceDetails.name,
          workspaceDetails.slug,
          workspaceDetails.industry,
          workspaceFile as File,
          companyDetails.size,
          companyDetails.role,
          companyDetails.howdidhear,
          false,
          false,
          false,
          true
        );
      }
      // Create new organization if all skips are true
      else if (
        primaryOrg.createWorkspaceSkip &&
        primaryOrg.brandDetailSkip &&
        primaryOrg.purchaseSkip &&
        primaryOrg.analyzeSkip
      ) {
        response = await createOrganizationReq(
          workspaceDetails.name,
          workspaceDetails.slug,
          workspaceDetails.industry,
          workspaceFile as File,
          companyDetails.size,
          companyDetails.role,
          companyDetails.howdidhear,
          false,
          false,
          false,
          true
        );
      } 
      // Update existing organization if only createWorkspaceSkip is true
      else if (
        primaryOrg.createWorkspaceSkip &&
        primaryOrg.brandDetailSkip === false &&
        primaryOrg.purchaseSkip === false &&
        primaryOrg.analyzeSkip === false
      ) {
        response = await updateOrganizationReq(
          primaryOrg.id,
          {
            name: workspaceDetails.name,
            slug: workspaceDetails.slug,
            file: workspaceFile as File | null,
            companySize: companyDetails.size,
            userRoleInOrg: companyDetails.role,
            howDidHear: companyDetails.howdidhear,
          },
          null,
          false
        );
      }
      console.log(response, "response");
      if (!response?.status) {
        throw new Error("Failed to Create Workspace");
      }

      await handleGetUser();
      setIsLoading(false);
      continueSlide();
    } catch (error) {
      setIsLoading(false);
      toastError("Workspace Creation", handleErrorRequest(error));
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
      setCompanyDetails({
        size: primaryOrg?.companySize || "",
        role: primaryOrg?.userRoleInOrg || "",
        howdidhear: primaryOrg?.howDidHear || "",
      });
      console.log(
        companyDetails,
        primaryOrg.companySize,
        primaryOrg.userRoleInOrg,
        primaryOrg.howDidHear,
        primaryOrg
      );
    }
  }, [primaryOrg, setCompanyDetails]);
  return (
    <div className={classNames(styles.wrapper)} style={isMobile ? { padding: '16px', boxShadow: 'none', paddingBottom: '70px' } : {}}>
      <div className={styles.wrapperheader}>
        {workspaceFile ? (
          <img
            src={
              typeof workspaceFile === "string"
                ? workspaceFile
                : URL.createObjectURL(workspaceFile)
            }
            alt=""
            className={styles.avatarCompany}
          />
        ) : (
          <CompanyIcon />
        )}
        <span>{workspaceDetails.name}</span>
      </div>
      <h1>Let&apos;s get to know you better!</h1>
      <p>Help us enhance your Kleo experience by answering a few questions</p>

      <br />
      <div className={styles.inputForm}>
        <h5>What is the size of your company?</h5>
        <Select
          defaultValue={companyDetails.size}
          value={companyDetails.size}
          onValueChange={(value) => {
            setCompanyDetails({ ...companyDetails, size: value });
          }}
        >
          <SelectTrigger className={classNames("w-[180px]", styles.selectText)}>
            <SelectValue placeholder="Select company size" />
          </SelectTrigger>
          <SelectContent className={styles.selectItems}>
            {companySizeOptions.map((size, i) => (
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

      <div className={styles.inputForm}>
        <h5>What’s your role?</h5>
        <Select
          defaultValue={companyDetails.role}
          value={companyDetails.role}
          onValueChange={(value) => {
            setCompanyDetails({ ...companyDetails, role: value });
          }}
        >
          <SelectTrigger className={classNames("w-[180px]", styles.selectText)}>
            <SelectValue placeholder="Select your role" />
          </SelectTrigger>
          <SelectContent className={styles.selectItems}>
            {roleOptions.map((size, i) => (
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

      <div className={styles.inputForm}>
        <h5>How did you hear about Kleo?</h5>
        <Select
          defaultValue={companyDetails.howdidhear}
          value={companyDetails.howdidhear}
          onValueChange={(value) => {
            setCompanyDetails({ ...companyDetails, howdidhear: value });
          }}
        >
          <SelectTrigger className={classNames("w-[180px]", styles.selectText)}>
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent className={styles.selectItems}>
            {hearAboutOptions.map((size, i) => (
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

      <div style={{ marginTop: '24px', display: isMobile ? 'none' : 'block' }}>
        {/* This div is hidden on mobile but maintains the original structure */}
      </div>

      <div
        style={isMobile ? { 
          position: 'fixed', 
          bottom: 0, 
          left: 0, 
          right: 0,
          width: '100%', 
          padding: '10px 16px', 
          paddingBottom: 'calc(10px + env(safe-area-inset-bottom, 10px))',
          margin: 0,
          zIndex: 100,
          backgroundColor: 'white',
          boxShadow: '0px -2px 10px rgba(0, 0, 0, 0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        } : {}}
      >
        <Button
          className={isMobile ? '' : `${styles.btncontinue} cursor-pointer`}
          style={isMobile ? {
            width: '100%',
            height: '38px',
            margin: 0,
            boxShadow: 'none',
            WebkitAppearance: 'none',
          } : {}}
          disabled={isLoading}
          onClick={() => {
            onCreateOrganization();
          }}
        >
          {isLoading ? (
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
