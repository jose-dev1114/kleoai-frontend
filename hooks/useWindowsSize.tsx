import { useEffect, useState } from "react";

export const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    // Make sure window is available (only runs on client)
    if (typeof window === "undefined") return;

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    // Set initial size
    handleResize();

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Cleanup on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = windowSize.width > 0 && windowSize.width <= 549;
  const isTablet = windowSize.width > 549 && windowSize.width <= 768;
  const isSmallScreen = windowSize.width > 0 && windowSize.width <= 1050;
  const isDesktop = windowSize.width > 768;

  return {
    ...windowSize,
    isMobile,
    isTablet,
    isSmallScreen,
    isDesktop,
  };
};
