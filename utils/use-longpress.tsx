import { useEffect, useRef, useState } from "react";

function useLongPress(callback: any, { delay = 300 } = {}) {
  const [isPressing, setIsPressing] = useState(false);
  const timeoutRef = useRef<any>(null);

  useEffect(() => {
    console.log({ isPressing });
    if (isPressing) {
      callback(); // Trigger an immediate change
      console.log({ delay });
      timeoutRef.current = setInterval(callback, delay);
    } else {
      clearInterval(timeoutRef.current);
    }
    return () => clearInterval(timeoutRef.current);
  }, [isPressing, callback, delay]);

  const startPress = () => setIsPressing(true);
  const endPress = () => {
    console.log("mouse up");
    setIsPressing(false);
  };

  return {
    onMouseDown: startPress,
    onMouseUp: endPress,
    onMouseLeave: endPress,
  };
}
export default useLongPress;
