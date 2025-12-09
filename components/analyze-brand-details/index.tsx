import InputField from "@/components/input-field/input-field";
import AngelRightIcon from "@/icons/onboard/angel-right.svg";
import { Button } from "@/components/ui/button";
import React from "react";
import { fetchOrganizationAnalyzes } from "@/utils/api.service";
import { toastError } from "@/utils/toasters";
import { useOnboardStore } from "../../store";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";

import styles from "@/components/routes/onboarding/style/AnalyzeOrganizationPage.module.scss";
import AnalyzeMobile from "./mobile";
import { useWindowSize } from "../../utils/hooks";

function Analyze({ continueSlide }: { continueSlide: () => void }) {
  const { width } = useWindowSize();
  const isMobile = width ? width < 768 : false;
  const [error, setError] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const { setBrandDetails } = useOnboardStore();

  const onContinue = (url: string) => {
    setLoading(true);
    fetchOrganizationAnalyzes(url)
      .then((x) => {
        setBrandDetails({
          brandSummary: x.brand_summary,
          bussinesName: x.brand_name,
          serviceLocation: x.service_location,
          offeringType: x.offering_type,
          brandVoice: x.brand_voice,
          brandDetailSkip: true,
        });

        continueSlide();
      })
      .finally(() => {})
      .catch((e) => {
        setLoading(false);
        toastError(
          "Analyze organization",
          "Website data extraction failed. Please enter the details manually."
        );
      });
  };
  const onContinueManual = () => {
    setLoading(true);
    fetchOrganizationAnalyzes("")
      .then(() => {
        continueSlide();
      })
      .catch((e) => {
        setLoading(false);
        toastError("Something went wrong", "Please try again.");
      });
  };
  //   if (loading) {
  //     return (
  //       <ContainerPage
  //         hideLogout={true}
  //         hidePrevious={true}
  //         showOrganization={false}
  //       >
  //         <Loading isAnalyzing={true} />
  //       </ContainerPage>
  //     );
  //   }

  // If mobile, render the mobile component
  if (isMobile) {
    return <AnalyzeMobile continueSlide={continueSlide} />;
  }
  
  // Otherwise render the desktop component
  return (
    <div className="w-full flex justify-center items-center px-2 sm:px-4 md:px-6 py-2">
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.title}>
            Let&apos;s get to know your brand or business
          </div>
          <div className={styles.description}>
            Enter your business website so Kleo can gather more info.
            Alternatively, you can enter your details manually.
          </div>
        </div>
        <div className={styles.inputContainer}>
          <InputField
            placeholder="Enter your business website URL"
            style={{ border: error ? "1px solid #E23636" : "" }}
            onChange={(e) => {
              const value = e.target.value;
              setUrl(value);
              try {
                if (
                  !value.match(
                    /^(https?:\/\/)?([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})(\/.*)?$/g
                  )
                ) {
                  throw new Error("Invalid URL");
                }
                setError("");
              } catch (err) {
                setError("Please enter a valid URL");
              }
            }}
          />
          <div className={styles.error}>{error}</div>
        </div>
        <div className={styles.buttonGroup}>
          <Button
            variant="default"
            className={`${styles.manualButton} hover:bg-white/10 w-full md:w-auto`}
            disabled={loading}
            onClick={() => onContinueManual()}
          >
            Enter manually
          </Button>
          <Button
            variant="default"
            className={`${styles.analyzeButton} w-full md:w-auto`}
            onClick={() => onContinue(url)}
            disabled={error.length > 0 || loading || url.length === 0}
          >
            {loading ? (
              <LottieSvg
                className={styles.loadingButton}
                color="white"
                autoPlay
                loop
                trigger
                lottieJson={LottieLoadingJson}
              />
            ) : (
              <span className="flex items-center justify-center gap-2">
                Analyze
                <AngelRightIcon />
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Analyze;
