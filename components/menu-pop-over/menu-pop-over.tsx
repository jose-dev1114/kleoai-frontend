import { FC, ReactNode } from "react";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { PopoverTrigger } from "@radix-ui/react-popover";
import styles from "./styles/menu-pop-over.module.scss";

interface MenuPopoverProps {
  id: number | string;
  children: ReactNode;
  classNameTriggerButton: string;
  content?: ReactNode;
  actions?: {
    label: string;
    onClick: (id: number | string) => void;
    loading?: boolean;
    disabled?: boolean;
  }[];
  popoverContentClassName?: string;
  popoverAlignment?: "start" | "center" | "end";
  sideOffset?: number;
}

export const MenuPopover: FC<MenuPopoverProps> = ({
  id,
  children,
  classNameTriggerButton,
  content,
  actions,
  popoverContentClassName,
  popoverAlignment = "end",
  sideOffset = 4,
}) => {
  return (
    <Popover key={id}>
      <PopoverTrigger className={classNameTriggerButton}>
        {children}
      </PopoverTrigger>
      <PopoverContent
        align={popoverAlignment}
        sideOffset={sideOffset}
        className={popoverContentClassName || styles.popovercontent}
      >
        {content ||
          (actions &&
            actions.map((action, index) => (
              <button
                key={index}
                onClick={() => {
                  action.onClick(id);
                }}
                disabled={action.disabled || action.loading}
              >
                {action.loading ? "Loading..." : action.label}
              </button>
            )))}
      </PopoverContent>
    </Popover>
  );
};
