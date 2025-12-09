import { RefObject, useState } from "react";
import styles from "../publish.module.sass"; // Assuming you use this for styling
import { Command, CommandInput, CommandList } from "@/components/ui/command";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import LogoRenderer from "@/utils/render-logo";
import PlusWithCircle from "@/icons/plus-circle.svg";
import Button from "@/components/button/button";
import { useRouter } from "next/router";
import { shortString } from "@/utils/handlers";

type Props = {
  type: "Channels" | "Members" | "Tags";
  data: any[];
  selecteds: any[];
  setData: (data: any) => void;
  width?: number;
  onClick?: (clickedItem: any) => void;
  parentDiv?: RefObject<HTMLElement>;
  openCreate: () => void;
};
const emptyStatesText = {
  Channels: {
    p: "Connect your social channels to schedule posts",
    btn: "Add ",
  },
  Members: {
    p: "Invite members to collaborate with your team",
    btn: "Invite ",
  },
  Tags: {
    p: "Use tags to organize your content",
    btn: "Add ",
  },
};

const Dropdown = ({
  data,
  type,
  setData,
  onClick,
  parentDiv,
  selecteds,
  openCreate,
}: Props) => {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredFrameworks = data.filter(({ name }: any) =>
    name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const router = useRouter();
  const widthStyle = {
    transition: "0.2s",
    width: parentDiv?.current
      ? parentDiv?.current?.offsetWidth + "px"
      : "300px",
  };

  if (!data?.length) {
    return (
      <div style={widthStyle} className={styles.emptyStates}>
        <div className={styles.svgPlaceholder}></div>
        <h3>No {type}</h3>
        <p>{emptyStatesText[type].p}</p>
        <Button
          className={styles.addBtn}
          variant="none"
          onClick={() => {
            if (type === "Channels") {
              router.push("/settings/socials");
            }
            if (type === "Members") {
              router.push("/settings/organization#/organization-members");
            }
            if (type === "Tags") {
              openCreate();
            }
          }}
        >
          {emptyStatesText[type].btn + type}
        </Button>
      </div>
    );
  }

  return (
    <Command style={widthStyle}>
      <CommandInput
        className={styles.searchInput}
        onValueChange={(value) => setSearchTerm(value)}
        value={searchTerm}
        placeholder={"Search " + type}
      />
      <CommandList>
        <div className={styles.listContainer}>
          {data.length > 0 ? (
            filteredFrameworks.map(
              ({ name, id, avatar, color: hex, type: socialType }: any) => {
                const selected = !!selecteds.find(({ id: idd }) => idd === id);
                return (
                  <div
                    id="list-item"
                    key={id}
                    className={cn(
                      styles.commandItem,
                      selected && styles.activeCommandItem
                    )}
                    onClick={
                      onClick
                        ? () =>
                            onClick({
                              name,
                              id,
                              selected,
                              avatar,
                              hex,
                              type: socialType,
                            })
                        : () => {
                            setData((state: any) => {
                              const clone = [...state];
                              const foundIndex = clone.findIndex(
                                ({ id: theId }: any) => id === theId
                              );
                              clone[foundIndex].selected =
                                !clone[foundIndex].selected;
                              return clone;
                            });
                          }
                    }
                  >
                    <div className={styles.leftPart}>
                      {type === "Channels" && (
                        <div className={styles.socialLogoContainer}>
                          {LogoRenderer(socialType, selected)}
                        </div>
                      )}
                      {type === "Members" || type === "Channels" ? (
                        <img className={styles.avatar} src={avatar} />
                      ) : (
                        <div
                          style={{ background: hex }}
                          className={styles.tagDot}
                        ></div>
                      )}
                      <p>{shortString(name, 22)}</p>
                    </div>
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selected ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </div>
                );
              }
            )
          ) : (
            <p className={styles.noResults}>No results found.</p>
          )}
          {type === "Channels" && (
            <div
              onClick={() => {
                router.push("/settings/socials");
              }}
              className={styles.addChannel}
            >
              <span></span>
              <PlusWithCircle />
              Add Channel
            </div>
          )}
          {type === "Members" && (
            <div
              onClick={() => {
                router.push("/settings/organization");
              }}
              className={styles.addChannel}
            >
              <PlusWithCircle />
              Add Members
            </div>
          )}
          {type === "Tags" && (
            <div
              onClick={() => {
                openCreate();
              }}
              className={styles.addChannel}
            >
              <PlusWithCircle />
              Add Tag
            </div>
          )}
        </div>
      </CommandList>
    </Command>
  );
};

export default Dropdown;
