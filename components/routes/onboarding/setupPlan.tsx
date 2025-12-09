import FacebookIcon from "@/icons/onboard/facebook.svg";
import XIcon from "@/icons/onboard/x.svg";
import PinterestIcon from "@/icons/onboard/pinterest.svg";
import GoogleIcon from "@/icons/onboard/google.svg";
import LinkedinIcon from "@/icons/onboard/linkedin.svg";
import InstgramIcon from "@/icons/onboard/instagram.svg";
import CheckIcon from "@/icons/onboard/check.svg";
import CrossIcon from "@/icons/onboard/cross.svg";
import LottieLoadingJson from "@/lottie/loading-lottie.json";
import { LottieSvg } from "@/components/lottie/lottie";
import styles from "./style/PlanSelection.module.scss";
import { Button } from "@/components/ui/button";
import { FC, useMemo, useState, useEffect } from "react";
import { useOnboardStore, useUserStore } from "../../../store";
import {
  createCheckoutSession,
  createOrganizationReq,
  getUser,
  skipOnboarding,
} from "@/utils/api.service";
import { toastError } from "@/utils/toasters";
import { handleErrorRequest } from "@/utils/error-handler";
import { toast } from "sonner";
import { Loading } from "./loading";
import { numberToDollar } from "@/utils/formater";
import { useRouter } from "next/router";
import { orgById } from "../settings/Organization";
import classNames from "classnames";
import Image from "next/image";

export type Channel =
  | "FACEBOOK"
  | "INSTAGRAM"
  | "PINTEREST"
  | "LINKEDIN"
  | "GOOGLE"
  | "X";

const monthlyCostPerChannel = 18;
const yearlyCostPerChannel = 180;

