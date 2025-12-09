import React from "react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { useIsMobile } from "../hooks/use-mobile";
import { resetAllStores, useUserStore } from "../../../store";
import {
  setPrimaryOrganization,
  signOutAllSessions,
} from "@/utils/api.service";
import { toastError, toastSuccess } from "@/utils/toasters";
import { useRouter } from "next/router";
import Button from "@/components/button/button";
import { useClerk } from "@clerk/nextjs";
interface NavbarProps {
  orgName?: string;
  showOrgDropdown?: boolean;
  className?: string;
  disabled?: boolean;
  disableLogout?: boolean;
}

const Navbar = ({
  orgName = "My Organization",
  showOrgDropdown = true,
  className,
  disabled = false,
  disableLogout = false,
}: NavbarProps) => {
  const router = useRouter();
  const handleSetPrimary = async (id: string) => {
    try {
      // setLP(true);
      const result = await setPrimaryOrganization(id);
      // setLP(false);
      if (result) {
        resetAllStores();
        toastSuccess(
          "Switch Workspace",
          "Workspace changed successfully"
        );
        router.push("/calendar", undefined, { shallow: true });
      }
    } catch (error) {
      // setLP(false);
      toastError("Switch Workspace", "Error changing primary workspace");
    }
  };
  const isMobile = useIsMobile();
  const { globalUser, removeGlobalUser } = useUserStore();
  const { signOut, client } = useClerk();
  const disableOrgDropdown = globalUser?.organizations.length === 1;
 
  const handleLogout = async () => {
    try {
      await signOutAllSessions();
      removeGlobalUser();
      await signOut({ redirectUrl: "/sign-in" });
    } catch (e) {
      console.log(e);
    }
  };
  const orgData= globalUser?.organizations.find(
    (org) => org.id === globalUser?.primaryOrganization
  )
  const allTrue = orgData?.brandDetailSkip === true && orgData.analyzeSkip === true && orgData?.createWorkspaceSkip === true && orgData?.purchaseSkip === true;
 
  const isNewOrg = allTrue;
  const orgNameValue = orgData?.name;
  return (
    <nav
      className={cn(
        "flex justify-between items-center w-full p-3 border-b border-gray-100 h-[56px]",
        isMobile && "sticky top-0 z-10 bg-white/95 backdrop-blur-sm",
        className
      )}
    >
      <div>
        {/* Always show a placeholder div to maintain layout even when dropdown is hidden */}
        <div className="h-9">
          {(showOrgDropdown && !disableOrgDropdown )&& (
            <Select
              defaultValue="current-organization"
              disabled={disableOrgDropdown}
              onValueChange={(val) => {
                handleSetPrimary(val);
              }}
            >
              <SelectTrigger
                className={cn(
                  "w-[220px] font-medium",
                  disableOrgDropdown && "opacity-70 cursor-not-allowed"
                )}
              >
                <div className="truncate max-w-[180px]">
                  {isNewOrg ? "My New Organization" : orgNameValue}
                </div>
              </SelectTrigger>
              <SelectContent
                className="max-w-full"
                style={{ width: "auto", maxWidth: "320px" }}
              >
                {globalUser?.organizations.map((org) => (
                  <SelectItem
                    key={org.id}
                    value={org.id}
                    className="cursor-pointer"
                  >
                    {org.name.slice(0, 15)}
                    {org.name.length > 15 && "..."}
                  </SelectItem>
                ))}
                {/* Use a non-empty value for the current organization */}
                {/* <SelectItem value="current-organization" className="truncate">
                  {orgName}
                </SelectItem> */}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>
      <Button
        variant="none"
        className={cn(
          "hover:bg-[#f5f5f5]",
          disableLogout && "opacity-70 cursor-not-allowed pointer-events-none"
        )}
        disabled={disableLogout}
        onClick={handleLogout}
      >
        <span className="text-gray-500">Log out</span>
      </Button>
    </nav>
  );
};

export default Navbar;
