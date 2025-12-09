import ArrowIcon from "@/icons/sharp-dropdown.svg";
import { Check } from "lucide-react";
import cx from "classnames";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import styles from "./dropdowns.module.sass";
import { useEffect } from "react";

type Props = {
  currentValue: string;
  buttonClassName?: string;
  actionClassName?: string;
  buttonContainerClassName?: string;
  availableValues: string[];
  handleSelect: (PostType: string) => void;
  handleSelectIndex?: (index: number) => void;
  width?: number;
  Icon?: any;
  // handleSelect: (event: Event) => void;
  disabled?: boolean;
  isObject?: string[];
};
const ClickDropdowns = ({
  availableValues,
  buttonContainerClassName,
  buttonClassName,
  actionClassName,
  currentValue,
  handleSelectIndex,
  handleSelect,
  width,
  Icon,
  disabled,
  isObject,
}: Props) => {
  useEffect(() => {
    if (handleSelectIndex) {
      handleSelectIndex(availableValues.indexOf(currentValue));
    }
  }, [currentValue]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={!!disabled}
        style={{
          border: "none",
          height: "100%",
          outline: "none",
        }}
      >
        <div
          style={width ? { width: width + "px" } : {}}
          className={cx(styles.statusFilterContainer, buttonClassName)}
        >
          <div className={styles.leftPart}>
            {Icon && <Icon style={{ width: "20px" }} />}
            <p className={styles.statusFilterP}>
              {isObject //@ts-ignore
                ? currentValue[isObject[0]]
                : currentValue === "WHATS_NEW"
                ? "What's New"
                : currentValue.toLowerCase()}
            </p>
          </div>
          <ArrowIcon className={styles.arrowIcon} />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className={buttonContainerClassName ?? undefined}
        style={
          !buttonContainerClassName
            ? {
                border: "none",
                outline: "none",
                minWidth: "100px!important",
                width: width ? width + "px" : "84px",
                background: "none",
                padding: 0,
              }
            : {}
        }
        align="start"
      >
        <ul className={styles.moreActions}>
          {availableValues.map((eachPostType, index) => (
            <DropdownMenuItem
              style={{}}
              key={eachPostType}
              onSelect={() => handleSelect(eachPostType)}
              // onSelect={handleSelect}
              onClick={() => handleSelectIndex?.(index)}
              noStyle
            >
              <li className={cx(styles.eachAction)}>
                <div className={styles.leftPart}>
                  {Icon && <Icon />}
                  <span
                    style={{
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      width: "100%",
                      display: "block",
                    }}
                  >
                    {isObject //@ts-ignore
                      ? eachPostType[isObject[0]]
                      : eachPostType === "WHATS_NEW"
                      ? "What's New"
                      : eachPostType.toLowerCase().replaceAll("_", " ")}
                  </span>
                </div>
                {(isObject //@ts-ignore
                  ? currentValue.id === eachPostType.id
                  : currentValue === eachPostType) && (
                  <Check className={cn("h-4 w-4")} />
                )}
              </li>
            </DropdownMenuItem>
          ))}
        </ul>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
export default ClickDropdowns;
