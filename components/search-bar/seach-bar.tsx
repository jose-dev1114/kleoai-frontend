import React, { ReactNode, useState } from "react";
import classNames from "classnames";
import styles from "./styles/search-bar.module.scss";
import Layout from "../layout/layout";
import SearchIcon from "@/icons/search.svg";
import CrossSvg from "@/icons/cross.svg";
import { useHotkeys } from "react-hotkeys-hook";
interface SearchBarProps {
  onSearch: (search: string) => void;
  placeholder?: string;
  searchIcon?: ReactNode;
  clearIcon?: ReactNode;
}

function SearchBar({
  onSearch,
  placeholder = "Search...",
  searchIcon,
  clearIcon,
}: SearchBarProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [searchFocused, setSearchFocus] = useState<boolean>(false);
  const [search, setSearch] = useState("");
  const onClear = () => {
    setSearch("");
    onSearch("");
  };

  // user user press "s" to focus on search input
  React.useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      console.log((e.target as HTMLElement).tagName);
      if (
        e.key === "s" &&
        !searchFocused &&
        !document.getElementsByClassName("ReactModal__Content").length &&
        !["input", "textarea"].includes(
          (e.target as HTMLElement).tagName.toLowerCase()
        ) &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.shiftKey &&
        !((e.target as HTMLElement).getAttribute("contenteditable") === "true")
      ) {
        setTimeout(() => {
          inputRef.current?.focus();
        }, 0);
      }
    };
    window.addEventListener("keypress", handleKeyPress);
    return () => {
      window.removeEventListener("keypress", handleKeyPress);
    };
  }, [searchFocused]);
  useHotkeys(
    ["meta+s", "ctrl+s"],
    () => {
      document.getElementById("myInput")?.focus();
      return false;
    },
    {
      enableOnFormTags: ["INPUT", "TEXTAREA", "SELECT"],
      preventDefault: true,
      enableOnContentEditable: true,
    }
  );
  return (
    <div className={styles.headerpart}>
      <div
        className={classNames(
          styles.inputForm,
          styles.content,
          searchFocused && styles.active
        )}
      >
        {search ? (
          clearIcon ? (
            <span onClick={onClear}>{clearIcon}</span>
          ) : (
            <CrossSvg className={styles.cross} onClick={onClear} />
          )
        ) : searchIcon ? (
          <span>{searchIcon}</span>
        ) : (
          <SearchIcon />
        )}
        <input
          type="text"
          id="myInput"
          placeholder={placeholder}
          value={search}
          ref={inputRef}
          className={styles.input}
          onFocus={() => setSearchFocus(true)}
          onBlur={() => setSearchFocus(false)}
          onChange={(e) => {
            const value = e.target.value;
            setSearch(value);
            onSearch(value.trim());
          }}
        />

        <div className={styles.hotKey}>
          <span>s</span>
        </div>
      </div>
    </div>
  );
}
SearchBar.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};
export default SearchBar;
