// components/LoadingContainer.jsx
import React from "react";

type Props = {
  children: React.ReactNode;
  isLoading: boolean;
};
const LoadingContainer = ({ children, isLoading }: Props) => {
  return <div className={isLoading ? "loading-container" : ""}>{children}</div>;
};

export default LoadingContainer;
