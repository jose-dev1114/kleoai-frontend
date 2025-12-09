import {
  TooltipProvider,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";

import cx from "classnames";
import { toast } from "sonner";
import styles from "../publish.module.sass";
import { Dispatch, SetStateAction, useState } from "react";

type Props = {
  className?: string;
  checked: boolean;
  handleSelect: (checked: boolean) => void;
  atLeast1Selected: boolean;
  handleCreateSinglePost: () => void;
};
const MultiSelect = ({
  className,
  checked,
  handleCreateSinglePost,
  handleSelect,
  atLeast1Selected,
}: Props) => {
  const [cellLoading, setCellLoading] = useState(false);
  return (
    <div
      style={atLeast1Selected ? { opacity: "1" } : { opacity: "0" }}
      className={cx(styles.theCalendarPostbuttons, className)}
    >
      <Tooltip delayDuration={10}>
        <TooltipTrigger>
          <button
            className={styles.btnn}
            style={atLeast1Selected ? { display: "none" } : { display: "flex" }}
            onClick={() => {
              setCellLoading(true);
              handleCreateSinglePost();
            }}
            disabled={cellLoading}
          >
            +
          </button>
        </TooltipTrigger>
        <TooltipContent
          className={"tooltip"}
          // style={}
          side="left"
        >
          <p>Single Post</p>
        </TooltipContent>
      </Tooltip>
      <Tooltip delayDuration={10}>
        <TooltipTrigger>
          <Checkbox
            className={cx(styles.checkbox, styles.btnn)}
            checked={checked}
            onCheckedChange={handleSelect}
          />
        </TooltipTrigger>
        <TooltipContent className={"tooltip"} side="right">
          <p>Multiple Posts</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
};
export default MultiSelect;
