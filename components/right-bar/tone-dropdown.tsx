import { Dispatch, SetStateAction, useEffect, useState } from "react";
import ButtonCustom from "@/components/button/button";
import { useRouter } from "next/router";
import CheckMarkIcon from "@/icons/dropdown-select-checkmar.svg";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import BrandVoiceIcon from "@/icons/brandvoice.svg";
import styles from "./right-bar.module.sass";
import cx from "classnames";
import { getAllBrandVoice } from "@/utils/api.service";
import { BrandVoice } from "../routes/brand-voice/types";
import { useBrandVoiceStore } from "../../store";

export type Tone = {
  emoji: string;
  title: string;
  checked: boolean;
};
export type SimpleBrandVoiceType = {
  title: string;
  emoji: string;
  id: string;
};
type Props = {
  tones: Tone[];
  setTones: Dispatch<SetStateAction<Tone[]>>;
};

export function BrandVoicesDropdown({ tones, setTones }: Props) {
  const {
    setBrandVoices,
    brandVoices,
    selectedBrandVoice,
    setSelectedBrandVoice,
  } = useBrandVoiceStore();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const resetTones = () => {
    setTones(tones.map((tone) => ({ ...tone, checked: false })));
  };

  const handleBrandVoiceSelect = (newBrandvoice: BrandVoice) => {
    // If the same brand voice is selected again, deselect it
    if (selectedBrandVoice?.id === newBrandvoice.id) {
      setSelectedBrandVoice(null);
    } else {
      // Otherwise select the new brand voice and reset tones
      setSelectedBrandVoice(newBrandvoice);
      resetTones();
    }
    // setSelectedBrandVoice((prev) => {
    //   if (prev?.id === newBrandvoice.id) {
    //     return null; // Deselect current brand voice
    //   } else {
    //     resetTones(); // Reset tones when switching to brand voice
    //     return newBrandvoice;
    //   }
    // });
  };

  const loadData = async () => {
    const data = await getAllBrandVoice();
    setBrandVoices(data);
  };
  useEffect(() => {
    loadData();
  }, []);

  const handleToneSelect = (title: string) => {
    if (selectedBrandVoice) {
      setSelectedBrandVoice(null); // Deselect brand voice when switching to tones
    }

    setTones((prevTones) => {
      const selectedTones = prevTones.filter((tone) => tone.checked);
      const isAlreadyChecked = selectedTones.some(
        (tone) => tone.title === title
      );

      // leave at least 1 tone checked
      if (selectedTones.length === 1 && isAlreadyChecked) {
        return prevTones;
      }
      if (isAlreadyChecked) {
        return prevTones.map((tone) =>
          tone.title === title ? { ...tone, checked: false } : tone
        );
      }

      if (selectedTones.length < 3) {
        return prevTones.map((tone) =>
          tone.title === title ? { ...tone, checked: true } : tone
        );
      }

      return prevTones; // No changes if max tones are selected
    });
  };
  const renderTones = () => {
    const checkedTones = tones.filter((tone) => tone.checked);
    return (
      <>
        {checkedTones.map((tone) => (
          <span key={tone.title}>{tone.emoji}</span>
        ))}
      </>
    );
  };
  useEffect(() => {
    if (selectedBrandVoice) {
      setTones(tones.map((tone) => ({ ...tone, checked: false })));
    } else {
      setTones(
        tones.map((tone, index) =>
          index === 0 ? { ...tone, checked: true } : { ...tone, checked: false }
        )
      );
    }
  }, [selectedBrandVoice]);
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <div className={styles.brandVoiceTrigger}>
          <p>
            {selectedBrandVoice ? (
              <>
                <span>{selectedBrandVoice?.emoji}</span>
              </>
            ) : (
              renderTones()
            )}
          </p>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={"start"}
        sideOffset={8}
        onSelect={(e) => {
          setOpen(true);
        }}
        side="top"
        className={cx("w-56", styles.dropdownContent, "max-h-[70vh] overflow-y-auto")}
      >
        <DropdownMenuLabel
          className={cx(styles.dropdownLabel, styles.brandVoiceLabel)}
        >
          Brand Kit
        </DropdownMenuLabel>
        <DropdownMenuSeparator className={styles.sepLine} />
        <DropdownMenuGroup className={styles.dropdownMenuGroup}>
          {brandVoices &&
            brandVoices.length &&
            brandVoices.map((item) => (
              <div
                key={item.voiceName}
                className={cx(
                  styles.dropdownItem,
                  selectedBrandVoice?.voiceName === item.voiceName &&
                    styles.checkedItem
                )}
                onClick={() => handleBrandVoiceSelect(item)}
              >
                <p className={cx(styles.itemP, styles.brandVoiceP)}>
                  <span>{item.emoji}</span>
                  {item.voiceName}
                </p>
                {selectedBrandVoice?.voiceName === item.voiceName && (
                  <DropdownMenuShortcut>
                    <CheckMarkIcon />
                  </DropdownMenuShortcut>
                )}
              </div>
            ))}
          <ButtonCustom
            className={styles.genContextBtn}
            variant="none"
            onClick={() => {
              router.push("/brand-kit");
              setOpen(false);
            }}
            iconCustomSize={[24, 24]}
            icon={BrandVoiceIcon}
          >
            Create Brand Kit
          </ButtonCustom>
        </DropdownMenuGroup>
        <DropdownMenuLabel className={styles.dropdownLabel}>
          Tones
        </DropdownMenuLabel>
        <DropdownMenuSeparator className={styles.sepLine} />
        <DropdownMenuGroup className={styles.dropdownMenuGroup}>
          {tones.map(({ emoji, title, checked }) => (
            <div
              key={title}
              className={cx(
                styles.dropdownItem,
                checked && styles.checkedItem,
                tones.filter((tone) => tone.checked).length >= 3 &&
                  !checked &&
                  styles.disabledTone
              )}
              onClick={() => handleToneSelect(title)}
            >
              <p className={styles.itemP}>
                <span>{emoji}</span>
                {title}
              </p>
              {checked && (
                <DropdownMenuShortcut>
                  <CheckMarkIcon />
                </DropdownMenuShortcut>
              )}
            </div>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
