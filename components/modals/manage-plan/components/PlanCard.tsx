import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlanFeature } from "./PlanFeature";

interface PlanCardProps {
  plan: {
    name: string;
    price: string;
    description?: string;
    period?: string;
    channels?: string;
    billing?: string;
    features: Array<{
      name: string;
      available: boolean;
      isAI?: boolean;
    }>;
    highlighted: boolean;
  };
  isSelected: boolean;
  onSelect: (planName: string) => void;
  billingCycle: "monthly" | "annually";
}

export const PlanCard: React.FC<PlanCardProps> = ({
  plan,
  isSelected,
  onSelect,
  billingCycle,
}) => {
  return (
    <Card
      className={`w-[308px] shadow-[0px_3px_4px_#1111110f] border-[#0000000a] cursor-pointer overflow-hidden ${
        isSelected ? "ring-4 ring-[#f723f7]" : ""
      }`}
      onClick={() => onSelect(plan.name === "BASIC" ? "FREE" : plan.name)}
    >
      <CardHeader
        className={`p-4 border border-solid border-[#00000005] rounded-t-xl ${
          plan.highlighted
            ? "[background:linear-gradient(153deg,rgba(247,35,247,0.08)_0%,rgba(247,35,247,0)_100%),linear-gradient(0deg,rgba(248,249,250,1)_0%,rgba(248,249,250,1)_100%)]"
            : "[background:linear-gradient(0deg,rgba(0,0,0,0.02)_0%,rgba(0,0,0,0.02)_100%),linear-gradient(0deg,rgba(248,249,250,1)_0%,rgba(248,249,250,1)_100%)]"
        }`}
      >
        <CardTitle
          className={`text-base font-medium tracking-[-0.32px] ${
            plan.highlighted ? "text-[#f723f7]" : "text-gray-950"
          }`}
        >
          {plan.name.charAt(0).toUpperCase() + plan.name.slice(1).toLowerCase()}
        </CardTitle>
        <div className="flex flex-col gap-0.5">
          <div className="flex items-end gap-[5px]">
            <span className="font-bold text-gray-950 text-4xl tracking-[0.36px]">
              {plan.price}
            </span>
            {plan.period && (
              <div className="flex items-end gap-2.5 pt-0 pb-2 px-0 flex-1 self-stretch">
                <div className="inline-flex flex-col items-start justify-center">
                  <span className="font-medium text-gray-950 text-[10px] whitespace-nowrap">
                    {plan.period}
                  </span>
                  <span className="font-medium text-gray-950 text-[10px] whitespace-nowrap">
                    {plan.channels}
                  </span>
                </div>
              </div>
            )}
          </div>
          <CardDescription className="text-neutral-500 text-xs">
            {plan.billing ? (
              <div dangerouslySetInnerHTML={{ __html: plan.billing }} />
            ) : (
              plan.description
            )}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="p-3 flex flex-col gap-4">
        {plan.features.map((feature, index) => (
          <PlanFeature key={index} feature={feature} />
        ))}
      </CardContent>
    </Card>
  );
};