export const SetupPlan: FC<{
  continueSlide: () => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}> = ({ setLoading, loading, continueSlide }) => {
  // Check if we're on a mobile device
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    // Set initial value
    checkMobile();

    // Add event listener for window resize
    window.addEventListener("resize", checkMobile);

    // Cleanup
    return () => window.removeEventListener("resize", checkMobile);
  }, []);
  const router = useRouter();
  const { cancel } = router.query;
  const { globalUser, globalDetails, setGlobalUser } = useUserStore();
  const {
    workspaceFile,
    workspaceDetails,
    setSwiperControll,
    companyDetails,
    subscriptionDetails,
    setSubscriptionDetails,
    setWorkspaceDetails,
  } = useOnboardStore();

  const [planLoading, setPlanLoading] = useState(false);

  const primaryOrg = useMemo(() => {
    if (!globalUser?.primaryOrganization) return null;
    return orgById(globalUser?.primaryOrganization);
  }, [globalUser?.primaryOrganization]);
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
  const onSetupPlan = async () => {
    try {
      setPlanLoading(true);

      await handleGetUser();

      const { payment, channels } = subscriptionDetails;
      const payResult = await createCheckoutSession(
        "KLEO",
        payment === "annually" ? "YEARLY" : "MONTHLY",
        channels.length,
        0x0,
        !globalUser?.doneTrial
      );
      if (payResult && payResult?.paymentLink) {
        window.location.href = payResult.paymentLink;
      } else {
        setPlanLoading(false);
      }
    } catch (e) {
      setPlanLoading(false);
      toastError("Payment Error", handleErrorRequest(e));
    }
  };

  const handleSkipOnboard = async () => {
    setLoading(true);
    try {
      // Skip onboarding with company details if they're completely filled out
      const hasCompleteCompanyDetails =
        companyDetails.howdidhear.length > 0 &&
        companyDetails.size.length > 0 &&
        companyDetails.role.length > 0;

      await skipOnboarding(
        globalUser?.primaryOrganization ?? "",
        hasCompleteCompanyDetails ? companyDetails : {}
      );

      // Refresh user data and continue to next slide
      await handleGetUser();
      continueSlide();
    } catch (e) {
      // Reset to first slide on error
      setSwiperControll(2);
      setLoading(false);
      toastError("User onboarding failed", handleErrorRequest(e));
    } finally {
      // Ensure loading state is reset if continueSlide doesn't handle it
      if (!continueSlide) {
        setLoading(false);
      }
    }
  };

  const toggleChannel = (channel: Channel) => {
    if (
      subscriptionDetails.plan === "kleoFree" ||
      (subscriptionDetails.channels.length === 1 &&
        subscriptionDetails.channels.includes(channel))
    ) {
      return;
    }
    const isSelected = subscriptionDetails.channels.includes(channel);
    setSubscriptionDetails({
      ...subscriptionDetails,
      channels: isSelected
        ? subscriptionDetails.channels.filter((ch) => ch !== channel)
        : [channel, ...subscriptionDetails.channels],
    });
  };
  const handleSocialIcon = (channel: Channel) => {
    return subscriptionDetails.plan === "kleoFree" ||
      subscriptionDetails.channels.includes(channel)
      ? styles.isActive
      : "";
  };
  const handlePlan = (plan: any) => {
    if (plan === "basic") {
      setSubscriptionDetails({
        channels: subscriptionDetails.channels,
        plan: "kleoFree",
        payment: subscriptionDetails.payment,
      });
    } else {
      setSubscriptionDetails({
        channels: subscriptionDetails.channels,
        payment: subscriptionDetails.payment,
        plan: "kleoYearly",
      });
    }
  };
  const handlePayment = (payment: any) => {
    setSubscriptionDetails({
      ...subscriptionDetails,
      payment,
    });
  };
  const calculateCosts = useMemo(() => {
    const numChannels = subscriptionDetails.channels.length;
    const monthlyCost = numChannels * monthlyCostPerChannel;
    const yearlyCost = numChannels * yearlyCostPerChannel;
    const yearlyWithoutDiscount = numChannels * 12 * monthlyCostPerChannel;
    const perMonthWithDiscount = yearlyCost / 12;
    const peryearWithDiscount = perMonthWithDiscount * 12;

    return {
      monthlyCost: numberToDollar(monthlyCost),
      yearlyCost: numberToDollar(yearlyCost),
      yearlyWithoutDiscount: numberToDollar(yearlyWithoutDiscount),
      perMonthWithDiscount: numberToDollar(perMonthWithDiscount),
      peryearWithDiscount: numberToDollar(peryearWithDiscount),
    };
  }, [subscriptionDetails.channels]);
  const disableTabBasicPlan =
    subscriptionDetails.plan === "kleoFree" ? true : false;
  const buttonDisabled =
    subscriptionDetails.channels.length === 0 ||
    !subscriptionDetails.plan ||
    !subscriptionDetails.payment;

  const priceMonthly = (discount: boolean) => {
    return (
      ((globalDetails?.amountPerChannel ?? 0x0) -
        (discount ? globalDetails?.discountInChannel ?? 0x0 : 0x0)) *
      subscriptionDetails.channels.length
    );
  };

  if (loading) {
    return <Loading isAnalyzing={false} />;
  }
  return (
    <div className={styles.container}>
      <div className={styles.descriptionContainer}>
        <div className={styles.title}>Select your plan</div>
        {/* <div className={styles.subtitle}>
          Select your plan based on your social media presence
        </div> */}
      </div>
      <div
        className={classNames(
          styles.plansContainer,
          subscriptionDetails.plan === "kleoFree" ? styles.disabled : ""
        )}
      >
        <div
          onClick={() => {
            handlePayment("monthly");
          }}
          className={`${styles.monthlyLabel} ${
            subscriptionDetails.payment === "monthly"
              ? styles.isActiveLabel
              : ""
          }`}
        >
          Monthly
        </div>
        <div
          onClick={() => {
            // if (disableTabBasicPlan) return;
            handlePayment("annually");
          }}
          className={`${styles.annualLabel} ${
            subscriptionDetails.payment === "annually"
              ? styles.isActiveLabel
              : ""
          }`}
        >
          Annually <span>🎉 2 months free</span>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.selectChannels}>
          Select Channels
          <div className={styles.channelCount}>
            {subscriptionDetails.plan === "kleoFree"
              ? 0x6
              : subscriptionDetails.channels.length}
          </div>
        </div>
        <div className={styles.channelIcons}>
          <span
            className={`${styles.channelIconsItems} ${handleSocialIcon(
              "FACEBOOK"
            )}`}
            onClick={() => {
              toggleChannel("FACEBOOK");
            }}
          >
            <FacebookIcon />
          </span>
          <span
            className={`${styles.channelIconsItems} ${handleSocialIcon(
              "INSTAGRAM"
            )}`}
            onClick={() => {
              toggleChannel("INSTAGRAM");
            }}
          >
            <InstgramIcon />
          </span>
          <span
            className={`${styles.channelIconsItems} ${handleSocialIcon(
              "PINTEREST"
            )}`}
            onClick={() => {
              toggleChannel("PINTEREST");
            }}
          >
            <PinterestIcon />
          </span>
          <span
            className={`${styles.channelIconsItems} ${handleSocialIcon(
              "LINKEDIN"
            )}`}
            onClick={() => {
              toggleChannel("LINKEDIN");
            }}
          >
            <LinkedinIcon />
          </span>
          <span
            className={`${styles.channelIconsItems} ${handleSocialIcon(
              "GOOGLE"
            )}`}
            onClick={() => {
              toggleChannel("GOOGLE");
            }}
          >
            <GoogleIcon />
          </span>
          <span
            className={`${styles.channelIconsItems} ${handleSocialIcon("X")}`}
            onClick={() => {
              toggleChannel("X");
            }}
          >
            <XIcon />
          </span>
        </div>
      </div>

      <div className={styles.infoPanel}>
        <div
          className={`${styles.planBox} ${
            subscriptionDetails.plan === "kleoFree"
              ? styles.isActivePlanBox
              : ""
          }`}
          onClick={() => {
            handlePlan("basic");
          }}
        >
          <div className={styles.planDetails}>
            <span className={styles.planName}>Basic</span>
            <div className={styles.planPrice}>Free</div>
            <p className={styles.planDescription}>
              Basic scheduling and posting features
            </p>
          </div>
          <div className={styles.planFeatures}>
            <div className={styles.featureText}>
              <span>
                <CheckIcon />
              </span>
              Unlimited scheduling and posting
            </div>
            <div className={styles.featureText}>
              <CrossIcon />
              No access to Kleo AI Assistant
            </div>
          </div>
        </div>

        <div
          className={`${styles.planBox} ${
            subscriptionDetails.plan === "kleoMonthly" ||
            subscriptionDetails.plan === "kleoYearly"
              ? styles.isActivePlanBox
              : ""
          }`}
          onClick={() => handlePlan("business")}
        >
          <div className={styles.planDetails}>
            <span className={styles.planName}>Business</span>
            <div className={styles.planPrice}>
              $
              {priceMonthly(
                subscriptionDetails.payment !== "monthly"
              ).toLocaleString()}
              <div className={styles.monthlyLabel} style={{
                padding: "0 0 0 5px",
                justifyContent: "left"
              }}>
                / Month <br />
                for {subscriptionDetails.channels.length} channels
              </div>
            </div>
            <p className={styles.planDescription}>
              Billed at{" "}
              {subscriptionDetails.payment === "monthly" ? (
                <>${(priceMonthly(false) * 1).toLocaleString()} Monthly</>
              ) : (
                <>
                  <span className={styles.lineThrough}>
                    ${(priceMonthly(false) * 12).toLocaleString()}
                  </span>{" "}
                  ${(priceMonthly(true) * 12).toLocaleString()} Yearly
                </>
              )}
            </p>
          </div>
          <div className={styles.planFeatures}>
            <div className={styles.featureText}>
              <span>
                <CheckIcon />
              </span>
              Unlimited scheduling and posting
            </div>
            <div className={styles.featureText}>
              <div style={{ width: "24px", height: "24px" }}>
                <img src={"/imgs/kleo-face.png"} alt="Kleo Assistant" />
              </div>
              Access to Kleo AI assistant
            </div>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        Prices are in USD; taxes may apply. Pricing is in beta and subject to
        change.
      </div>

      <div className={styles.finalOptions}>
        <Button
          className={styles.button}
          type="button"
          disabled={buttonDisabled || planLoading}
          onClick={async () => {
            if (subscriptionDetails.plan === "kleoFree") {
              await handleSkipOnboard();
            } else {
              onSetupPlan();
            }
          }}
        >
          {planLoading ? (
            <LottieSvg
              className={styles.loadingButton}
              color="white"
              autoPlay
              loop
              trigger
              lottieJson={LottieLoadingJson}
            />
          ) : (
            <>
              Continue
              {!globalUser?.doneTrial && subscriptionDetails.plan !== "kleoFree"
                ? " with a 7 day free trial"
                : ""}
            </>
          )}
        </Button>
        <span
          className={styles.exploreText}
          onClick={() => {
            window.open("https://www.mykleo.ai/pricing");
          }}
        >
          Explore all features
        </span>
      </div>
    </div>
  );
};
