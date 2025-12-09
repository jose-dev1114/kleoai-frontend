import { FC } from "react";

export const Loader: FC<{
  size?: number;
  color?: string;
  lineWidth?: number;
}> = ({ size, color, lineWidth }) => {
  return (
    <div
      id="loading"
      style={Object.assign(
        {},
        size ? { width: `${size}px`, height: `${size}px` } : {},
        color ? { borderTopColor: color } : {},
        lineWidth ? { border: `${lineWidth}px solid rgba(255,255,255,.3)` } : {}
      )}
    ></div>
  );
};
