import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  createStripeCheckoutSession,
  PlanTier,
  BillingPeriod,
} from "@/utils/api.service";
import BuildingIcon from "@/icons/billing-v2-icon/building.svg";
interface PlanCardProps {
  title: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  buttonText: string;
  buttonVariant?: "default" | "outline";
  isPopular?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  planTier?: PlanTier;
  billingPeriod?: BillingPeriod;
  featureTitle?: string;
}

const PlanCard: React.FC<PlanCardProps> = ({
  title,
  price,
  period,
  description,
  features,
  buttonText,
  buttonVariant = "outline",
  isPopular = false,
  isSelected = false,
  onClick,
  disabled = false,
  planTier,
  billingPeriod,
  featureTitle,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleButtonClick = async () => {
    if (disabled) return;
    
    // If button text is "Contact us", open Cal.com URL in new tab
    if (buttonText === "Contact us") {
      window.open("https://cal.com/kleoai/30min", "_blank");
      return;
    }
    
    console.log(planTier, billingPeriod);
    // If planTier and billingPeriod are provided, create Stripe checkout session
    if (planTier && billingPeriod) {
      try {
        setIsLoading(true);
        const response = await createStripeCheckoutSession({
          planTier,
          billingPeriod,
          successUrl: `${window.location.origin}`,
          cancelUrl: `${window.location.origin}`,
        });

        // Redirect to Stripe checkout
        if (response.checkoutUrl) {
          window.location.href = response.checkoutUrl;
        }
      } catch (error) {
        console.error("Error creating checkout session:", error);
        // You might want to show a toast notification here
      } finally {
        setIsLoading(false);
      }
    } else {
      // Fallback to the original onClick handler
      onClick?.();
    }
  };
  return (
    <div className="relative" style={{ width: "289px" }}>
      <Card
        className={cn(
          "h-[700px] transition-all duration-200 overflow-hidden"
          // isSelected && "ring-2 ring-pink-500"
        )}
        style={{ width: "289px" }}
      >
        <div className="py-8 px-4">
          <div className="space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-1 mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                {isPopular && (
                  <div
                    className="text-[#F723F7] text-xs font-medium"
                    style={{
                      display: "inline-flex",
                      padding: "4px 12px",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: "4px",
                      borderRadius: "100px",
                      border: "1px solid #F723F7",
                      background: "rgba(247, 35, 247, 0.05)",
                    }}
                  >
                    Most Popular
                  </div>
                )}
              </div>
              <div className="flex flex-col items-start h-12">
                {title === "Enterprise" ? (
                  <div className="flex items-end gap-2 ">
                    {title === "Enterprise" && <BuildingIcon />}
                    <span className="text-sm text-gray-600">
                      Custom pricing
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-baseline">
                      <span className="text-3xl font-bold text-gray-900">
                        {price}
                      </span>
                      {period.includes("\n") ? (
                        <span className="text-xs text-gray-600 ml-2 line-through">
                          {period.split("\n")[0]}
                        </span>
                      ) : (
                        <span className="text-gray-600 ml-1 text-sm">
                          {period}
                        </span>
                      )}
                    </div>
                    {period.includes("\n") ? (
                      <div className="text-xs text-gray-600 mt-1">
                        {period
                          .split("\n")
                          .slice(1)
                          .map((line, index) => (
                            <div
                              key={index}
                              className={index === 0 ? "mb-2" : ""}
                            >
                              {line}
                            </div>
                          ))}
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            </div>

            {/* Button */}
            <Button
              variant={buttonVariant}
              className={cn(
                "w-full  ",
                isSelected
                  ? "bg-[#F723F7] hover:bg-[#E619E6] text-white hover:text-white"
                  : title === "Business"
                  ? "bg-[#F723F7] hover:bg-[#E619E6] text-white hover:text-white border-[#F723F7]"
                  : "bg-gray-900 hover:bg-gray-800 text-white hover:text-white border-gray-900"
              )}
              onClick={handleButtonClick}
              disabled={disabled || isLoading}
            >
              {isLoading ? "Processing..." : buttonText}
            </Button>

            {/* Description */}
            <p
              className="text-[12px] text-left"
              style={{ color: "#71717A", lineHeight: "18px" }}
            >
              {description}
            </p>

            {/* Features */}
            <div className="space-y-1 text-left">
              <p className="text-sm font-medium text-gray-900 text-left">
                {featureTitle}
              </p>
              <div className="space-y-2">
                {features.map((feature, index) => {
                  const shouldShowSoonBadge = [
                    "AI video generation & templates",
                    "Brand Kit",
                    "Analytics dashboard",
                    "AI comment replies",
                    "Advance reporting",
                    "Competitor analysis",
                  ].includes(feature);

                  return (
                    <div
                      key={index}
                      className="flex items-center gap-1 text-left relative"
                    >
                      <div className="w-3 h-3 rounded-full border border-gray-300 flex-shrink-0 flex items-center justify-center">
                        <Check className="w-2 h-2 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <>
                          <span className="text-[12px] text-gray-700 leading-relaxed">
                            {feature}
                          </span>
                          {shouldShowSoonBadge && (
                            <span
                              style={{
                                marginLeft:
                                  feature === "Create AI-generated videos"
                                    ? "0"
                                    : "4px",
                                display: "inline-flex",
                                height: "16px",
                                padding: "4px 6px",
                                alignItems: "center",
                                borderRadius: "4px",
                                border: "1px solid #E5E7EB",
                                background: "#FFF",
                                color: "#374151",
                                fontFamily: "Inter",
                                fontSize: "8px",
                                fontWeight: 600,
                                lineHeight: "1",
                                verticalAlign: "baseline",
                                ...(feature === "Create AI-generated videos"
                                  ? {
                                      position: "absolute",
                                      left: "175px",
                                      bottom: "1px",
                                    }
                                  : {}),
                              }}
                            >
                              Soon
                            </span>
                          )}
                        </>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default PlanCard;
