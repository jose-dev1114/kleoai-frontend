import InputField from "@/components/input-field/input-field";
import AngelRightIcon from "@/icons/onboard/angel-right.svg";
import { Button } from "@/components/ui/button";
import React from "react";
import { fetchOrganizationAnalyzes } from "@/utils/api.service";
import { toastError } from "@/utils/toasters";
import { useOnboardStore } from "../../store";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";

import styles from "./mobile.module.scss";

function AnalyzeMobile({ continueSlide }: { continueSlide: () => void }) {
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

  return (
    <div className="w-full h-full bg-white">
      <div className="pt-8 px-5">
        <h1 className="text-xl font-semibold text-gray-900 mb-2">
          Let&apos;s get to know your brand or business
        </h1>
        <p className="text-gray-600 text-sm mb-6">
          Enter your business website so Kleo can gather more info.
          Alternatively, you can enter your details manually.
        </p>
        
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
        <div className="text-red-500 text-sm mt-1 mb-8">{error}</div>
      </div>
      
      <div className="px-5 pt-4 pb-5 fixed bottom-0 left-0 right-0  ">
        <Button
          variant="default"
          className="w-full bg-white border border-gray-200 text-black py-2 mb-3"
          disabled={loading}
          onClick={() => onContinueManual()}
        >
          Enter manually
        </Button>
        <Button
          variant="default"
          className="w-full bg-[#f723f7] text-white py-2"
          onClick={() => onContinue(url)}
          disabled={error.length > 0 || loading || url.length === 0}
        >
          {loading ? (
            <LottieSvg
              className="w-20 relative transform -translate-y-1"
              color="FFFFFF"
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
  );
}

export default AnalyzeMobile;
