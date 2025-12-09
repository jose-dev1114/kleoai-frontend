// import React, { useState, useRef, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
// import { Separator } from "@/components/ui/separator";
// import { BillingToggle } from "./components/BillingToggle";
// import { PlanCard } from "./components/PlanCard";
// // import { SummarySection } from "./components/SummarySection";
// import { useModalStore, useUserStore } from "../../../store";
// import { formatNumber } from "@/utils/handlers";
// import { createCheckoutSession } from "@/utils/api.service";
// import { Commitment } from "@/utils/api.types";
// import { toastError } from "@/utils/toasters";

// const ManagePlan = (): JSX.Element => {
//   const showManagePlanModal = useModalStore(
//     (state) => state.showManagePlanModal
//   );
//   const globalDetails = useUserStore((state) => state.globalDetails);
//   const globalUser = useUserStore((state) => state.globalUser);
//   const organizationInfo = globalUser?.organizations.find(
//     (x) => x.id === globalUser.primaryOrganization
//   );
//   const amountPerPacket =
//     ((globalDetails?.amountPerMember ?? 0x0) *
//       (organizationInfo?.seats ?? 0x0) +
//       ((globalDetails?.amountPerChannel ?? 0x0) -
//         (organizationInfo?.commitment === "MONTHLY"
//           ? 0
//           : globalDetails?.discountInChannel ?? 0x0))) *
//     (organizationInfo?.commitment === "MONTHLY" ? 1 : 12);
//   const setShowModal = useModalStore((state) => state.setShowModal);

//   // Map API commitment to UI billing cycle format
//   const mapCommitmentToBillingCycle = (
//     commitment: string | undefined
//   ): "monthly" | "annually" => {
//     if (!commitment) return "monthly"; // Default

//     // Handle both uppercase and lowercase formats
//     const lowerCaseCommitment = commitment.toLowerCase();
//     return lowerCaseCommitment.includes("month") ? "monthly" : "annually";
//   };

//   // Initialize all state from current user data
//   const [selectedPlan, setSelectedPlan] = useState<string>(
//     organizationInfo?.plan?.toUpperCase() === "FREETRIAL"
//       ? "BUSINESS"
//       : organizationInfo?.plan?.toUpperCase() || "FREE"
//   );
//   const [billingCycle, setBillingCycle] = useState<any>(
//     mapCommitmentToBillingCycle(organizationInfo?.commitment as any)
//   );
//   const [isLoading, setIsLoading] = useState(false);

//   // Current plan info (what the user currently has)
//   const currentPlan = organizationInfo?.plan?.toUpperCase() || "FREE";
//   const currentChannels = organizationInfo?.channelsLinkLimit || 0;
//   const currentPayment =
//     currentPlan === "FREE"
//       ? "0"
//       : formatNumber(
//           (organizationInfo?.channelsLinkLimit ?? 0) * amountPerPacket,
//           true
//         );

//   // Determine if the user is on a trial plan
//   const isOnTrial = currentPlan === "FREETRIAL";

//   // Initialize channel count with user's current channel count
//   const [channelCount, setChannelCount] = useState(currentChannels);
//   const [previousChannelCount, setPreviousChannelCount] =
//     useState(currentChannels);

//   // Remember initial state when modal opens
//   const initialPlan = organizationInfo?.plan?.toUpperCase() || "FREE";
//   const initialChannelCount = organizationInfo?.channelsLinkLimit || 0;
//   const initialBillingCycle = mapCommitmentToBillingCycle(
//     organizationInfo?.commitment as any
//   );

//   // Use effect to update the initial references when the modal opens

//   const calculatePricing = (channels: number) => {
//     if (billingCycle === "annually") {
//       const monthlyPrice = 15 * channels;
//       const yearlyPrice = monthlyPrice * 12;
//       const yearlyStrikethrough = 18 * channels * 12;
//       return {
//         monthlyPrice,
//         yearlyPrice,
//         yearlyStrikethrough: formatNumber(yearlyStrikethrough),
//         yearlyPriceFormatted: formatNumber(yearlyPrice),
//         savings: 36 * channels,
//       };
//     }
//     return {
//       monthlyPrice: 18 * channels,
//       yearlyPrice: 18 * channels * 12,
//       yearlyStrikethrough: null,
//       yearlyPriceFormatted: null,
//       savings: null,
//     };
//   };

