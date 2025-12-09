import { FC, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import styles from "@/components/routes/settings/settings.module.scss";
import classNames from "classnames";
import UploadIcon from "@/icons/upload.svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import BusinessUpgradeModal from "../../modals/business-upgrade-modal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  OnboardStore,
  primaryOrg,
  useModalStore,
  useOnboardStore,
  useUserStore,
} from "../../../store";
import { UniqueIdWrap } from "./UniqueId";
import ProfileImage from "@/imgs/profile.png";
import PlusIcon from "@/icons/plus.svg";
import SecurityIcon from "@/icons/security.svg";
import BookIcon from "@/icons/book.svg";
import Openlink from "@/icons/linkopen.svg";
import OpenLinkIcon from "@/icons/openlinklight.svg";
import RollBackIcon from "@/icons/rollback.svg";
import ChatIcon from "@/icons/chat.svg";
import { dummyDataSocials, socialsIcons } from "./Socials";
// import ResetTokensModal from "@/components/modals/reset-tokens";
import CreditPacksModal from "@/components/modals/credit-packs-modal";
import CrownIcon from "@/icons/prem-crown-2.svg";
import { formatNumber } from "@/utils/handlers";
import { orgById } from "./Organization";
import {
  createCheckoutSession,
  getPortal,
  getUser,
  reactivateSubscription,
  upgradeSubscription,
} from "@/utils/api.service";
import toast from "react-hot-toast";
import { handleErrorRequest } from "@/utils/error-handler";
import { toastError, toastInfo, toastSuccess } from "@/utils/toasters";
import { SocialMedia } from "@/utils/api.types";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";
import moment from "moment";
import useWindowSize from "@/utils/use-window-size";
// import RemoveExtraSlotsModal from "@/components/modals/removeslotmodal";
import MinusIcon from "@/icons/minus.svg";
// import ExtraSlotsModal from "@/components/modals/extraslotsmodal";
import { useRouter } from "next/navigation";
// import UpgradeModal from "@/components/modals/upgrademodal";
// import ExtraSeatsModal from "@/components/modals/extraseatsmodal";
import { Skeleton } from "@/components/ui/skeleton";
// import ManagePlan from "@/components/modals/manage-plan";

