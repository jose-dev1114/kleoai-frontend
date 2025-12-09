import ContainerPage from "@/components/routes/container-onboard/container";
import React, { useEffect, useRef } from "react";

interface CustomDivProps extends React.HTMLAttributes<HTMLDivElement> {
  name?: string;
}

const CookiesPage: React.FC<CustomDivProps> = () => {
  const scriptLoaded = useRef(false);
  const divRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scriptLoaded.current) return;

    const script = document.createElement("script");
    script.id = "termly-jssdk";
    script.src = "https://app.termly.io/embed-policy.min.js";
    script.async = true;

    document.body.appendChild(script);
    scriptLoaded.current = true;

    return () => {
      document.body.removeChild(script);
    };
  }, []);
  useEffect(() => {
    if (divRef.current) {
      divRef.current.setAttribute("name", "termly-embed");
    }
  }, []);
  return (
    <ContainerPage hideLogout={true} hidePrevious={true}>
      <div
        style={{
          width: "1000px",
          overflow: "scroll",
        }}
      >
        <div ref={divRef} data-id="5cf54e4a-dc04-476a-b3c8-62ce552febb5"></div>
      </div>
    </ContainerPage>
  );
};

export default CookiesPage;
