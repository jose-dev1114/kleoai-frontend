import InputField from "@/components/input-field/input-field";
import styles from "@/components/routes/onboarding/style/BrandPage.module.scss";
import TextArea from "@/components/textarea/textarea";
import Button from "@/components/button/button";
import HomeIcon from "@/icons/onboard/home.svg";
import GlobeIcon from "@/icons/onboard/globe.svg";
import BasketShopingIcon from "@/icons/onboard/basket-shopping.svg";
import ReceipIcon from "@/icons/onboard/receip.svg";
import ShieldCheckIcon from "@/icons/onboard/shield-check.svg";
import {
  BrandDetails,
  useOnboardStore,
  useOrganizationSelectedStore,
  useUserStore,
} from "../../store";
import ContainerPage from "@/components/routes/container-onboard/container";
import { updateOrganizationReq } from "@/utils/api.service";
import { useRouter } from "next/router";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";
import { useEffect, useState } from "react";
import { Plan } from "@/utils/api.types";

interface BrandPageProps {
  setLoading: (loading: boolean) => void;
  loading: boolean;
  continueSlide: () => void;
}

const BrandPage: React.FC<BrandPageProps> = ({
  setLoading,
  loading,
  continueSlide,
}) => {
  const router = useRouter();
  const { organizationSelected } = useOrganizationSelectedStore();
  const [submitLoading, setSubmitLoading] = useState(false);
  const { globalUser } = useUserStore();
  const primaryOrg = globalUser?.organizations.find(
    (org) => org.id === globalUser?.primaryOrganization
  );
const noSubscription = globalUser?.subscription === null
  const updateBrandDetails = async (id: string, brandDetails: BrandDetails) => {
    setSubmitLoading(true);
    updateOrganizationReq(id, null, brandDetails, true)
      .then(() => {
        const redirectUrl =
          noSubscription
            ? "/calendar?sub-success=true&tier=free"
            : "/calendar";
        window.location.replace(redirectUrl);
      })
      .catch((e) => {
        setSubmitLoading(false);
      });
  };

  const { brandDetails, setBrandDetails } = useOnboardStore();

  const countText = 700 - brandDetails.brandSummary.trim().length;
  const handleLocation = (serviceLocation: any) => {
    setBrandDetails({ ...brandDetails, serviceLocation });
  };
  const handleOffer = (offeringType: any) => {
    setBrandDetails({ ...brandDetails, offeringType });
  };

  const disableButton =
    brandDetails.brandSummary.length < 140 ||
    brandDetails.serviceLocation.length === 0 ||
    brandDetails.offeringType.length === 0;

  return (
    <div className={styles.brandPageContainer}>
      {/* <div className={styles.firstSection}>
        <div className={styles.header}>
          <div className={styles.title}>Brand Name</div>
          <div className={styles.subtitle}>
            Provide the official name of your business. For example, Kleo.
          </div>
        </div>
        <InputField
          value={brandDetails.bussinesName}
          onChange={(e) => {
            setBrandDetails({
              ...brandDetails,
              bussinesName: e.target.value,
            });
          }}
          placeholder="Enter the name of your business"
        />
      </div> */}

      <div className={styles.secondSection}>
        <div className={styles.header}>
          <div className={styles.title}>Where do you serve your customers</div>
          <div className={styles.subtitle}>
            Indicate whether your business primarily serves its customers at a
            physical location or online.
          </div>
        </div>

        <div className={styles.card}>
          <div
            className={`${styles.cardItems} ${
              brandDetails.serviceLocation === "local"
                ? styles.isActiveCard
                : ""
            }`}
            onClick={() => handleLocation("local")}
          >
            <div className={styles.cardItem}>
              <div>
                <HomeIcon />
              </div>
              <div className={styles.cardItemTitle}>Local</div>
              <div className={styles.cardItemDescription}>
                For businesses that sell physical products or goods. This
                includes retail stores, restaurants, and similar businesses.
              </div>
            </div>
          </div>
          <div
            className={`${styles.cardItems} ${
              brandDetails.serviceLocation === "online"
                ? styles.isActiveCard
                : ""
            }`}
            onClick={() => handleLocation("online")}
          >
            <div className={styles.cardItem}>
              <div>
                <GlobeIcon />
              </div>
              <div className={styles.cardItemTitle}>Online</div>
              <div className={styles.cardItemDescription}>
                For businesses operating primarily online, This includes
                e-commerce platforms, agencies and other digital services.
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.thirdSection}>
        <div className={styles.header}>
          <div className={styles.title}>
            What do you offer to your customers?
          </div>
          <div className={styles.subtitle}>
            Indicate whether your business primarily offers physical products or
            services to its customers.
          </div>
        </div>

        <div className={styles.card}>
          <div
            className={`${styles.cardItems} ${
              brandDetails.offeringType === "products"
                ? styles.isActiveCard
                : ""
            }`}
            onClick={() => handleOffer("products")}
          >
            <div className={styles.cardItem}>
              <div>
                <BasketShopingIcon />
              </div>
              <div className={styles.cardItemTitle}>Products</div>
              <div className={styles.cardItemDescription}>
                For businesses that sell physical products or goods. This
                includes retail stores, restaurants, and similar businesses.
              </div>
            </div>
          </div>
          <div
            className={`${styles.cardItems} ${
              brandDetails.offeringType === "services"
                ? styles.isActiveCard
                : ""
            }`}
            onClick={() => handleOffer("services")}
          >
            <div className={styles.cardItem}>
              <div>
                <ReceipIcon />
              </div>
              <div className={styles.cardItemTitle}>Services</div>
              <div className={styles.cardItemDescription}>
                For businesses that provide services to customers. This includes
                salons, repair shops, and and similar businesses.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.fourthSection}>
        <div className={styles.header}>
          <div className={styles.title}>Brand summary</div>
          <div className={styles.subtitle}>
            In around 140 words, highlight the primary products or services you
            offer your customers and your target audience. Kleo AI will utilize
            this information for context when creating content for you.
          </div>
        </div>
        <div className={styles.textAreaContainer}>
          <TextArea
            className={styles.textArea}
            onChange={(e) => {
              const value = e.target.value;
              setBrandDetails({
                ...brandDetails,
                brandSummary: value.slice(0, 700),
              });
            }}
            onPaste={(e) => {
              // Get pasted text from clipboard
              const clipboardData = e.clipboardData || window.clipboardData;
              const pastedText = clipboardData.getData('text');
              
              // Calculate the new value after paste (current value + pasted text)
              const selectionStart = e.currentTarget.selectionStart || 0;
              const selectionEnd = e.currentTarget.selectionEnd || 0;
              const currentValue = brandDetails.brandSummary;
              const newValue = currentValue.substring(0, selectionStart) + 
                              pastedText + 
                              currentValue.substring(selectionEnd);
              
              // Update state immediately with the new combined text (respecting max length)
              setTimeout(() => {
                setBrandDetails({
                  ...brandDetails,
                  brandSummary: newValue.slice(0, 700),
                });
              }, 0);
            }}
            value={brandDetails.brandSummary}
            placeholder="Enter your description for Kleo to analyze (minimum 140 characters)..."
            maxLength={700}
            minLength={140}
          />
          {/* <div className={styles.textAreaCount}>
            <span>{countText}</span>
          </div> */}
        </div>
      </div>

      <div
        className={styles.fiveSection}
        // onClick={() => {
        //   setShowModal("showVerificationBrand", true);
        //   console.log(showVerificationBrand);
        // }}
      >
        <div
          style={{
            padding: "20px",
          }}
        >
          <div className={styles.header}>
            <div>
              <ShieldCheckIcon />
            </div>
            <div className={styles.title}>Verify your data to continue</div>
          </div>
          <div className={styles.subtitle}>
            To access Kleo’s products, please verify your business information.
            This step ensures seamless integration and the best possible
            performance across all Kleo services.
          </div>
        </div>
      </div>
      <div className={styles.stickyButtonContainer}>
        <Button
          disabled={disableButton || submitLoading}
          variant="default"
          className={styles.submitButton}
          onClick={() => {
            if (!primaryOrg) return;
            updateBrandDetails(primaryOrg?.id ?? "", brandDetails);
          }}
        >
          {submitLoading ? (
            <LottieSvg
              className={styles.loadingButton}
              color="#fff"
              autoPlay
              loop
              trigger
              lottieJson={LottieLoadingJson}
            />
          ) : (
            <>Submit</>
          )}
        </Button>
      </div>
    </div>
  );
};
export default BrandPage;
