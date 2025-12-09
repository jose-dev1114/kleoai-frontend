// /* eslint-disable @next/next/no-img-element */
// import React from "react";
// import { Card, CardContent } from "@/components/ui/card";
// import { Separator } from "@/components/ui/separator";
// import { Button } from "@/components/ui/button";
// import { ChannelCounter } from "./ChannelCounter";
// import { Loader2 } from "lucide-react";
// import { format, addDays } from "date-fns";
// import { primaryOrg, useUserStore } from "../../../../store";

// interface SummarySectionProps {
//   selectedPlan: string;
//   currentPlan: string;
//   currentChannels: number;
//   currentPayment: string;
//   channelCount: number;
//   onChannelChange: (increment: boolean) => void;
//   socialIcons: Array<{ src: string; alt: string }>;
//   onConfirm: () => void;
//   isLoading: boolean;
//   monthlyPrice: number;
//   billingCycle: "monthly" | "annually";
//   initialPlan?: string;
//   initialChannelCount?: number;
//   initialBillingCycle?: "monthly" | "annually";
//   isOnTrial?: boolean; // Flag to indicate if user is on a trial
// }

// export const SummarySection: React.FC<SummarySectionProps> = ({
//   selectedPlan,
//   currentPlan,
//   currentChannels,
//   currentPayment,
//   channelCount,
//   onChannelChange,
//   socialIcons,
//   onConfirm,
//   isLoading,
//   monthlyPrice,
//   billingCycle,
//   initialPlan,
//   initialChannelCount,
//   initialBillingCycle,
//   isOnTrial,
// }) => {
//   const orgInfo = primaryOrg();
//   const { globalUser } = useUserStore();
//   const formatNumber = (num: number) => {
//     return num.toLocaleString("en-US");
//   };
//   const billingCycleFormat = billingCycle === "annually" ? "yearly" : "monthly";
//   // Function to open Intercom
//   const openIntercom = () => {
//     if (window && (window as any).Intercom) {
//       (window as any).Intercom("show");
//     }
//   };

//   // Check if there's been a change to enable/disable button
//   const hasPlanChanged =
//     selectedPlan !== (initialPlan === "FREETRIAL" ? "BUSINESS" : initialPlan);
//   const hasChannelCountChanged = channelCount !== initialChannelCount;
//   const hasBillingCycleChanged = billingCycle !== initialBillingCycle;
//   // Simply check if anything has changed from original state
//   const hasChanges =
//     hasPlanChanged || hasChannelCountChanged || hasBillingCycleChanged;

//   // Function to format plan name for display (lowercase first letter, rest lowercase)
//   const formatPlanName = (plan: string) => {
//     if (!plan) return "";
//     if (plan === "FREETRIAL") return "Business (Trial)";
//     return plan.charAt(0).toUpperCase() + plan.slice(1).toLowerCase();
//   };

//   // Format today's date as Month Day, Year
//   const startDate = format(new Date(), "MMMM d, yyyy");

//   // Get due date text based on trial status
//   const getDueDateText = () => {
//     if (orgInfo?.plan === "FREE") {
//       return `Total due on ${format(new Date(), "MMMM d, yyyy")}`;
//     }
//     if (selectedPlan === "FREE") {
//       return "";
//     }
//     if (isOnTrial) {
//       // If on trial, due date is 7 days after trial started
//       return "Total due 7 days from the start of your trial:";
//     } else {
//       // If not on trial, due immediately
//       return `Total due on ${format(
//         orgInfo?.nextBillingDate!,
//         "MMMM d, yyyy"
//       )}`;
//     }
//   };

//   return (
//     <div className="w-[312px] ml-10">
//       <h3 className="font-semibold text-gray-950 text-xl tracking-[-0.12px] leading-8">
//         Summary
//       </h3>

//       <Card className="mt-6 w-[306px] shadow-[0px_3px_4px_#1111110f] border-[#0000000a]">
//         <CardContent className="p-5">
//           <div className="text-[13px] tracking-[-0.08px]">
//             <p className="mb-2">
//               <span className="font-medium tracking-[-0.01px]">
//                 Your current plan:{" "}
//               </span>
//               <span className="font-bold tracking-[-0.01px]">
//                 {formatPlanName(currentPlan)}
//               </span>
//             </p>
//             <p className="mb-6">
//               <span className="font-medium tracking-[-0.01px]">
//                 Social channels:{" "}
//               </span>
//               <span className="font-bold tracking-[-0.01px]">
//                 {currentPlan === "FREE" ? 6 : currentChannels}
//               </span>
//             </p>
//             <Separator className="my-4" />
//             <p>
//               <span className="font-medium tracking-[-0.01px]">
//                 Currently paying:{" "}
//               </span>
//               <span className="font-bold tracking-[-0.01px]">
//                 ${globalUser?.totalPaid}{" "}
//                 {orgInfo?.commitment === "MONTHLY"
//                   ? "monthly"
//                   : orgInfo?.commitment === "YEARLY"
//                   ? "yearly"
//                   : ""}
//               </span>
//             </p>
//           </div>
//         </CardContent>
//       </Card>

