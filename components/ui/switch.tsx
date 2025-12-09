import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/utils"; // Helper function for conditional classes

export function Switch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <SwitchPrimitive.Root
      style={{
        backgroundColor: checked ? "#F723F7" : "#E5E7EB", // Default gray for disabled
      }}
      className={cn(
        "relative inline-flex h-[24px] w-[44px] cursor-pointer rounded-full border-2 border-transparent transition-colors",
        checked ? "bg-blue-500" : "bg-gray-200"
      )}
      checked={checked}
      onCheckedChange={onChange}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none block h-[20px] w-[20px] transform rounded-full bg-white shadow-lg transition-transform",
          checked ? "translate-x-[20px]" : "translate-x-0"
        )}
      />
    </SwitchPrimitive.Root>
  );
}
