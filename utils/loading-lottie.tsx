import { LottieSvg } from "@/components/lottie/lottie";
import { FC } from "react";
import LottieJson from "@/lottie/loading-lottie.json";

export const LoaderLottie: FC<{
  size?: number;
  color?: string;
}> = ({}) => {
  return (
    <LottieSvg color="black" autoPlay loop trigger lottieJson={LottieJson} />
  );
};