//   const pricing = calculatePricing(channelCount);

//   // Plan data
//   const plans = [
//     {
//       name: "BASIC",
//       price: "Free",
//       description: "Basic scheduling and posting features",
//       features: [
//         { name: "No access to Kleo AI Assistant", available: false },
//         { name: "No Brand Voice access", available: false },
//         { name: "No team collaboration", available: false },
//         { name: "Multi-social publishing", available: true },
//         { name: "Manual scheduling and posting", available: true },
//       ],
//       highlighted: false,
//     },
//     {
//       name: "BUSINESS",
//       price: `$${pricing.monthlyPrice}`,
//       period: "/ Month",
//       channels: `for ${channelCount} channels`,
//       billing:
//         billingCycle === "annually"
//           ? `Billed at <s>$${pricing.yearlyStrikethrough}</s> $${pricing.yearlyPriceFormatted} yearly`
//           : "Billed monthly",
//       features: [
//         { name: "Access to Kleo AI assistant", available: true, isAI: true },
//         { name: "Brand Voice access", available: true },
//         { name: "Team collaboration", available: true },
//         { name: "Multi-social publishing", available: true },
//         { name: "Unlimited scheduling and posting", available: true },
//       ],
//       highlighted: false,
//     },
//   ];

//   // Social media icons
//   const socialIcons = [
//     { src: "/icons/manage-plan/--4.svg", alt: "Facebook" },
//     { src: "/icons/manage-plan/--3.svg", alt: "Instagram" },
//     { src: "/icons/manage-plan/--5.svg", alt: "Twitter" },
//     { src: "/icons/manage-plan/--6.svg", alt: "Pinterest" },
//     { src: "/icons/manage-plan/--1.svg", alt: "LinkedIn" },
//     { src: "/icons/manage-plan/--2.svg", alt: "Google" },
//   ];

//   const handlePlanSelect = (planName: string) => {
//     // Always work with uppercase plan names for consistency
//     const normalizedPlanName = planName.toUpperCase();

//     if (normalizedPlanName === "FREE") {
//       setPreviousChannelCount(channelCount);
//       setChannelCount(6);
//     } else if (selectedPlan === "FREE" && normalizedPlanName === "BUSINESS") {
//       setChannelCount(previousChannelCount);
//     }
//     setSelectedPlan(normalizedPlanName);
//   };

//   const handleChannelChange = (increment: boolean) => {
//     if (selectedPlan === "FREE") return;

//     const maxTotalChannels = 6;
//     const remainingChannels = maxTotalChannels - currentChannels;

//     if (increment) {
//       // Can only increment if below the max limit based on current channels
//       if (channelCount < currentChannels + remainingChannels) {
//         setChannelCount((prev) => prev + 1);
//         setPreviousChannelCount((prev) => prev + 1);

//         console.log(
//           `Added a channel. Using ${channelCount + 1} of ${
//             currentChannels + remainingChannels
//           } available`
//         );
//       } else {
//         console.log(
//           `Cannot add more channels. Maximum limit reached (${maxTotalChannels})`
//         );
//       }
//     } else if (!increment) {
//       // Can decrease as long as there's at least one channel
//       if (channelCount > 1) {
//         setChannelCount((prev) => prev - 1);
//         setPreviousChannelCount((prev) => prev - 1);

//         console.log(`Removed a channel. Now at ${channelCount - 1} channels`);
//       } else {
//         console.log(`Cannot remove more channels. Minimum limit reached (1)`);
//       }
//     }
//   };
//   // Function to open Intercom
//   const openIntercom = () => {
//     if (window && (window as any).Intercom) {
//       (window as any).Intercom("show");
//     }
//   };
//   const handleContactClick = () => {
//     window.open("https://www.mykleo.ai/pricing", "_blank");
//   };

