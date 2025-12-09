import React from "react";

interface BillingToggleProps {
  billingCycle: "monthly" | "annually";
  onBillingChange: (cycle: "monthly" | "annually") => void;
  disabled?: boolean;
}

export const BillingToggle: React.FC<BillingToggleProps> = ({
  billingCycle,
  onBillingChange,
  disabled,
}) => {
  return (
    <div
      className={`mt-8 flex w-[317px] items-center justify-center p-1 bg-gray-100 rounded-lg border border-solid border-[#00000005] ${
        disabled ? "opacity-50" : ""
      }`}
    >
      <div
        className={`flex items-center justify-center gap-2.5 px-3 py-2 relative flex-1 grow rounded ${
          billingCycle === "monthly"
            ? "bg-white shadow-[0px_1px_1px_#1111110f]"
            : ""
        } ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => !disabled && onBillingChange("monthly")}
      >
        <span
          className={`font-normal text-sm tracking-[-0.15px] ${
            billingCycle === "monthly" ? "text-gray-700" : "text-gray-500"
          }`}
        >
          Monthly
        </span>
      </div>
      <div
        className={`inline-flex items-center justify-center gap-[5px] pl-3 pr-[9px] py-2 relative flex-[0_0_auto] rounded ${
          billingCycle === "annually"
            ? "bg-white shadow-[0px_1px_1px_#1111110f]"
            : ""
        } ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => !disabled && onBillingChange("annually")}
      >
        <span
          className={`font-normal text-sm tracking-[-0.15px] ${
            billingCycle === "annually" ? "text-gray-700" : "text-gray-500"
          }`}
        >
          Yearly
        </span>
        <span className="text-[#f723f7] text-[10px] font-bold tracking-[-0.11px] leading-[18px]">
          🎉 2 MONTHS FREE
        </span>
      </div>
    </div>
  );
};
