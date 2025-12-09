import React, { useState, useEffect, ReactNode, CSSProperties } from "react";

interface FadeProps {
  in: boolean;
  duration?: number;
  children: ReactNode;
  removeFromDom?: boolean;
  className?: string;
  style?: any;
}

const Fade: React.FC<FadeProps> = ({
  in: inProp,
  duration = 500,
  children,
  className,
  style,
  removeFromDom = false,
}) => {
  const [isVisible, setIsVisible] = useState(inProp);

  useEffect(() => {
    if (inProp) {
      setIsVisible(true);
    } else {
      setTimeout(() => setIsVisible(false), duration);
    }
  }, [inProp, duration]);

  const transitionStyles: CSSProperties = {
    transition: `opacity ${duration}ms ease-in-out`,
    opacity: inProp ? 1 : 0,
    ...style,
  };

  if (removeFromDom)
    return (
      isVisible && (
        <div className={className} style={transitionStyles}>
          {children}
        </div>
      )
    );

  return (
    <div className={className} style={transitionStyles}>
      {children}
    </div>
  );
};

export default Fade;