//       <Card className="mt-6 w-[306px] shadow-[0px_3px_4px_#1111110f] border-[#0000000a]">
//         <CardContent className="p-4">
//           <h3 className="text-gray-950 text-sm font-medium tracking-[-0.12px] mb-4">
//             Social channels
//           </h3>

//           <ChannelCounter
//             count={channelCount}
//             onChange={onChannelChange}
//             disabled={selectedPlan === "BASIC"}
//             plan={selectedPlan}
//           />

//           <div className="flex mt-6 gap-2">
//             {socialIcons.map((icon, index) => (
//               <img
//                 key={index}
//                 className="w-5 h-5"
//                 alt={icon.alt}
//                 src={icon.src}
//               />
//             ))}
//           </div>

//           <div
//             className={`mt-10 ${
//               currentChannels === channelCount &&
//               orgInfo &&
//               billingCycleFormat === (orgInfo?.commitment?.toLowerCase() as any)
//                 ? "opacity-0"
//                 : ""
//             }`}
//           >
//             <p className="text-xs tracking-[-0.15px]">
//               <span className="tracking-[-0.02px]"></span>
//               <span className="font-semibold tracking-[-0.02px]">
//                 {" "}
//                 {getDueDateText()}
//               </span>
//             </p>
//             <div className="mt-2"></div>
//             <div className="font-h-3 font-[number:var(--h-3-font-weight)] font-bold text-gray-950 text-24px tracking-[var(--h-3-letter-spacing)] leading-[var(--h-3-line-height)] [font-style:var(--h-3-font-style)]">
//               {selectedPlan === "BASIC" || selectedPlan === "FREE"
//                 ? ""
//                 : orgInfo?.plan === "FREE"
//                 ? "$0"
//                 : `$${formatNumber(monthlyPrice)}`}
//             </div>
//             <div
//               className={`mt-4 text-xs tracking-[-0.15px] leading-3 min-h-[36px] 
//             `}
//             >
//               {selectedPlan === "BASIC" || selectedPlan === "FREE" ? (
//                 <p className="opacity-0">
//                   {startDate}, $90 plus applicable taxes will be billed yearly
//                   until canceled.
//                 </p>
//               ) : (
//                 <p>
//                   {isOnTrial ? (
//                     <> 7 days after your trial, </>
//                   ) : (
//                     `On ${
//                       orgInfo?.plan === "FREE"
//                         ? format(addDays(new Date(), 7), "MMMM d, yyyy")
//                         : format(orgInfo?.nextBillingDate!, "MMMM d, yyyy")
//                     }, `
//                   )}
//                   {`$${formatNumber(monthlyPrice)}`} plus applicable taxes will
//                   be billed {billingCycle === "annually" ? "yearly" : "monthly"}{" "}
//                   until canceled.
//                 </p>
//               )}
//             </div>
//           </div>
//         </CardContent>
//       </Card>

//       <Button
//         onClick={onConfirm}
//         disabled={isLoading || !hasChanges}
//         className={`mt-10 w-full h-[42px] ${
//           hasChanges
//             ? "bg-[#f723f7] hover:bg-[#f723f7]/90"
//             : "bg-gray-200 cursor-not-allowed"
//         } text-white font-semibold rounded-lg border border-solid ${
//           hasChanges ? "border-[#f723f7]" : "border-gray-200"
//         }`}
//       >
//         {isLoading ? (
//           <>
//             <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//             Confirming...
//           </>
//         ) : !hasChanges ? (
//           "No Changes to Apply"
//         ) : (
//           `${
//             orgInfo?.plan === "FREE"
//               ? "Start Free Trial"
//               : "Confirm Plan Change"
//           }`
//         )}
//       </Button>

//       <div className="mt-4 text-center">
//         <span className="text-gray-500 text-xs">Have any questions? </span>
//         <button
//           onClick={openIntercom}
//           className="text-[#f723f7] text-xs font-medium hover:underline focus:outline-none"
//         >
//           Contact us
//         </button>
//       </div>
//     </div>
//   );
// };
