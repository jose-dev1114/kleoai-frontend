/* eslint-disable react/no-unescaped-entities */
import React, { useEffect } from "react";
import { useRouter } from "next/router";
import InfoIcon from "@/icons/disabledMobileView/infoCircle.svg";
import { CopyIcon, CopyCheck } from "lucide-react";
import { Button } from "../ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
} from "../ui/drawer";

interface DisableMobileViewProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
}

const DisableMobileView: React.FC<DisableMobileViewProps> = ({
  isOpen,
  onOpenChange,
}) => {
  const router = useRouter();
  const [showCheck, setShowCheck] = React.useState(false);
  const [hasSeenMobileView, setHasSeenMobileView] = React.useState(false);

  // Check if current path should be excluded from showing mobile drawer
  const isExcludedPath =
    router.pathname.includes("/onboarding") ||
    router.pathname.includes("onboard") ||
    router.pathname.includes("/dashboard") ||
    router.pathname === "/dashboard" ||
    router.pathname.includes("/sign-in") ||
    router.pathname.includes("/sign-up") ||
    router.pathname === "/sign-in" ||
    router.pathname === "/sign-up";

  // Check localStorage on component mount
  useEffect(() => {
    // Check if running in browser
    if (typeof window !== "undefined" && localStorage) {
      const seen = localStorage.getItem("kleoMobileViewSeen");
      setHasSeenMobileView(!!seen);
    }
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowCheck(true);
    setTimeout(() => {
      setShowCheck(false);
    }, 1000);
  };

  const handleClose = () => {
    // Set flag in localStorage so we don't show this again
    if (typeof window !== "undefined") {
      localStorage.setItem("kleoMobileViewSeen", "true");
    }

    if (onOpenChange) onOpenChange(false);
  };

  // Don't show drawer if not open, if on excluded path, or if the user has seen it before
  if (!isOpen || isExcludedPath || hasSeenMobileView) return null;

  return (
    <Drawer>
      <DrawerContent className="px-4 pt-12 pb-6" onClose={handleClose}>
        <DrawerHeader className="flex flex-col items-center px-0">
          <InfoIcon className="mb-2" />
          <DrawerTitle className="text-center text-[18px] mb-1 text-[#374151]">
            Mobile View Limited
          </DrawerTitle>
        </DrawerHeader>

        <DrawerDescription className="text-center text-[#6B7280] font-normal text-[16px] mt-2">
          It seems you're using a mobile device. While we're improving mobile
          support, you can still enjoy Kleo on your computer or by adjusting
          your screen size with{" "}
          <span
            style={{
              width: "24px",
              height: "24px",
              borderRadius: "5.333px",
              background: "var(--Greys-grey-200, #E5E7EB)",
              display: "inline-flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            ⌘
          </span>{" "}
          and{" "}
          <span
            style={{
              width: "24px",
              height: "24px",
              borderRadius: "5.333px",
              background: "var(--Greys-grey-200, #E5E7EB)",
              display: "inline-flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            -
          </span>
          . Thanks for your patience!
        </DrawerDescription>

        <DrawerFooter className="flex justify-center gap-3 mt-4 px-0">
          <Button
            variant="outline"
            className="text-[#374151] flex items-center gap-2"
            onClick={handleCopyLink}
          >
            {showCheck ? (
              <CopyCheck className="h-4 w-4" />
            ) : (
              <CopyIcon className="h-4 w-4" />
            )}
            Copy link
          </Button>
          <Button
            variant="default"
            className="bg-[#F3F4F6] text-[#374151] hover:bg-[#E5E7EB] hover:text-[#1F2937]"
            onClick={handleClose}
          >
            Close
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default DisableMobileView;
