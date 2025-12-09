import styles from "@/parts/onboard/index.module.scss";
import React, {
  ChangeEvent,
  FC,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CompanyDetails } from "../components/routes/onboarding/companyDetails";
import { CreateWorkspace } from "../components/routes/onboarding/createOrganization";
import { SetupPlan } from "../components/routes/onboarding/setupPlan";
import { useOnboardStore, useUserStore } from "../store";
import { useRouter } from "next/router";
import { usePathname } from "next/navigation";
import { orgById } from "@/components/routes/settings/Organization";
import Analyze from "@/components/analyze-brand-details";
import BrandPage from "@/components/business-detail";
import { useOrganization, useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import OnboardingLayout from "@/components/onboard-v2/components/OnboardingLayout";
import toast from "sonner";
import {
  updateOrganizationReq,
  skipOnboarding,
  createOrganizationReq,
  checkOrganizationSlug,
  fetchOrganizationAnalyzes,
  getUser,
  createCheckoutSession,
} from "@/utils/api.service";

// Import new business onboarding components
import BusinessInfoForm from "@/components/onboard-v2/components/business-onboarding/BusinessInfoForm";
import ServiceLocationStep from "@/components/onboard-v2/components/business-onboarding/ServiceLocationStep";
// For classname utility and style handling
import classNames from "classnames";
// Import Navbar for custom step renderers
import Navbar from "@/components/onboard-v2/components/Navbar";

// Import new onboarding v2 components
import { useOnboardingState } from "@/components/onboard-v2/hooks/use-onboarding-state";
import { useOnboardingStepContainers } from "@/components/onboard-v2/hooks/use-onboarding-step-containers";
import { useOnboardingValidation } from "@/components/onboard-v2/hooks/use-onboarding-validation";
import { Plan } from "@/utils/api.types";
import { toastError, toastSuccess } from "@/utils/toasters";

const OnBoard = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { cancel, purchaseSkip, newOrg } = router.query;
  const {
    setWorkspaceFile,
    swiperControll,
    setSwiperControll,
    setWorkspaceDetails,
    setCompanyDetails,
    workspaceDetails,
    companyDetails,
    workspaceFile,
  } = useOnboardStore();

  const { globalUser, setGlobalUser } = useUserStore();
  const noSubscription = globalUser?.subscription === null;
  const [loading, setLoading] = useState(false);
  // Business info and service location states
  const [businessWebsiteUrl, setBusinessWebsiteUrl] = useState("");
  const [businessLocationType, setBusinessLocationType] = useState<
    "local" | "online" | null
  >(null);
  const [businessOfferType, setBusinessOfferType] = useState<
    "products" | "services" | null
  >(null);
  const [businessSummary, setBusinessSummary] = useState("");
  const dataClerkUser = useUser();
  const orgSet = useOrganization();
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
  // v2 onboarding state management with syncing to the original state
  const {
    orgName,
    setOrgName,
    orgUrl,
    setOrgUrl,
    orgLogo,
    businessType,
    setBusinessType,
    nameError,
    setNameError,
    urlError,
    setUrlError,
    businessTypeError,
    setBusinessTypeError,
    companySize,
    setCompanySize,
    companySizeError,
    setCompanySizeError,
    userRole,
    setUserRole,
    userRoleError,
    setUserRoleError,
    referralSource,
    setReferralSource,
    referralSourceError,
    setReferralSourceError,
    setOrgLogo,
    businessWebsite,
    setBusinessWebsite,
    subscriptionPlan,
    setSubscriptionPlan,
    channelCount,
    setChannelCount,
    planType,
    setPlanType,
    subscriptionPlan: plan,
  } = useOnboardingState();

  // v2 step management
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isBackLoading, setIsBackLoading] = useState(false);
  const [isFirstStepSubmitting, setIsFirstStepSubmitting] = useState(false);
  const [isSecondStepSubmitting, setIsSecondStepSubmitting] = useState(false);
  const [isSubscriptionStepSubmitting, setIsSubscriptionStepSubmitting] =
    useState(false);

  const [subscriptionDetails, setSubscriptionDetails] = useState({
    plan: "",
    payment: "",
    channels: [] as string[],
  });



  const hideLogoutButton = swiperControll === 3;

  const primaryOrg = useMemo(() => {
    if (!globalUser?.primaryOrganization) return null;
    return orgById(globalUser?.primaryOrganization);
  }, [globalUser?.primaryOrganization]);

  useEffect(() => {
    const primaryOrgAny = primaryOrg;
    const shouldCleanState =
      primaryOrgAny &&
      primaryOrgAny.purchaseSkip === true &&
      primaryOrgAny.createWorkspaceSkip === true &&
      primaryOrgAny.brandDetailSkip === true;
    if (shouldCleanState) {
      // Force this to run before anything else
      setSwiperControll(0);
      setCurrentStep(0);

      // Clean workspace state if we're creating a new org where skips are present
      // This ensures we always start with a clean slate for new organizations

      console.log(
        "Cleaning workspace state for new organization with skip flags"
      );
      // Reset all workspace state
      setWorkspaceFile(null);
      setOrgLogo(null);
      setWorkspaceDetails({
        name: "",
        slug: "",
        industry: "",
      });
      setCompanyDetails({
        size: "",
        howdidhear: "",
        role: "",
      });

      // Reset v2 state as well
      setOrgName("");
      setOrgUrl("");
      setBusinessType("");
      setCompanySize("");
      setUserRole("");
      setReferralSource("");

      // Reset business info states
      setBusinessWebsiteUrl("");
      setBusinessLocationType(null);
      setBusinessOfferType(null);
      setBusinessSummary("");

      // Clear any stored data in localStorage
      localStorage.removeItem("businessWebsiteUrl");
      localStorage.removeItem("businessDetails");

      return; // Skip the rest of the function since we've reset everything
    }
    if (
      primaryOrg &&
      primaryOrg.createWorkspaceSkip === true &&
      primaryOrg.purchaseSkip === false &&
      primaryOrg.brandDetailSkip === false &&
      primaryOrg.analyzeSkip === false
    ) {
      console.log("u futtt ktuuu 11");
      // Populate fields with current organization data
      const imageUrl = primaryOrg.imageUrl ?? null;
      setWorkspaceFile(imageUrl);
      // Only set orgLogo if there's an imageUrl, otherwise set to null
      // since orgLogo expects a File, not a string URL
      setOrgLogo(imageUrl as any);

      setWorkspaceDetails({
        name: primaryOrg.name,
        slug: primaryOrg.slug,
        industry: primaryOrg.industry ?? "",
      });

      setCompanyDetails({
        size: primaryOrg.companySize ?? "",
        howdidhear: primaryOrg.howDidHear ?? "",
        role: primaryOrg.userRoleInOrg ?? "",
      });

      // Sync with v2 state
      setOrgName(primaryOrg.name);
      setOrgUrl(primaryOrg.slug);
      setBusinessType(primaryOrg.industry ?? "");
      setCompanySize(primaryOrg.companySize ?? "");
      setUserRole(primaryOrg.userRoleInOrg ?? "");
      setReferralSource(primaryOrg.howDidHear ?? "");
    }
  }, [
    newOrg,
    cancel, // Added for cleaning workspace state
    purchaseSkip, // Added for cleaning workspace state
    primaryOrg,
    setSwiperControll,
    setCurrentStep,
    setWorkspaceFile,
    setOrgLogo,
    setWorkspaceDetails,
    setCompanyDetails,
    setOrgName,
    setOrgUrl,
    setBusinessType,
    setCompanySize,
    setUserRole,
    setReferralSource,
    setBusinessWebsiteUrl, // Added for cleaning business info state
    setBusinessLocationType, // Added for cleaning business info state
    setBusinessOfferType, // Added for cleaning business info state
    setBusinessSummary, // Added for cleaning business info state
  ]);

  useEffect(() => {
    if (primaryOrg) {
      const primaryOrganization: any = primaryOrg;
      if (
        primaryOrganization.purchaseSkip === false &&
        primaryOrganization.analyzeSkip === false &&
        primaryOrganization.brandDetailSkip === false &&
        primaryOrganization.createWorkspaceSkip === false
      ) {
        setSwiperControll(0);
        setCurrentStep(0);
      } else if (
        primaryOrganization.createWorkspaceSkip === true &&
        primaryOrganization.purchaseSkip === false
      ) {
        setSwiperControll(2);
        setCurrentStep(2);
      } else if (
        primaryOrganization.purchaseSkip === true &&
        primaryOrganization.analyzeSkip === false &&
        primaryOrganization.createWorkspaceSkip === true
      ) {
        setSwiperControll(3);
        setCurrentStep(3);
      } else if (
        primaryOrganization.purchaseSkip === true &&
        primaryOrganization.analyzeSkip === true &&
        primaryOrganization.brandDetailSkip === false &&
        primaryOrganization.createWorkspaceSkip === true
      ) {
        setSwiperControll(4);
        setCurrentStep(4);
      }
      if (
        primaryOrg?.purchaseSkip &&
        primaryOrg?.brandDetailSkip &&
        primaryOrg?.analyzeSkip &&
        primaryOrg?.createWorkspaceSkip &&
        pathname.toLowerCase().match(/(onboard)/g) &&
        newOrg !== "true"
      ) {
        router.push("/calendar");
      }
      console.log("aaaass", currentStep, swiperControll);
    }
  }, [primaryOrg, setSwiperControll, newOrg, pathname, router]);

  const showOrganizationOnNew =
    primaryOrg?.createWorkspaceSkip === true &&
    primaryOrg?.purchaseSkip === false &&
    primaryOrg?.analyzeSkip === false &&
    primaryOrg?.brandDetailSkip === false;
  const showOrganizationAfter3Step =
    primaryOrg?.createWorkspaceSkip === true &&
    primaryOrg?.purchaseSkip === true &&
    primaryOrg?.analyzeSkip === false &&
    primaryOrg?.brandDetailSkip === false;
  const showOrganizationAfter4 =
    primaryOrg?.createWorkspaceSkip === true &&
    primaryOrg?.purchaseSkip === true &&
    primaryOrg?.analyzeSkip === true &&
    primaryOrg?.brandDetailSkip === false;
  const showOrganization = globalUser && globalUser?.organizations.length > 0;
  const showBackButtonNewOrg =
    swiperControll === 0 &&
    primaryOrg?.createWorkspaceSkip === true &&
    primaryOrg?.purchaseSkip === true &&
    primaryOrg?.analyzeSkip === true &&
    primaryOrg?.brandDetailSkip === true;

  const hidebackButtonNoORG =
    swiperControll === 0 &&
    globalUser?.OrganizationMembership.length === 0 &&
    globalUser?.organizations.length === 0;

  const hideBackButtonWhenWeAlreadyCreatedOrg =
    swiperControll === 0 &&
    primaryOrg?.createWorkspaceSkip === true &&
    primaryOrg?.purchaseSkip === false &&
    primaryOrg?.analyzeSkip === false &&
    primaryOrg?.brandDetailSkip === false;

  const hideBackButtonOnAnalyzePage = swiperControll === 3;

  const handleStepNext = async () => {
    try {
      if (currentStep === 0) {
        setIsLoading(true);
        setIsFirstStepSubmitting(true);

        // Determine organization state
        const allSkipsTrue =
          (primaryOrg?.createWorkspaceSkip === true &&
            primaryOrg?.purchaseSkip === true &&
            primaryOrg?.analyzeSkip === true &&
            primaryOrg?.brandDetailSkip === true) ||
          globalUser?.organizations?.length === 0;
        const onlyCreateWorkspaceSkip =
          primaryOrg?.createWorkspaceSkip === true &&
          primaryOrg?.purchaseSkip === false &&
          primaryOrg?.analyzeSkip === false &&
          primaryOrg?.brandDetailSkip === false;
        const isNewOrg = newOrg === "true";
        const hasChanges =
          primaryOrg &&
          (primaryOrg.name !== workspaceDetails.name ||
            primaryOrg.slug !== workspaceDetails.slug ||
            workspaceFile !== null ||
            primaryOrg.industry !== businessType);

        // Always check slug if:
        // 1. Creating a new org (newOrg=true)
        // 2. All skips are true (indicating a fresh start)
        // 3. Editing an existing org and the slug has changed
        if (
          allSkipsTrue ||
          (onlyCreateWorkspaceSkip &&
            hasChanges &&
            primaryOrg?.slug !== workspaceDetails.slug)
        ) {
          const slugCheckResult = await checkOrganizationSlug(orgUrl);
          if (!slugCheckResult?.status) {
            toastError(
              "Workspace URL already exists. Please choose a different one."
            );
            setIsLoading(false);
            setIsFirstStepSubmitting(false);
          }
          setCurrentStep(1);
          setSwiperControll(1);
          setIsFirstStepSubmitting(false);
          setIsLoading(false);
          return;
        }

        // Update existing organization if we're editing and there are changes
        if (onlyCreateWorkspaceSkip && hasChanges && !isNewOrg) {
          try {
            await updateOrganizationReq(
              globalUser?.primaryOrganization || "",
              {
                name: orgName,
                slug: orgUrl,
                file: workspaceFile as any,
                companySize: companySize || "",
                userRoleInOrg: userRole || "",
                howDidHear: referralSource || "",
              },
              null,
              false
            );
            handleGetUser();
            // toastSuccess("Organization updated successfully");
            await handleGetUser();
          } catch (error: any) {
            console.error("Error updating organization:", error);
            toastError(error?.message || "Failed to update organization");
            setIsLoading(false);
            setIsFirstStepSubmitting(false);
            return;
          }
        }

        // Proceed to next step
        setCurrentStep(1);
        setSwiperControll(1);
        setIsFirstStepSubmitting(false);
        setIsLoading(false);
      } else if (currentStep === 1) {
        setIsLoading(true);
        setIsSecondStepSubmitting(true);

        try {
          const isNewOrg = newOrg === "true";
          const allSkipsTrue =
            (primaryOrg?.createWorkspaceSkip === true &&
              primaryOrg?.purchaseSkip === true &&
              primaryOrg?.analyzeSkip === true &&
              primaryOrg?.brandDetailSkip === true) ||
            globalUser?.organizations?.length === 0;
          const onlyCreateWorkspaceSkip =
            primaryOrg?.createWorkspaceSkip === true &&
            primaryOrg?.purchaseSkip === false &&
            primaryOrg?.analyzeSkip === false &&
            primaryOrg?.brandDetailSkip === false;

          // If we're going backwards and have changes, update the organization
          if (onlyCreateWorkspaceSkip) {
            // Check slug if it has changed
            if (primaryOrg?.slug !== orgUrl) {
              const slugCheckResult = await checkOrganizationSlug(orgUrl);
              if (!slugCheckResult?.status) {
                toastError(
                  "Workspace URL already exists. Please choose a different one."
                );
                setIsLoading(false);
                setIsSecondStepSubmitting(false);
                return;
              }
            }

            await updateOrganizationReq(
              globalUser?.primaryOrganization || "",
              {
                name: orgName,
                slug: orgUrl,
                file: orgLogo as any,
                companySize: companySize || "",
                userRoleInOrg: userRole || "",
                howDidHear: referralSource || "",
              },
              null,
              false
            );
            // toastSuccess("Organization updated successfully");
            await handleGetUser();
          }
          // Create new organization if:
          // 1. It's a new org (newOrg=true) AND all skips are true
          else if (isNewOrg && allSkipsTrue) {
            await createOrganizationReq(
              orgName,
              orgUrl,
              businessType,
              orgLogo as any,
              companySize,
              userRole,
              referralSource,
              false, // analyzeSkip
              false, // brandDetailSkip
              false, // purchaseSkip
              true // createWorkspaceSkip
            );
            // toastSuccess("Organization created successfully");
            await handleGetUser();
          }
          // Update existing organization if:
          // 1. Only createWorkspaceSkip is true AND
          // 2. There are changes to update
          else if (onlyCreateWorkspaceSkip) {
            await updateOrganizationReq(
              globalUser?.primaryOrganization || "",
              {
                name: orgName,
                slug: orgUrl,
                file: orgLogo as any,
                companySize: companySize || "",
                userRoleInOrg: userRole || "",
                howDidHear: referralSource || "",
              },
              null,
              false
            );
            // toastSuccess("Organization updated successfully");
            await handleGetUser();
          }

          // Move to next step
          setCurrentStep(2);
          setSwiperControll(2);
          setIsSecondStepSubmitting(false);
          setIsLoading(false);
        } catch (error: any) {
          console.error("Error in step 1:", error);
          toastError(error?.message || "Failed to process organization");
          setIsLoading(false);
          setIsSecondStepSubmitting(false);
          return;
        }
      } else if (currentStep === 2) {
        // Step 3: Subscription Plan
        setIsLoading(true);
        setIsSubscriptionStepSubmitting(true);

        try {
          // Map the plan type and payment period to subscription plan format
          const subscriptionPlan =
            planType === "free"
              ? "kleoFree"
              : plan === "monthly"
              ? "kleoMonthly"
              : "kleoYearly";

          // Update subscription details state
          setSubscriptionDetails({
            ...subscriptionDetails,
            plan: subscriptionPlan,
            payment: plan,
            channels: Array(channelCount).fill(""),
          });

          // Validate subscription details
          if (channelCount === 0 || !planType) {
            toastError("Please select your plan and at least one channel");
            setIsLoading(false);
            setIsSubscriptionStepSubmitting(false);
            return;
          }

          // If it's a paid plan, create checkout session
          if (planType !== "free") {
            try {
              const checkoutSession = await createCheckoutSession(
                "KLEO",
                plan === "monthly" ? "MONTHLY" : "YEARLY",
                Number(channelCount),
                0
              );
              if (checkoutSession?.paymentLink) {
                // window.open(checkoutSession.paymentLink, '_self');
                window.location.href = checkoutSession.paymentLink;
                return;
              }
            } catch (error: any) {
              console.error("Checkout error:", error);
              toastError(
                error?.message || "Failed to create checkout session"
              );
              setIsLoading(false);
              setIsSubscriptionStepSubmitting(false);
              return;
            }
            return;
          }

          // For free plan or if checkout isn't needed
          const hasCompleteCompanyDetails =
            companyDetails.howdidhear.length > 0 &&
            companyDetails.size.length > 0 &&
            companyDetails.role.length > 0;

          await skipOnboarding(
            globalUser?.primaryOrganization || "",
            hasCompleteCompanyDetails ? companyDetails : {}
          );

          // Refresh user data after API call
          await handleGetUser();

          // Move to next step
          setCurrentStep(3);
          setSwiperControll(3);
          setIsSubscriptionStepSubmitting(false);
          setIsLoading(false);
        } catch (error: any) {
          console.error("Error in subscription step:", error);
          toastError(error?.message || "Failed to process subscription");
          setIsLoading(false);
          setIsSubscriptionStepSubmitting(false);
        }
      } else if (currentStep === 3) {
        await handleGetUser();
        // BusinessInfoForm step - URL capture and navigation are handled by the component directly
        // Business website URL is already set in state and localStorage via callback in renderBusinessInfoStep

        // Just move to the next step (ServiceLocationStep)
        setIsLoading(false);
        setCurrentStep(4);
        setSwiperControll(4);
      } else {
        // Final step or loading completion
        toastSuccess("Onboarding completed successfully!");
        router.push("/calendar");
      }
    } catch (error: any) {
      // Handle errors for any step
      console.log("Onboarding step error:", error);
      const descriptionError = error?.response?.data?.error.includes('Organization URL already taken') ? "Please use a different name" : undefined;
      toastError(error?.response?.data?.error || "Something went wrong. Please try again.", descriptionError);

      // Reset loading states
      setIsLoading(false);
      setIsFirstStepSubmitting(false);
      setIsSecondStepSubmitting(false);
      setIsSubscriptionStepSubmitting(false);
    } finally {
      setIsLoading(false);
      await handleGetUser();
    }
  };

  const handleBackAction = () => {
    if (currentStep > 0) {
      setIsBackLoading(true);

      setCurrentStep((prevStep) => {
        const newStep = prevStep - 1;
        setSwiperControll(newStep);
        console.log("currentStep updated to:", newStep);
        return newStep;
      });
      setIsLoading(false);
      setIsFinishing(false);
      setBusinessLocationType(null);
      setBusinessOfferType(null);
      setBusinessSummary('');
      // Reset form submission states when going back
      setIsFirstStepSubmitting(false);
      setIsSecondStepSubmitting(false);
      setIsSubscriptionStepSubmitting(false);
      setIsBackLoading(false);
    }
  };

  // if (
  //   globalUser?.organizations.length === 0 &&
  //   dataClerkUser?.user?.organizationMemberships &&
  //   dataClerkUser?.user?.organizationMemberships.length > 0
  // ) {
  //   return (
  //     <div>
  //       {" "}
  //       <div className={classNames("loaderscreen", loaded ? "fadeout" : "")}>
  //         <div className="loader">
  //           <div className="loader_cube loader_cube--color"></div>
  //           <div className="loader_cube loader_cube--glowing"></div>
  //         </div>
  //         <KleoWhiteIcon />

  //         <p>WAIT FOR INVITE PROCESS</p>
  //       </div>
  //     </div>
  //   );
  // }

  // Derive the mobile state
  const isMobile =
    typeof window !== "undefined" ? window.innerWidth < 768 : false;

  // Custom step renderers for BusinessInfoForm and ServiceLocationStep
  const renderBusinessInfoStep = () => {
    const isCreatingNewOrg = [primaryOrg?.brandDetailSkip, primaryOrg?.analyzeSkip, 
      primaryOrg?.createWorkspaceSkip, primaryOrg?.purchaseSkip].every((value) => value === false);
    console.log("isCreatingNewOrg1", isCreatingNewOrg);
    return (
      <div
        className={classNames(
          "min-h-screen flex",
          isMobile ? "flex-col w-full" : "items-center justify-center p-2",
          "bg-gradient-to-br from-gray-50 to-gray-100"
        )}
      >
        <div
          className={classNames(
            "w-full mx-auto bg-white animate-scale-in",
            isMobile
              ? "min-h-screen max-w-none"
              : "max-w-sm rounded-xl shadow-lg border border-gray-100"
          )}
        >
          <Navbar
            orgName={globalUser?.primaryOrganization}
            showOrgDropdown={true}
            className={isMobile ? "" : "rounded-t-xl"}
            disabled={isLoading}
            disableLogout={false}
          />
          <div className="p-5">
            <div className="space-y-3 text-left mb-4">
              <h2 className="text-xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
                Let&apos;s get to know your Business
              </h2>
              <p className="text-gray-500 text-sm">
                Enter your Business website so Kleo can gather more info. Or you
                can enter your details manually.
              </p>
            </div>
            <BusinessInfoForm
              onAnalyze={(url) => {
                setIsLoading(true); 
                setBusinessWebsiteUrl(url);

                // Store in localStorage for later use
                if (url) {
                  localStorage.setItem("businessWebsiteUrl", url);

                  // Call analyze API to fetch business details
                  try {
                    fetchOrganizationAnalyzes(url)
                      .then((data) => {
                        console.log(data, 'dataaaaaa')
                        if (!data) {
                          toastError(
                            "URL is invalid",
                            "Please try with a different URL"
                          );
                          setIsLoading(false); 
                           return;
                        }
                        console.log("Analysis completed successfully:", data);
                        // Set brand details from analysis
                        const brandDetails = {
                          brandSummary: data.brand_summary || "",
                          bussinesName: data.brand_name || orgName,
                          serviceLocation: data.service_location || "local",
                          offeringType: data.offering_type || "services",
                          brandVoice: data.brand_voice || "",
                          brandDetailSkip: false,
                        };

                        // Pre-fill the service location step with analyzed data
                        setBusinessLocationType(
                          data.service_location || "local"
                        );
                        setBusinessOfferType(data.offering_type || "services");
                        setBusinessSummary(data.brand_summary || "");

                        // Store for potential API calls
                        localStorage.setItem(
                          "businessDetails",
                          JSON.stringify(brandDetails)
                        );
                        // Only move to next step if analysis succeeded
                        setIsLoading(false);
                        console.log("Analysis successful, moving to next step");
                        setCurrentStep(4);
                      })
              
                      .catch((error) => {
                        console.error("Analysis error:", error);
                        toastError(
                          "Website data extraction failed. Please enter the details manually."
                        );
                        // Just clear loading state but don't advance to next step
                        setIsLoading(false);
                      });
                  } catch (error) {
                    console.error("Analyze exception:", error);
                    toastError(
                      "Failed to analyze website. Please enter details manually."
                    );
                    setIsLoading(false);
                    // Don't advance to next step on error
                  }
                } else {
                  setIsLoading(false);
                  setTimeout(() => {
                    setCurrentStep(4);
                  }, 50);
                }
              }}
              onManualEntry={() => {
                console.log("Manual entry selected, moving to next step");
                setTimeout(() => {
                  setCurrentStep(currentStep + 1);
                }, 50);
              }}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderServiceLocationStep = () => {
    const isCreatingNewOrg = [primaryOrg?.brandDetailSkip, primaryOrg?.analyzeSkip, 
      primaryOrg?.createWorkspaceSkip, primaryOrg?.purchaseSkip].every((value) => value === false);
    console.log("isCreatingNewOrg", isCreatingNewOrg);
    return (
      <div
        className={classNames(
          "min-h-screen flex",
          isMobile ? "flex-col w-full" : "items-center justify-center p-2",
          "bg-gradient-to-br from-gray-50 to-gray-100"
        )}
      >
        <div
          className={classNames(
            "w-full mx-auto bg-white animate-scale-in",
            isMobile
              ? "min-h-screen max-w-none"
              : "max-w-[calc(100px+24rem)] rounded-xl shadow-lg border border-gray-100"
          )}
        >
          <Navbar
            orgName={primaryOrg?.name || "My Organization"}
            showOrgDropdown={true}
            className={isMobile ? "" : "rounded-t-xl"}
            disabled={isLoading || isFinishing}
            disableLogout={false}
          />
          <div className="p-5">
            <ServiceLocationStep
              onBack={handleBackAction}
              onFinish={(locationType, offerType, summary) => {
                setIsLoading(true);
                setIsFinishing(true);
                setBusinessLocationType(locationType);
                setBusinessOfferType(offerType);
                setBusinessSummary(summary);

                // Create brand details from entered data
                const brandDetails = {
                  bussinesName: orgName, // Use organization name as business name
                  brandSummary: summary,
                  serviceLocation: locationType,
                  offeringType: offerType,
                  brandVoice: "", // Add empty brand voice if not available
                  brandDetailSkip: true, // We're not skipping the details
                };

                // Store for potential API calls
                localStorage.setItem(
                  "businessDetails",
                  JSON.stringify(brandDetails)
                );

                // Call updateOrganizationReq endpoint with brand details
                if (primaryOrg?.id) {
                  updateOrganizationReq(primaryOrg.id, null, brandDetails, true)
                    .then(async () => {
                      const redirectUrl =
                        noSubscription
                          ? "/calendar?sub-success=true&tier=free"
                          : "/calendar";
                      window.location.replace(redirectUrl);
                    })
                    .catch((error) => {
                      toastError(
                        "Failed to save business details. Please try again."
                      );
                      setIsLoading(false);
                      setIsFinishing(false);
                    });
                } else {
                  toastError("Workspace not found. Please try again.");
                  setIsLoading(false);
                  setIsFinishing(false);
                }
              }}
              isLoading={isLoading}
              initialLocationType={businessLocationType}
              initialOfferType={businessOfferType}
              initialSummary={businessSummary}
            />
          </div>
        </div>
      </div>
    );
  };

  // OnboardingStepContainers integration
  const { renderStepContainers } = useOnboardingStepContainers({
    // Pass the skip flags from primaryOrg
    createWorkspaceSkip: primaryOrg?.createWorkspaceSkip || false,
    purchaseSkip: primaryOrg?.purchaseSkip || false,
    analyzeSkip: primaryOrg?.analyzeSkip || false,
    // Pass the organizations array to check if it's empty
    organizations: globalUser?.organizations || [],
    // Organization details
    orgName,
    setOrgName,
    orgUrl,
    setOrgUrl,
    businessType,
    setBusinessType,
    businessTypeError,
    nameError,
    urlError,
    companySize,
    setCompanySize,
    companySizeError,
    userRole,
    setUserRole,
    userRoleError,
    referralSource,
    setReferralSource,
    referralSourceError,
    setOrgLogo,
    orgLogo,
    subscriptionPlan,
    setSubscriptionPlan,
    channelCount,
    setChannelCount,
    planType,
    setPlanType,
    setBusinessWebsite,
  });
 
  // Hidden file input for logo uploads
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Render different UI based on current step
  if (currentStep === 3) {
    // Render BusinessInfoForm outside of OnboardingLayout
    return renderBusinessInfoStep();
  }

  if (currentStep === 4) {
    // Render ServiceLocationStep outside of OnboardingLayout
    return renderServiceLocationStep();
  }

  // For all other steps, use the standard OnboardingLayout
  return (
    <div>
      <OnboardingLayout
        orgName={globalUser?.primaryOrganization}
        disableDropdown={showOrganization || false}
        disableLogout={false}
        showOrgDropdown={showOrganization || false}
        isWideLayout={currentStep === 2}
      >
        {/* Render standard steps using onboarding containers */}
        {renderStepContainers(
          currentStep,
          handleStepNext,
          handleBackAction,
          isLoading,
          isBackLoading,
          isFirstStepSubmitting,
          isSecondStepSubmitting,
          isSubscriptionStepSubmitting
        )}
      </OnboardingLayout>
    </div>
  );
};

export default OnBoard;