export const BillingSkeleton: FC = () => {
  return (
    <div className={styles.billing}>
      {/* Business Plan Section */}
      <div className={styles.wr}>
        <div className={styles.wrleft}>
          {/* Plan Info Section */}
          <div className={styles.billingwrap}>
            <div className={styles.centeredContent}>
              <div className={styles.divider}>
                <div className={styles.left}>
                  <Skeleton className="h-6 w-32 mb-1" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <div className={styles.right}>
                  <Skeleton className="h-10 w-32" />
                </div>
              </div>
            </div>
          </div>

          {/* Tokens Consumed Section */}
          <div className={styles.billingwrap}>
            <div className={styles.centeredContent}>
              <div className={styles.divider}>
                <div className={styles.left}>
                  <div className={styles.consemed}>
                    <div className={styles.liner}>
                      <Skeleton className="h-5 w-32 mb-1" />
                      <Skeleton className="h-5 w-16" />
                    </div>
                    <Skeleton className="h-6 w-24" />
                  </div>
                </div>
                <div className={styles.right}>
                  <Skeleton className="h-10 w-32" />
                </div>
              </div>

              {/* Progress Bar */}
              <div className={styles.progress}>
                <Skeleton className="h-2 w-full" />
              </div>
              <Skeleton className="h-4 w-64 mt-1" />

              {/* Add-on Credits Section Skeleton */}
              <div className={styles.divider} style={{ marginTop: '24px' }}>
                <div className={styles.left}>
                  <div className={styles.consemed}>
                    <div className={styles.liner}>
                      <Skeleton className="h-5 w-32 mb-1" />
                      <Skeleton className="h-5 w-12" />
                    </div>
                    <Skeleton className="h-6 w-16" />
                  </div>
                </div>
              </div>
              
              {/* Add-on Credits Progress Bar Skeleton */}
              <div className={styles.progress} style={{ marginTop: '16px' }}>
                <Skeleton className="h-2 w-full" />
              </div>
              <Skeleton className="h-4 w-full mt-2" />
            </div>
            <div className={styles.bottomWrap}>
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        </div>

        {/* Right Side Info Box */}
        <div className={styles.wrright}>
          <div className={classNames(styles.socialswrapper, styles.second)}>
            <Skeleton className="h-6 w-6 mb-2" />
            <Skeleton className="h-6 w-48 mb-2" />
            <Skeleton className="h-4 w-full mb-1" />
            <Skeleton className="h-4 w-full mb-4" />
            <Skeleton className="h-48 w-full mb-4" /> {/* Video placeholder */}
            <div className={styles.viewarticle}>
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Plan Details Section */}
      <div className={classNames(styles.billingwrap, styles.alone)}>
        <div className={styles.centeredContent}>
          <div className={classNames(styles.divider, styles.start)}>
            <div className={styles.left}>
              <Skeleton className="h-7 w-24 mb-1" />
              <Skeleton className="h-5 w-32" />
            </div>
            <div className={styles.right}>
              <div className={styles.connectedSocials}>
                {/* Social icons placeholders */}
                {Array(6)
                  .fill(0)
                  .map((_, i) => (
                    <Skeleton key={i} className="h-8 w-8 mr-2" />
                  ))}
              </div>
            </div>
          </div>

          {/* Plan details */}
          <div className={styles.planDetails}>
            <Skeleton className="h-5 w-full mb-1" />
            <Skeleton className="h-4 w-48 mb-2" />
            <Skeleton className="h-5 w-full mb-1" />
            <Skeleton className="h-4 w-48 mb-2" />
          </div>

          <div className={styles.divider}>
            <div className={styles.left}>
              <Skeleton className="h-4 w-full mb-1" />
              <Skeleton className="h-4 w-full" />
            </div>
            <div className={styles.right}>
              <Skeleton className="h-10 w-36 mr-2" />
              <Skeleton className="h-10 w-36" />
            </div>
          </div>
        </div>

        <div className={styles.bottomWrap}>
          <div className={styles.divider}>
            <div className={styles.left}>
              <Skeleton className="h-5 w-72" />
            </div>
            <div className={styles.right}>
              <Skeleton className="h-10 w-40" />
            </div>
          </div>
        </div>
      </div>

      {/* Cancellation Section */}
      <div className={classNames(styles.billingwrap, styles.alone)}>
        <div className={styles.centeredContent}>
          <div className={classNames(styles.divider)}>
            <div className={styles.left}>
              <div className={styles.normalText}>
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-full mb-1" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
            <div className={styles.right}>
              <Skeleton className="h-10 w-36 mr-2" />
              <Skeleton className="h-10 w-40" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BillingHandler: FC = () => {
  const [socials, setSocials] = useState<typeof dummyDataSocials>(
    dummyDataSocials.filter((d) => !d.comingsoon)
  );
  const openIntercom = () => {
    if (window && (window as any).Intercom) {
      (window as any).Intercom("show");
    }
  };
  const router = useRouter();
  const { subscriptionDetails } = useOnboardStore();
  const { width } = useWindowSize();

  const { globalUser, setGlobalUser, globalDetails } = useUserStore();
  const { setShowModal } = useModalStore();

  const [planLoading, setPlanLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [animates, setAnimate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingUpgrade, setPendingUpgrade] = useState<boolean | null>(null); 


  const handleUpgradeClick = (upgrade: boolean) => {
    setPendingUpgrade(upgrade);
    setShowConfirmModal(true);
  };

  const confirmUpgrade = async () => {
    if (pendingUpgrade === null || !globalUser?.subscription) return;
    
    try {
      setPlanLoading(true);
      setShowConfirmModal(false);

      const planTier = globalUser?.subscription?.planTier || '';
      const newBillingPeriod = pendingUpgrade ? "ANNUAL" : "MONTHLY";

      await upgradeSubscription({
        planTier: planTier as "CREATOR" | "BUSINESS" | "AGENCY",
        billingPeriod: newBillingPeriod,
      });

      // Refetch user data to get updated subscription info
      const updatedUser = await getUser();
      if (updatedUser) {
        setGlobalUser({
          ...updatedUser,
          connectedSocialsByName: updatedUser.allConnectedSocials?.reduce(
            (acc: any, social: any) => {
              acc[social.socialName] = social;
              return acc;
            },
            {} as Record<string, any>
          ),
        });
      }


      setPlanLoading(false);
      setPendingUpgrade(null);
      toastSuccess("Success", `Successfully ${pendingUpgrade ? 'upgraded to yearly' : 'downgraded to monthly'} billing!`);
    } catch (e) {
      setPlanLoading(false);
      setShowConfirmModal(false);
      setPendingUpgrade(null);
      toastError("Payment Error", handleErrorRequest(e));
    }
  };

  const getPortalLink = async () => {
    try {
      setPortalLoading(true);
      const portal = await getPortal("/calendar");
      setPortalLoading(false);
      if (portal?.url) {
        window.open(portal.url, "_blank");
      }
    } catch (e) {
      setPortalLoading(false);
      toastError("Billing Portal", handleErrorRequest(e));
    }
  };

  useEffect(() => {
    let org = primaryOrg();

    if (org && org?.profile.length && org?.profile[0x0].linkedaccounts.length) {
      setSocials(
        (k) =>
          k?.map((data) =>
            org.profile[0x0].linkedaccounts.find(
              (l) => l.socialname === data.social
            )
              ? { ...data, connected: true }
              : data
          ) || []
      );
    }
  }, [globalUser]);

  useEffect(() => {
    if (width > 0x0 && globalUser && !animates) {
      setTimeout(() => {
        setAnimate(true);
      }, 300);
    }
  }, [width, globalUser]);

  const organization = useMemo(
    () => orgById(globalUser?.primaryOrganization),
    [globalUser]
  );

  const socialByPlatform = (platform: string): SocialMedia | null => {
    return (
      organization?.profile[0x0].linkedaccounts.find(
        (s) => s.socialname === platform.toUpperCase()
      ) ?? null
    );
  };

  const parseIso = (
    date?: string | null,
    format: string = "MMM DD, YYYY"
  ): string | null => {
    if (!date) return null;
    return moment(date).format(format);
  };

  const handleReactivateSubscription = async () => {
    try {
      setLoading(true);
      const result = await reactivateSubscription();
      setLoading(false);
      if (result) {
        globalUser &&
          setGlobalUser({
            ...globalUser,
            organizations: globalUser.organizations.map((org) => {
              if (org.id === organization?.id) {
                return {
                  ...org,
                  cancelAtPeriodEnd: false,
                };
              }
              return org;
            }),
          });
        toastSuccess(
          "Reactivate Subscription",
          "Subscription has been reactivated successfully"
        );
      }
    } catch (e) {
      setLoading(false);
      toastError("Reactivate Subscription", handleErrorRequest(e));
    }
  };

  console.log('globalUser', globalUser,globalUser?.subscription)
  return (
    (globalUser && organization && (
      <>
        {/* <RemoveExtraSlotsModal
          onrequestclose={() => {
            setShowModal("showRemoveExtraSlotsModal", false);
          }}
        /> */}
        {/* <ExtraSlotsModal
          onrequestclose={() => setShowModal("showExtraSlotsModal", false)}
        /> */}
        {/* <ExtraSeatsModal /> */}
        {/* <SubscriptionModal /> - Now rendered globally in _app.tsx */}
        <CreditPacksModal
          onrequestclose={() => setShowModal("showCreditPacksModal", false)}
        />
        {!globalUser.subscription ? (
          <div className={styles.billing}>
            <div className={styles.billingwrap}>
              <div className={styles.centeredContent}>
                <div className={styles.divider}>
                  <div className={styles.left}>
                    <span>Free Plan</span>
                    <div className={classNames(styles.label, styles.active)}>
                      Active
                    </div>
                  </div>
                  <div className={styles.right}>
                    <Button
                      className={styles.pgradecro}
                      disabled={planLoading}
                      onClick={() => setShowModal("showBusinessUpgradeModal", true)}
                    >
                      <CrownIcon />
                      <span>Upgrade to Business</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.billing}>
            <div className={styles.wr}>
              <div className={styles.wrleft}>
                <div className={styles.billingwrap}>
                  <div className={styles.centeredContent}>
                    <div className={styles.divider}>
                      <div className={styles.left}>
                        <span>{globalUser?.subscription?.planTier?.charAt(0).toUpperCase() + globalUser?.subscription?.planTier?.slice(1).toLowerCase()} Plan</span>
                        <div
                          className={classNames(styles.label, styles.active)}
                        >
                          {globalUser?.subscription?.status === 'TRIALING' ? 'Free Trial' : globalUser?.subscription?.status === 'ACTIVE' ? 'Active' : globalUser?.subscription?.status}
                        </div>
                      </div>
                      <div className={styles.right}>
                        <button
                          className={classNames(styles.button, styles.portal)}
                          onClick={() => getPortalLink()}
                          disabled={portalLoading}
                        >
                          {portalLoading ? (
                        <span>Loading...</span>
                          ) : (
                            <>
                              <span>Billing Portal</span>
                              <OpenLinkIcon />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={styles.billingwrap}>
                  <div className={styles.centeredContent}>
                    <div className={classNames(styles.divider, styles.tokens)}>
                      <div className={styles.left}>
                        <div className={styles.consemed}>
                          <div className={styles.liner}>
                            <span>Monthly credits</span>
                            <div className={classNames(styles.label)}>
                              {(
                                (globalUser?.creditBalance?.monthlyCreditsUsed /
                                  globalUser?.creditBalance?.monthlyCreditsTotal) *
                                100
                              ).toFixed(1)}
                              %
                            </div>
                          </div>
                          <span>{formatNumber(globalUser?.creditBalance?.monthlyCreditsUsed)} / {formatNumber(globalUser?.creditBalance?.monthlyCreditsTotal)}</span>
                        </div>
                      </div>
                      <div className={styles.right}>
                        <button
                          className={styles.button}
                          onClick={() => setShowModal("showCreditPacksModal", true)}
                        >
                         
                          <span>Get add-on credits</span>
                        </button>
                      </div>
                    </div>

                    <div className={styles.progress}>
                      <div
                        className={styles.progressbar}
                        style={{
                          width: `${
                            animates
                              ? (globalUser?.creditBalance?.monthlyCreditsUsed /
                                  globalUser?.creditBalance?.monthlyCreditsTotal) *
                                100
                              : 0x0
                          }%`,
                        }}
                      ></div>
                    </div>
                    <span className={styles.smalltext}>
                      {formatNumber(globalUser?.creditBalance?.monthlyCreditsUsed)} used of{" "}
                      {formatNumber(globalUser?.creditBalance?.monthlyCreditsTotal)}
                    </span>

                    {/* Add-on Credits Section */}
                    <div className={classNames(styles.divider, styles.tokens)} style={{ marginTop: '24px' }}>
                      <div className={styles.left}>
                        <div className={styles.consemed}>
                          <div className={styles.liner}>
                            <span>Add-on credits</span>
                            <div className={classNames(styles.label, styles.discount)}>
                              {globalUser?.creditBalance?.addonCreditsBalance > 0 ? (
                                  (globalUser?.creditBalance?.addonCreditUsed / globalUser?.creditBalance?.addonCreditsBalance) *
                                  100
                                ).toFixed(2) : '0.00'}%
                             
                            </div>
                          </div>
                          <span>{formatNumber(globalUser?.creditBalance?.addonCreditUsed)} / {formatNumber(globalUser?.creditBalance?.addonCreditsBalance)}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Progress bar for addon credits - always visible */}
                    <div className={styles.progress} style={{ marginTop: '16px' }}>
                      <div
                        className={`${styles.progressbar} ${styles.addonProgressbar}`}
                        style={{
                          width: `${
                            animates && globalUser?.creditBalance?.addonCreditsBalance > 0
                              ? (globalUser?.creditBalance?.addonCreditUsed / globalUser?.creditBalance?.addonCreditsBalance) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                 
                    
                    <div className={styles.smalltext} style={{ marginTop: '8px' }}>
                      {formatNumber(globalUser.creditBalance.addonCreditUsed)} used of {formatNumber(globalUser.creditBalance.addonCreditsBalance)} add-on credits. Purchase more to continue generating beyond your monthly plan.
                    </div>
                   
                  </div>
                  <div className={styles.bottomWrap}>
                    <div className={styles.smalltext}>
                      Credits will reset automatically every month.
                    </div>
               
                  </div>
                </div>
              </div>

              <div className={styles.wrright}>
                <div
                  className={classNames(styles.socialswrapper, styles.second)}
                >
                  <BookIcon />
                  <h3>Learn about Credits consumption</h3>
                  <p>
                    Understand how Kleo AI Assistant utilizes Credits and how
                    Credits consumption works.
                  </p>
                  <div
                    className={`${styles.videoSquare} cursor-pointer`}
                    onClick={() => {
                      window.open(
                        "https://support.mykleo.ai/en/articles/11072267-understanding-token-consumption",
                        "_blank"
                      );
                    }}
                  >
                    <img src="/imgs/consumption-thumb.png" alt="" />
                  </div>
                  <div
                    className={`${styles.viewarticle} cursor-pointer`}
                    onClick={() => {
                      window.open(
                        "https://support.mykleo.ai/en/articles/11072267-understanding-token-consumption",
                        "_blank"
                      );
                    }}
                  >
                    <span>View Article</span>
                    <button>
                      <Openlink />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* {(globalUser.subscription.billingPeriod === "MONTHLY" && (
              <div className={classNames(styles.billingwrap, styles.alone)}>
                <div className={styles.centeredContent}>
                  <div className={classNames(styles.divider, styles.start)}>
                    <div className={styles.left}>
                     {globalUser.subscription.cancelAtPeriodEnd ? <span>
                        $0
                      </span>: <span>
                        ${formatNumber(globalUser?.totalPaid ?? 0, true)}
                      </span>}
                      <div className={classNames(styles.label)}>
                        Monthly Charge
                      </div>
                      {globalUser.subscription.status === "TRIALING" ? (
                        <div
                          className={classNames(styles.label, styles.freetrial)}
                        >
                          Free Trial
                        </div>
                      ) : null}
                    </div>
                    <div className={styles.right}>
                      <div className={styles.connectedSocials}>
                        {socials.map((social, i) => (
                          <div
                            className={classNames(
                              styles.social,
                              socialByPlatform(social.social) &&
                                styles.connected
                            )}
                            key={i}
                          >
                            {socialsIcons[social.social]}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

        

             
                </div>
             
              </div>
            )) ||
              null} */}

           

            <div className={classNames(styles.billingwrap, styles.alone)}>
              <div className={styles.centeredContent}>
                {/* Top row - Price and badge */}
                <div className={styles.priceSection}>
                  <span className={styles.price}>
                    ${formatNumber(globalUser?.subscription.price ?? 0, true)}
                  </span>
                  <div className={classNames(styles.label, styles.monthlyInvoice)}>
                    {globalUser.subscription.billingPeriod === "MONTHLY" ? "Monthly invoice" : "Yearly invoice"}
                  </div>
                </div>
                
                {/* Middle section - Description text */}
                <div className={styles.planChangeText}>
                  <p>
                    Need to make changes to your plan? Manage your subscription and your invoice will 
                    automatically update for the next billing cycle.
                  </p>
                </div>

              </div>
              
              {/* Bottom row - Invoice date and actions */}
              <div className={styles.bottomWrap}>
                <div className={classNames(styles.divider, styles.bottomRow)}>
                  <div className={styles.left}>
                    <p>
                      Your next payment is due on <strong>{parseIso(globalUser?.subscription?.currentPeriodEnd) ?? "-"}</strong>
                    </p>
                  </div>
                  <div className={styles.rightActions}>
                    {globalUser?.subscription?.billingPeriod === "MONTHLY" && (
                      <div className={styles.promoOffer}>
                        🎉 <span>2 months free</span>
                      </div>
                    )}
                    <button
                      className={styles.upgradeToYearly}
                      onClick={() => handleUpgradeClick(globalUser?.subscription?.billingPeriod === "MONTHLY")}
                      disabled={planLoading}
                    >
                              {planLoading ? (
                      <span>Loading...</span>
                      ) : (
                        <span style={{fontSize:'12px'}}>
                          {globalUser?.subscription?.billingPeriod === "MONTHLY" 
                            ? "Upgrade to yearly" 
                            : "Downgrade to monthly"}
                        </span>
                      )}
                    </button>
                    <button
                      className={styles.manageSubscription}
                      onClick={() => setShowModal("showSubscriptionModal", true)} 
                    >
                  <span style={{fontSize:'12px'}}>Manage Subscription</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
          <DialogContent className="sm:max-w-[520px] p-8 gap-0 bg-white border-0 shadow-lg rounded-xl">
            

            <div className="space-y-6">
              {/* Header */}
              <div className="space-y-2">
                <DialogTitle className="text-xl font-semibold text-gray-900">
                  {pendingUpgrade ? "Switch to yearly plan" : "Switch to monthly plan"}
                </DialogTitle>
                <DialogDescription className="text-gray-600 text-sm">
                  {pendingUpgrade 
                    ? "Get the best rate and skip monthly renewals."
                    : "Switch to monthly billing for more flexibility."
                  }
                </DialogDescription>
              </div>

              {/* Plan Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {(globalUser?.subscription?.planTier || 'Business').charAt(0).toUpperCase() + (globalUser?.subscription?.planTier || 'Business').slice(1).toLowerCase()}
                </h3>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">New billing period</span>
                  <span className="text-gray-900">
                    {pendingUpgrade 
                      ? `${parseIso(globalUser?.subscription?.currentPeriodEnd, "MMM DD, YYYY")} - ${parseIso(moment(globalUser?.subscription?.currentPeriodEnd).add(1, 'year').toISOString(), "MMM DD, YYYY")}`
                      : `${parseIso(globalUser?.subscription?.currentPeriodEnd, "MMM DD, YYYY")} - ${parseIso(moment(globalUser?.subscription?.currentPeriodEnd).add(1, 'month').toISOString(), "MMM DD, YYYY")}`
                    }
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total</span>
                  <span className="text-gray-900">
                    ${(() => {
                      // Define base monthly prices for each plan tier
                      const basePricing = {
                        'CREATOR': 49,
                        'BUSINESS': 99,
                        'AGENCY': 199
                      };
                      
                      const planTier = globalUser?.subscription?.planTier as keyof typeof basePricing;
                      const baseMonthlyPrice = basePricing[planTier] || 99; // Default to Business if unknown
                      
                      if (pendingUpgrade) {
                        // Switching to yearly - show total yearly amount
                        const yearlyTotal = baseMonthlyPrice * 12;
                        return formatNumber(yearlyTotal, true);
                      } else {
                        // Switching to monthly - show monthly amount
                        return formatNumber(baseMonthlyPrice, true);
                      }
                    })()} / {pendingUpgrade ? 'year' : 'month'}
                  </span>
                </div>
              </div>

              {/* Due Amount */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">
                    Due {globalUser?.subscription?.currentPeriodEnd 
                      ? (() => {
                          const dueDate = new Date(globalUser?.subscription?.currentPeriodEnd);
                          const currentYear = new Date().getFullYear();
                          const dueYear = dueDate.getFullYear();
                          return dueDate.toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: dueYear !== currentYear ? 'numeric' : undefined
                          });
                        })()
                      : ''}
                  </span>
                  <span className="text-lg font-semibold text-gray-900">
                    ${(() => {
                      // Define base monthly prices for each plan tier
                      const basePricing = {
                        'CREATOR': 49,
                        'BUSINESS': 99,
                        'AGENCY': 199
                      };
                      
                      const planTier = globalUser?.subscription?.planTier as keyof typeof basePricing;
                      const baseMonthlyPrice = basePricing[planTier] || 99; // Default to Business if unknown
                      
                      if (pendingUpgrade) {
                        // Switching to yearly - show total yearly amount
                        const yearlyTotal = baseMonthlyPrice * 12;
                        return formatNumber(yearlyTotal, true);
                      } else {
                        // Switching to monthly - show monthly amount
                        return formatNumber(baseMonthlyPrice, true);
                      }
                    })()}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <Button
                onClick={confirmUpgrade}
                disabled={planLoading}
                className="w-full h-12 bg-black hover:bg-gray-800 text-white font-medium rounded-lg transition-colors"
              >
                {planLoading ? (
                  <div className="flex items-center gap-2">
                    <LottieSvg
                      className="w-5 h-5"
                      color="white"
                      autoPlay
                      loop
                      trigger
                      lottieJson={LottieLoadingJson}
                    />
                    <span>Processing...</span>
                  </div>
                ) : (
                  <span>
                    {pendingUpgrade ? "Switch and pay now" : "Switch to monthly"}
                  </span>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        <BusinessUpgradeModal />
      </>
    )) ||
    null
  );
};
