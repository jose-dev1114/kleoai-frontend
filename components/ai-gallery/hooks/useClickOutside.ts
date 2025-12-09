
import { useEffect } from "react";

export const useClickOutside = (
  ref: React.RefObject<HTMLElement>,
  condition: boolean,
  callback: (e: MouseEvent) => void
) => {
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (condition && ref.current && !ref.current.contains(event.target as Node)) {
        callback(event);
      }
    }
    
    if (condition) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [condition, callback, ref]);
};