//   const handleConfirmPlan = async () => {
//     if (isLoading) return;

//     if (
//       (currentPlan === "BUSINESS" || currentPlan === "FREETRIAL") &&
//       selectedPlan === "FREE"
//     ) {
//       try {
//         setIsLoading(true);
//         const result = await createCheckoutSession(
//           "FREE" as any,
//           billingCycle === "annually" ? "YEARLY" : "MONTHLY",
//           6,
//           0,
//           false
//         );
//       } catch (error) {
//         console.error("Error creating checkout session:", error);
//         setIsLoading(false);
//       }
//       window.location.reload();
//       setIsLoading(false);
//       return;
//     }
//     // Determine the operation type based on channel count and billing cycle
//     let planOperation = "CHANGEPLAN";

//     // Get current billing cycle from the organization info
//     const currentBillingCycle =
//       organizationInfo?.commitment === "MONTHLY" ? "monthly" : "annually";
//     const isBillingCycleChanged = currentBillingCycle !== billingCycle;

//     // Check for upgrade from Free/Basic to Business (use KLEO)
//     if (currentPlan === "FREE" && selectedPlan === "BUSINESS") {
//       planOperation = "KLEO";
//     }
//     // If the plan is Business (and not upgrading from Free), check if we're adding or removing channels
//     else if (selectedPlan === "BUSINESS" && !isBillingCycleChanged) {
//       if (channelCount > currentChannels) {
//         planOperation = "ADDEXTRASLOTS";
//       } else if (channelCount < currentChannels) {
//         planOperation = "DECREASESLOTS";
//       }
//     }

//     // If billing cycle is changing, use CHANGEPLAN regardless of channel count
//     // But don't override KLEO operation for new subscriptions
//     if (isBillingCycleChanged && planOperation !== "KLEO") {
//       planOperation = "CHANGEPLAN";
//     }
//     const changePlanCOunt =
//       channelCount === currentChannels ? currentChannels : channelCount;
//     // Calculate the difference in channels
//     const slotsDifference = Math.abs(channelCount - currentChannels);
//     console.log(channelCount, currentChannels, slotsDifference);
//     // Only proceed with checkout if there's a change in channels, plan, or billing cycle
//     if (
//       slotsDifference > 0 ||
//       currentPlan !== selectedPlan ||
//       isBillingCycleChanged
//     ) {
//       try {
//         setIsLoading(true);
//         const result = await createCheckoutSession(
//           planOperation as any,
//           billingCycle === "annually" ? "YEARLY" : "MONTHLY",
//           planOperation === "KLEO"
//             ? channelCount
//             : planOperation === "CHANGEPLAN"
//             ? changePlanCOunt
//             : slotsDifference,
//           0, // No change in team members
//           false // No trial
//         );

//         // Log plan details as a single object
//         const planDetails = {
//           billingCycle,
//           currentBillingCycle,
//           isBillingCycleChanged,
//           plan: selectedPlan,
//           currentPlan,
//           channelCount,
//           currentChannels,
//           price:
//             billingCycle === "annually"
//               ? pricing.yearlyPrice
//               : pricing.monthlyPrice,
//           operation: planOperation,
//           slots: planOperation === "KLEO" ? channelCount : slotsDifference,
//         };

//         console.log("Plan confirmation details:", planDetails);
//         if (result.paymentLink) {
//           window.location.href = result.paymentLink;
//         } else {
//           window.location.reload();
//         }
//       } catch (error: any) {
//         console.error("Error creating checkout session:", error);
//         toastError(error.response.data.error);
//         setIsLoading(false);
//       }
//       setIsLoading(false);
//     } else {
//       console.log(
//         "No changes detected in plan, channel count, or billing cycle"
//       );
//     }

//     setIsLoading(false);
//     setShowModal("showManagePlanModal", false);
//   };

//   const showSavings = selectedPlan !== "BASIC" && billingCycle === "annually";

