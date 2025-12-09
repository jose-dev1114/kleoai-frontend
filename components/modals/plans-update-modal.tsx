/* eslint-disable react/no-unescaped-entities */
import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useUserStore, useModalStore } from "../../store";
import { orgById } from "@/components/routes/settings/Organization";
import { Plan } from "@/utils/api.types";
import { useRouter } from "next/router";
import { Copy } from "lucide-react";
import { toast } from "sonner";

const PlansUpdateModal: React.FC = () => {
  const { globalUser } = useUserStore();
  const { setShowModal } = useModalStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [coupon, setCoupon] = useState("");

  const primaryOrg = orgById(globalUser?.primaryOrganization);
  const noSubscription = globalUser?.subscription === null;

  useEffect(() => {
    if (primaryOrg && primaryOrg.plan === Plan.BUSINESS && noSubscription) {
      setOpen(true);
    }
  }, [primaryOrg?.plan, noSubscription]);

  if (!primaryOrg) return null;

  const handleSelectPlan = () => {
    setOpen(false);
    setShowModal('showSelectPlanModal', true);
  };

  const handleCopyCoupon = () => {
    navigator.clipboard.writeText("KLEO50");
    toast.success("Coupon code copied to clipboard");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-[640px] sm:max-w-[640px] p-8">
        <DialogHeader className="items-start text-left space-y-4">
          <DialogTitle className="text-2xl font-semibold text-gray-900">
            We're updating Kleo's plans
          </DialogTitle>
          <DialogDescription className="space-y-4 text-base leading-relaxed text-gray-600">
            <p>
              We've launched new plans with upgraded tools like AI Image Styles and Smart Inbox. Your current plan will be retired.
            </p>
            <p>
              When you choose a new plan, you'll get <span className="font-semibold text-gray-900">$50 off</span> with the coupon code below.
            </p>
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 space-y-2">
          <label className="text-sm font-medium text-gray-700" htmlFor="coupon">
            Coupon code
          </label>
          <div className="relative">
            <Input
              id="coupon"
              value="KLEO50"
              readOnly
              className="h-12 pr-12 bg-gray-50 border-gray-200"
              style={{
                color: '#374151',
                fontSize: '12px',
                fontWeight: 400,
                lineHeight: 'normal'
              }}
            />
            <button
              onClick={handleCopyCoupon}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-gray-100 rounded transition-colors"
              aria-label="Copy coupon code"
            >
              <Copy className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <DialogFooter className="mt-8 flex justify-end">
          <Button
            className="px-8 h-12 bg-gray-900 text-white hover:bg-gray-800 text-base font-medium"
            onClick={handleSelectPlan}
          >
            Select plan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PlansUpdateModal;
