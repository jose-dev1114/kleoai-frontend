import ContainerPage from "@/components/routes/container-onboard/container";
import PageHead from '@/components/page-head';
import React, { useEffect, useRef } from "react";

const TermsPage: React.FC = () => {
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
    <>
  
      <ContainerPage hideLogout={true} hidePrevious={true}>
        <div
          style={{
            width: "1000px",
            overflow: "scroll",
          }}
        >
          <div ref={divRef} data-id="2934d256-757a-49b1-97f8-b55121687563"></div>
        </div>
      </ContainerPage>
    </>
  );
};

export default TermsPage;