//   return (
//     <div>
//       {/* <Button
//         onClick={() => setIsDialogOpen(true)}
//         className="bg-[#f723f7] hover:bg-[#f723f7]/90 text-white"
//       >
//         Manage Plan
//       </Button> */}

//       <Dialog
//         open={Boolean(showManagePlanModal)}
//         onOpenChange={(open) => {
//           setShowModal("showManagePlanModal", open);
//           // Reset state when modal is closed
//           if (!open) {
//             setSelectedPlan(
//               organizationInfo?.plan?.toUpperCase() === "FREETRIAL"
//                 ? "BUSINESS"
//                 : organizationInfo?.plan?.toUpperCase() || "FREE"
//             );
//             setBillingCycle(
//               mapCommitmentToBillingCycle(organizationInfo?.commitment as any)
//             );
//             setChannelCount(organizationInfo?.channelsLinkLimit || 0);
//             setPreviousChannelCount(organizationInfo?.channelsLinkLimit || 0);
//             setIsLoading(false);
//           }
//         }}
//       >
//         <DialogContent className="max-w-[1094px] p-0 rounded-xl border-none animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-1/2 duration-300">
//           <DialogTitle className="sr-only">Manage Plan</DialogTitle>
//           <div className="relative bg-white rounded-xl">
//             <div className="p-10 flex relative">
//               <div className="flex-1 pr-10">
//                 <h2 className="font-semibold text-gray-950 text-xl tracking-[-0.12px] leading-8">
//                   Manage my plan
//                 </h2>

//                 <div className="relative">
//                   <BillingToggle
//                     billingCycle={billingCycle}
//                     onBillingChange={setBillingCycle}
//                     disabled={selectedPlan === "FREE"}
//                   />

//                   {showSavings && (
//                     <span className="absolute top-[50%] -translate-y-[50%] left-[336px] text-[#f22ef2] font-bold text-sm tracking-[-0.15px]">
//                       Saving ${pricing.savings}/year
//                     </span>
//                   )}
//                 </div>

//                 <div className="mt-16 flex gap-3">
//                   {plans.map((plan) => (
//                     <PlanCard
//                       key={plan.name}
//                       plan={plan}
//                       isSelected={
//                         selectedPlan ===
//                         (plan.name === "BASIC" ? "FREE" : plan.name)
//                       }
//                       onSelect={handlePlanSelect}
//                       billingCycle={billingCycle}
//                     />
//                   ))}
//                 </div>

//                 <div className="mt-16">
//                   <p className="font-semibold text-sm text-neutral-500">
//                     Want to explore Kleo Business?{" "}
//                     <button
//                       onClick={handleContactClick}
//                       className="text-[#f723f7] cursor-pointer"
//                     >
//                       See all features
//                     </button>
//                   </p>
//                   <p className="mt-4 text-sm">
//                     Prices are displayed in USD. Applicable taxes may apply.
//                     Current pricing is in beta and subject to change.
//                   </p>
//                 </div>
//               </div>

//               <div className="relative flex">
//                 <Separator
//                   orientation="vertical"
//                   className="h-[calc(100%+80px)] absolute -top-10 -bottom-10"
//                 />
//                 {/* <SummarySection
//                   selectedPlan={selectedPlan}
//                   currentPlan={currentPlan}
//                   currentChannels={currentChannels}
//                   currentPayment={currentPayment}
//                   channelCount={channelCount}
//                   onChannelChange={handleChannelChange}
//                   socialIcons={socialIcons}
//                   onConfirm={handleConfirmPlan}
//                   isLoading={isLoading}
//                   monthlyPrice={
//                     billingCycle === "annually"
//                       ? pricing.yearlyPrice
//                       : pricing.monthlyPrice
//                   }
//                   billingCycle={billingCycle}
//                   initialPlan={initialPlan}
//                   initialChannelCount={initialChannelCount}
//                   initialBillingCycle={initialBillingCycle}
//                   isOnTrial={isOnTrial}
//                 /> */}
//               </div>
//             </div>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// };

// export default ManagePlan;
