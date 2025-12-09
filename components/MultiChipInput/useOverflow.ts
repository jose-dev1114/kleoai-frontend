 

import { useState, useEffect } from "react";

const useOverflow = (ref: React.RefObject<HTMLElement>) => {
  const [isOverflowing, setIsOverflowing] = useState(false);

  const checkOverflow = () => {
    if (ref.current) {
      const { scrollWidth, clientWidth } = ref.current;
      setIsOverflowing(scrollWidth > clientWidth);
    }
  };

  useEffect(() => {
    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => {
      window.removeEventListener("resize", checkOverflow);
    };
  }, [ref]);

  return isOverflowing;
};

export default useOverflow;
