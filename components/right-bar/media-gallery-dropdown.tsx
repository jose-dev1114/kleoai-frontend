import { useState, useRef, useEffect, useCallback, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import ButtonCustom from "@/components/button/button";
import { useRouter } from "next/router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import MediaGalleryIcon from "@/icons/image-gen-chat/maingallery.svg";
import CheckMarkIcon from "@/icons/dropdown-select-checkmar.svg";
import ArrowRightIcon from "@/icons/image-gen-chat/angleright.svg";
import CreateStyleIcon from "@/icons/image-gen-chat/createStyle.svg";
import styles from "./right-bar.module.sass";
import AutoIcon from "@/icons/image-gen-chat/auto.svg";
import RealisticIcon from "@/icons/image-gen-chat/realistic.svg";
import GeneralIcon from "@/icons/image-gen-chat/general.svg";
import DesignIcon from "@/icons/image-gen-chat/design.svg";
import RandomIcon from "@/icons/image-gen-chat/random.svg";
import cx from "classnames";
import { useStylesStore } from "../../store";
import { fetchStyles } from "../../utils/api.service";


type Props = {
  onMediaGalleryAction?: (action: string) => void;
};

type AppState = "empty" | "hasStyles";

export function MediaGalleryDropdown({ onMediaGalleryAction }: Props) {
  const [open, setOpen] = useState(false);
  const [designStyleSubmenuOpen, setDesignStyleSubmenuOpen] = useState(false);
  const [submenuPosition, setSubmenuPosition] = useState({ top: 0, left: 0 });
  const designStyleRef = useRef<HTMLDivElement>(null);
  const stylesListRef = useRef<HTMLDivElement>(null);
  const scrollPositionRef = useRef<number>(0);
  const router = useRouter();
  
  // Use global styles store
  const { 
    styles: globalStyles, 
    selectedStyle, 
    selectedQuality,
    selectedDesignStyle,
    setSelectedStyle, 
    setSelectedQuality,
    setSelectedDesignStyle,
    setStyles, 
    setLoading 
  } = useStylesStore();

  // Fetch styles on component mount
  useEffect(() => {
    const loadStyles = async () => {
      try {
        setLoading(true);
        const stylesData = await fetchStyles();
        setStyles(stylesData);
      } catch (error) {
        console.error('Failed to fetch styles:', error);
      } finally {
        setLoading(false);
      }
    };

    if (!globalStyles) {
      loadStyles();
    }
  }, [globalStyles, setStyles, setLoading]);

  const handleQualitySelect = (quality: "High" | "Ultra", event?: React.MouseEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    setSelectedQuality(quality);
  };

  // Preserve scroll position during re-renders
  useLayoutEffect(() => {
    if (stylesListRef.current && scrollPositionRef.current > 0) {
      stylesListRef.current.scrollTop = scrollPositionRef.current;
    }
  });

  const handleStyleSelect = useCallback((style: any, event?: React.MouseEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    // Save current scroll position
    if (stylesListRef.current) {
      scrollPositionRef.current = stylesListRef.current.scrollTop;
    }
    setSelectedStyle(style);
    // Close design style submenu if the selected style has inspirationImageUrl
    if (style?.inspirationImageUrl) {
      setDesignStyleSubmenuOpen(false);
    }
  }, [setSelectedStyle]);

  const handleNoStyleSelect = useCallback((event?: React.MouseEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    // Save current scroll position
    if (stylesListRef.current) {
      scrollPositionRef.current = stylesListRef.current.scrollTop;
    }
    setSelectedStyle(null);
  }, [setSelectedStyle]);

  const handleDesignStyleSelect = (style: "AUTO" | "REALISTIC" | "GENERAL" | "DESIGN" | "FICTION") => {
    console.log('Selecting design style:', style);
    setSelectedDesignStyle(style);
  };

  const toggleDesignStyleSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('Toggle submenu clicked', designStyleSubmenuOpen);
    
    if (!designStyleSubmenuOpen && designStyleRef.current) {
      const rect = designStyleRef.current.getBoundingClientRect();
      const top = rect.top;
      let left = rect.left - 200; // Position to the left of the dropdown
      
      // Ensure submenu doesn't go off-screen
      if (left < 8) {
        left = 8;
      }
      
      console.log('Setting submenu position:', { top, left });
      setSubmenuPosition({ top, left });
    }
    setDesignStyleSubmenuOpen(!designStyleSubmenuOpen);
  };

  // Close design style submenu when selectedStyle has inspirationImageUrl
  useEffect(() => {
    if (selectedStyle?.inspirationImageUrl && designStyleSubmenuOpen) {
      setDesignStyleSubmenuOpen(false);
    }
  }, [selectedStyle, designStyleSubmenuOpen]);

  // Close both menu and submenu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      const submenu = document.querySelector('.designStyleSubmenu');
      const mainDropdown = document.querySelector('[data-radix-popper-content-wrapper]');
      
      // Check if click is outside both main dropdown and submenu
      const isOutsideMainDropdown = mainDropdown && !mainDropdown.contains(target);
      const isOutsideSubmenu = !submenu || !submenu.contains(target);
      const isOutsideDesignStyleRef = designStyleRef.current && !designStyleRef.current.contains(target);
      
      if (isOutsideMainDropdown && isOutsideSubmenu && isOutsideDesignStyleRef) {
        setDesignStyleSubmenuOpen(false);
        setOpen(false);
      }
    };

    if (open || designStyleSubmenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open, designStyleSubmenuOpen]);

  const designStyleOptions: { value: "AUTO" | "REALISTIC" | "GENERAL" | "DESIGN" | "FICTION"; icon: any; label: string }[] = [
    { value: "AUTO", icon: <AutoIcon />, label: "Auto" },
    { value: "REALISTIC", icon: <RealisticIcon />, label: "Realistic" },
    { value: "GENERAL", icon: <GeneralIcon />, label: "General" },
    { value: "DESIGN", icon: <DesignIcon />, label: "Design" }, 
  ];

  const handleCreateStyle = () => {
    router.push("/ai-gallery");
    setOpen(false);
  };

  const getQualityTokens = (quality: "High" | "Ultra") => {
    return quality === "Ultra" ? "9 credits per image" : "6 credits per image";
  };

  // Main Component Content
  const DropdownContent = () => {
    // If no styles exist, show only the Create Style section
    if (!globalStyles || globalStyles.length === 0) {
      return (
        <div className={styles.dropdownMainContent}>
          {/* Styles Section - Create Style Only */}
          <div className={styles.stylesSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>Styles</span>
            </div>
            <div className={styles.stylesList}>
              <div className={styles.createStyleItem} onClick={handleCreateStyle}>
                <div className={styles.styleItemContent}>
                  <span className={styles.styleItemIcon}><CreateStyleIcon /></span>
                  <span className={styles.styleItemText}>Create Style</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // If styles exist, show all sections
    return (
      <div className={styles.dropdownMainContent}>
        {/* Quality Section */}
        <div className={styles.qualitySection}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>Quality</span>
          </div>
          <div className={styles.qualityTabs}>
            <button
              className={cx(
                styles.qualityTab,
                selectedQuality === "High" && styles.activeQualityTab
              )}
              onClick={(e) => handleQualitySelect("High", e)}
            >
              High
            </button>
            <button
              className={cx(
                styles.qualityTab,
                selectedQuality === "Ultra" && styles.activeQualityTab
              )}
              onClick={(e) => handleQualitySelect("Ultra", e)}
            >
              Ultra
            </button>
          </div>
          <div className={styles.qualityTokens}>
            {getQualityTokens(selectedQuality)}
          </div>
        </div>

        {/* Design Style Section - Hidden when inspirationImageUrl exists */}
        {!selectedStyle?.inspirationImageUrl && (
          <div className={styles.designStyleSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>Design Style</span>
            </div>
            <div 
              ref={designStyleRef}
              className={styles.designStyleDropdown}
              onClick={toggleDesignStyleSubmenu}
            >
              <div className={styles.designStyleContent}>
                <div className={styles.designStyleIcon}>
                  {designStyleOptions.find(opt => opt.value === selectedDesignStyle)?.icon}
                </div>
                <span className={styles.designStyleText}>
                  {designStyleOptions.find(opt => opt.value === selectedDesignStyle)?.label || selectedDesignStyle}
                </span>
              </div>
              <ArrowRightIcon 
                className={cx(
                  styles.arrowIcon,
                  designStyleSubmenuOpen && styles.arrowIconRotated
                )} 
              />
            </div>
          </div>
        )}

        {/* Styles Section */}
        <div className={styles.stylesSection}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>Styles</span>
          </div>
          <div 
            ref={stylesListRef} 
            className={`${styles.stylesList} max-h-80 overflow-y-auto`}
            style={{ scrollBehavior: 'auto' }}
          >
            <div className={styles.createStyleItem} onClick={handleCreateStyle}>
              <div className={styles.styleItemContent}>
                <span className={styles.styleItemIcon}><CreateStyleIcon /></span>
                <span className={styles.styleItemText}>Create Style</span>
              </div>
            </div>
            <div
              className={cx(
                styles.styleItem,
                !selectedStyle && styles.activeStyleItem
              )}
              onClick={(e) => handleNoStyleSelect(e)}
            >
              <div className={styles.styleItemContent}>
                <span className={styles.styleItemIcon}>🚫</span>
                <span className={styles.styleItemText}>No Style</span>
              </div>
              {!selectedStyle && (
                <CheckMarkIcon />
              )}
            </div>
            {globalStyles.map((style) => (
              <div
                key={style.id}
                className={cx(
                  styles.styleItem,
                  selectedStyle?.id === style.id && styles.activeStyleItem
                )}
                onClick={(e) => handleStyleSelect(style, e)}
              >
                <div className={styles.styleItemContent}>
                  <span className={styles.styleItemIcon}>{style.emoji || "🎨"}</span>
                  <span
                    className={styles.styleItemText}
                    title={style.name}
                  >
                    {style.name.length > 16
                      ? `${style.name.substring(0, 16)}...`
                      : style.name}
                  </span>
                </div>
                {selectedStyle?.id === style.id && (
                  <CheckMarkIcon />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };


  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <div className={styles.mediaGalleryTrigger}>
        {selectedStyle && selectedStyle.emoji ? selectedStyle.emoji : <MediaGalleryIcon />}
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={"start"}
        sideOffset={8}
        side="top"
        className={cx(styles.dropdownContent, styles.mediaGalleryDropdown)}
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownContent />
        </div>
      </DropdownMenuContent>
      
      {/* Design Style Submenu - Rendered outside dropdown */}
      {designStyleSubmenuOpen && (
        <div 
          className={`${styles.designStyleSubmenu} designStyleSubmenu`}
          style={{
            position: 'fixed',
            top: `${submenuPosition.top}px`,
            left: `${submenuPosition.left}px`,
            zIndex: 99999,
            pointerEvents: 'auto',
          }}
        >
          {designStyleOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={cx(
                styles.designStyleOption,
                selectedDesignStyle === option.value && styles.activeDesignStyleOption
              )}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Option mousedown:', option.value);
                setSelectedDesignStyle(option.value);
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Option clicked:', option.value);
                setSelectedDesignStyle(option.value);
              }}
            >
              <div className={styles.designStyleOptionContent}>
                <span className={styles.designStyleOptionIcon}>{option.icon}</span>
                <span className={styles.designStyleOptionLabel}>{option.label}</span>
              </div>
              {selectedDesignStyle === option.value && (
                <CheckMarkIcon   />
              )}
            </button>
          ))}
        </div>
      )}
    </DropdownMenu>
  );
}
