import React, { useRef, useEffect, ReactNode, HTMLAttributes } from "react";

interface HoverButtonWithLottieProps {
  lottieJson: any;
  iconClassName: string;
  color: string;
  children: ReactNode;
}
interface LottieSvg {
  lottieJson: any;
  color: string;
  trigger: boolean;
}

const updateLottieColors = (animationData: any, color: string) => {
  // @ts-ignore
  const colorRGB = color
    .match(/\w\w/g)
    .map((x: string) => parseInt(x, 16) / 255);
  const colorArray = [colorRGB[0], colorRGB[1], colorRGB[2], 1];

  animationData.layers.forEach((layer: any) => {
    if (layer.shapes) {
      layer.shapes.forEach((shape: any) => {
        if (shape.it) {
          shape.it.forEach((item: any) => {
            if (item.ty === "st") {
              item.c.k = colorArray;
            }
          });
        }
      });
    }
  });

  return animationData;
};
export const LottieSvg: React.FC<
  LottieSvg & {
    loop?: boolean;
    autoPlay?: boolean;
  } & HTMLAttributes<HTMLButtonElement>
> = ({ lottieJson, color, trigger, loop, autoPlay, ...props }) => {
  const lottieRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<any>(null);

  useEffect(() => {
    if (lottieRef.current) {
      (async () => {
        const lottie = await import("lottie-web");

        instanceRef.current = lottie.default.loadAnimation({
          // @ts-ignore
          container: lottieRef.current,
          animationData: updateLottieColors(lottieJson, color),
          renderer: "svg",
          loop: !!loop,
          autoplay: !!autoPlay,
        });
      })();
    }

    return () => {
      if (instanceRef.current) {
        instanceRef.current.destroy();
      }
    };
  }, [lottieJson]);
  useEffect(() => {
    if (instanceRef.current && trigger) {
      instanceRef.current.goToAndPlay(0, true);
    }
  }, [trigger]);
  //@ts-ignore
  return <div ref={lottieRef} {...props}></div>;
};

export const ButtonWithLottie: React.FC<
  HoverButtonWithLottieProps & HTMLAttributes<HTMLButtonElement>
> = ({ lottieJson, iconClassName, children, color, ...props }) => {
  const lottieRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<any>(null);

  useEffect(() => {
    if (lottieRef.current) {
      (async () => {
        const lottie = await import("lottie-web");

        instanceRef.current = lottie.default.loadAnimation({
          // @ts-ignore
          container: lottieRef.current,
          animationData: updateLottieColors(lottieJson, color),
          renderer: "svg",
          loop: false,
          autoplay: false,
        });
      })();
    }

    return () => {
      if (instanceRef.current) {
        instanceRef.current.destroy();
      }
    };
  }, [lottieJson]);

  const handleMouseEnter = () => {
    if (instanceRef.current) {
      instanceRef.current.goToAndPlay(0, true);
    }
  };

  return (
    <button {...props} onMouseEnter={handleMouseEnter}>
      <div ref={lottieRef} className={iconClassName} />
      {children}
    </button>
  );
};
