import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Layout from "@/components/layout/layout";
import { WelcomeScreen } from "@/components/onboard-v2/components/WelcomeScreen";
import { WebsiteAnalyzeStep } from "@/components/onboard-v2/components/business-onboarding/WebsiteAnalyzeStep";
import { ConfirmBrandKit } from "@/components/onboard-v2/components/business-onboarding/ConfirmBrandKit";
import { ReviewBrandVoice } from "@/components/onboard-v2/components/business-onboarding/ReviewBrandVoice";
import { AddBrandDocs } from "@/components/onboard-v2/components/business-onboarding/AddBrandDocs";
import { BrandKitStepper } from "@/components/onboard-v2/components/business-onboarding/BrandKitStepper";
import { useUserStore } from "../store";
import { fetchOrganizationAnalyzes, updateOrganizationReq, uploadBrandDocument, saveBrandKit, saveBrandVoiceFromKit } from "@/utils/api.service";
import { toastError, toastSuccess } from "@/utils/toasters";
import { orgById } from "@/components/routes/settings/Organization";

const BrandKit = () => {
  const router = useRouter();
  const { step } = router.query;
  const { globalUser } = useUserStore();

  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingDocs, setIsUploadingDocs] = useState(false);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [brandVoiceData, setBrandVoiceData] = useState<any>(null);
  const [brandDocuments, setBrandDocuments] = useState<any>(null);
  const [businessWebsiteUrl, setBusinessWebsiteUrl] = useState("");

  // Loading screen state
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [currentAnalysisStep, setCurrentAnalysisStep] = useState("");
  const [websiteHeroImage, setWebsiteHeroImage] = useState<string | null>(null);

  const primaryOrg = React.useMemo(() => {
    if (!globalUser?.primaryOrganization) return null;
    return orgById(globalUser?.primaryOrganization);
  }, [globalUser?.primaryOrganization]);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedAnalysisData = localStorage.getItem('analysisData');
    const savedBrandVoiceData = localStorage.getItem('brandVoiceData');
    const savedBrandDocuments = localStorage.getItem('brandDocuments');
    const savedWebsiteUrl = localStorage.getItem('businessWebsiteUrl');

    if (savedAnalysisData) {
      try {
        setAnalysisData(JSON.parse(savedAnalysisData));
      } catch (e) {
        console.error('Failed to parse analysisData:', e);
      }
    }

    if (savedBrandVoiceData) {
      try {
        setBrandVoiceData(JSON.parse(savedBrandVoiceData));
      } catch (e) {
        console.error('Failed to parse brandVoiceData:', e);
      }
    }

    if (savedBrandDocuments) {
      try {
        setBrandDocuments(JSON.parse(savedBrandDocuments));
      } catch (e) {
        console.error('Failed to parse brandDocuments:', e);
      }
    }

    if (savedWebsiteUrl) {
      setBusinessWebsiteUrl(savedWebsiteUrl);
    }
  }, []);

  // Handle step query parameter
  useEffect(() => {
    if (step && typeof step === 'string') {
      const stepNumber = parseInt(step, 10);
      if (!isNaN(stepNumber) && stepNumber >= 0 && stepNumber <= 4) {
        setCurrentStep(stepNumber);
      }
    }
  }, [step]);

  // Navigate to a specific step (for stepper clicks)
  const navigateToStep = (targetStep: number) => {
    // Only allow navigation to completed steps or current step
    if (targetStep <= currentStep) {
      setCurrentStep(targetStep);
      router.push(`/brand-kit?step=${targetStep}`, undefined, { shallow: true });
    }
  };

  // Wrapper component with stepper for steps 1-4
  const StepWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <BrandKitStepper currentStep={currentStep} onStepClick={navigateToStep} />
      <div className="flex-1">{children}</div>
    </div>
  );

  // Step 0: Welcome Screen (no stepper)
  if (currentStep === 0) {
    return (
      <WelcomeScreen
        userName={globalUser?.firstName}
        onGetStarted={() => {
          // Clear any stale data
          localStorage.removeItem('analysisData');
          localStorage.removeItem('brandVoiceData');
          localStorage.removeItem('brandDocuments');
          localStorage.removeItem('businessWebsiteUrl');

          setCurrentStep(1);
          router.push("/brand-kit?step=1", undefined, { shallow: true });
        }}
      />
    );
  }

  // Step 1: Website Analyze (with loading screen)
  if (currentStep === 1) {
    return (
      <StepWrapper>
        <WebsiteAnalyzeStep
        onAnalyze={(url) => {
          if (!url) {
            // User chose to continue without website - create empty analysis data
            const emptyAnalysisData = {
              brand_name: primaryOrg?.name || "",
              tagline: "",
              brand_summary: "",
              key_services: [],
              tone_indicators: [],
              color_palette: [],
              typography: {
                primary: "",
                secondary: "",
              },
              top_images: [],
              brand_voice: "",
              service_location: "online",
              offering_type: "services",
            };

            setAnalysisData(emptyAnalysisData);
            localStorage.setItem("analysisData", JSON.stringify(emptyAnalysisData));
            setCurrentStep(2);
            router.push("/brand-kit?step=2", undefined, { shallow: true });
            return;
          }

          setIsLoading(true);
          setBusinessWebsiteUrl(url);
          localStorage.setItem("businessWebsiteUrl", url);

          // Get website screenshot
          const screenshotUrl = `https://api.screenshotmachine.com/?key=e3d548&url=${encodeURIComponent(
            url
          )}&dimension=1024x768`;
          setWebsiteHeroImage(screenshotUrl);

          // Simulate progress updates
          const steps = [
            { name: "Pulling colors", progress: 20, delay: 2000 },
            { name: "Scraping fonts", progress: 40, delay: 4000 },
            { name: "Searching for a voice", progress: 60, delay: 6000 },
            { name: "Creating styles", progress: 80, delay: 8000 },
            { name: "Pulling photos", progress: 95, delay: 10000 },
          ];

          steps.forEach((step) => {
            setTimeout(() => {
              setAnalysisProgress(step.progress);
              setCurrentAnalysisStep(step.name);
            }, step.delay);
          });

          // Call analyze API
          fetchOrganizationAnalyzes(url)
            .then((response) => {
              const data = response?.data || response;

              if (!data) {
                toastError("URL is invalid", "Please try with a different URL");
                setIsLoading(false);
                setAnalysisProgress(0);
                setCurrentAnalysisStep("");
                setWebsiteHeroImage(null);
                return;
              }

              setAnalysisData(data);
              localStorage.setItem("analysisData", JSON.stringify(data));

              // Complete the progress
              setTimeout(() => {
                setAnalysisProgress(100);
                setCurrentAnalysisStep("Pulling photos");

                // Move to next step after a brief delay
                setTimeout(() => {
                  setIsLoading(false);
                  setAnalysisProgress(0);
                  setCurrentAnalysisStep("");
                  setWebsiteHeroImage(null);
                  setCurrentStep(2);
                  router.push("/brand-kit?step=2", undefined, { shallow: true });
                }, 500);
              }, 11000);
            })
            .catch((error) => {
              console.error("Analysis error:", error);
              toastError("Website data extraction failed. Please try again.");
              setIsLoading(false);
              setAnalysisProgress(0);
              setCurrentAnalysisStep("");
              setWebsiteHeroImage(null);
            });
        }}
        onBack={() => {
          // If loading, cancel the analysis and reset to input form
          if (isLoading) {
            setIsLoading(false);
            setAnalysisProgress(0);
            setCurrentAnalysisStep("");
            setWebsiteHeroImage(null);
          } else {
            // If not loading, go back to welcome screen
            setCurrentStep(0);
            router.push("/brand-kit?step=0", undefined, { shallow: true });
          }
        }}
        isLoading={isLoading}
        analysisProgress={analysisProgress}
        currentAnalysisStep={currentAnalysisStep}
        websiteHeroImage={websiteHeroImage}
      />
      </StepWrapper>
    );
  }

  // Step 2: Confirm Brand Kit
  if (currentStep === 2) {
    if (!analysisData) {
      // Redirect to step 1 if no analysis data
      router.push("/brand-kit?step=1", undefined, { shallow: true });
      return null;
    }

    return (
      <StepWrapper>
        <ConfirmBrandKit
          analysisData={analysisData}
          onConfirm={(editedData) => {
            setAnalysisData(editedData);
            localStorage.setItem("analysisData", JSON.stringify(editedData));
            setCurrentStep(3);
            router.push("/brand-kit?step=3", undefined, { shallow: true });
          }}
          onBack={() => {
            setCurrentStep(1);
            router.push("/brand-kit?step=1", undefined, { shallow: true });
          }}
        />
      </StepWrapper>
    );
  }

  // Step 3: Review Brand Voice
  if (currentStep === 3) {
    if (!analysisData) {
      // Redirect to step 1 if no analysis data
      router.push("/brand-kit?step=1", undefined, { shallow: true });
      return null;
    }

    return (
      <StepWrapper>
        <ReviewBrandVoice
          analysisData={analysisData}
          onContinue={(brandVoice) => {
            setBrandVoiceData(brandVoice);
            localStorage.setItem("brandVoiceData", JSON.stringify(brandVoice));
            setCurrentStep(4);
            router.push("/brand-kit?step=4", undefined, { shallow: true });
          }}
          onBack={() => {
            setCurrentStep(2);
            router.push("/brand-kit?step=2", undefined, { shallow: true });
          }}
        />
      </StepWrapper>
    );
  }

  // Step 4: Add Brand Docs
  if (currentStep === 4) {
    return (
      <StepWrapper>
        <AddBrandDocs
          isUploading={isUploadingDocs}
          setIsUploading={setIsUploadingDocs}
          onContinue={async (documents) => {
            setBrandDocuments(documents);
            localStorage.setItem("brandDocuments", JSON.stringify(documents));

            // Save to organization and complete
            if (!primaryOrg?.id) {
              toastError("Organization not found. Please try again.");
              throw new Error("Organization not found");
            }

            setIsLoading(true);

            try {
              // 1. Save Brand Kit (from ConfirmBrandKit data) to BrandKit table
              console.log("Saving Brand Kit...");
              await saveBrandKit({
                brandName: analysisData?.brand_name || primaryOrg.name,
                tagline: analysisData?.tagline || "",
                brandSummary: analysisData?.brand_summary || "",
                keyServices: analysisData?.key_services || [],
                toneIndicators: analysisData?.tone_indicators || [],
                colorPalette: analysisData?.color_palette || {},
                typography: analysisData?.typography || {},
                topImages: analysisData?.top_images || [],
                favicon: analysisData?.favicon || "",
              });
              console.log("Brand Kit saved successfully");

              // 2. Save Brand Voice (from ReviewBrandVoice data) to BrandVoice table
              if (brandVoiceData) {
                console.log("Saving Brand Voice...");
                await saveBrandVoiceFromKit(primaryOrg.id, {
                  voiceName: `${analysisData?.brand_name || primaryOrg.name} Voice`,
                  purpose: brandVoiceData.purpose || "",
                  audience: brandVoiceData.audience || "",
                  tone: brandVoiceData.tone || [],
                  emotions: brandVoiceData.emotions || [],
                  character: brandVoiceData.character || [],
                  syntax: brandVoiceData.syntax || [],
                  language: brandVoiceData.language || "English",
                  competitors: brandVoiceData.competitors || [],
                });
                console.log("Brand Voice saved successfully");
              }

              // 3. Extract and upload all documents
              const allUploads: Array<{
                name: string;
                type: 'pdf' | 'doc' | 'text' | 'url';
                content: string;
              }> = [];

              documents.forEach((section: any) => {
                section.cards.forEach((card: any) => {
                  card.uploads.forEach((upload: any) => {
                    allUploads.push({
                      name: upload.name,
                      type: upload.type,
                      content: upload.content,
                    });
                  });
                });
              });

              // Upload all documents to the backend
              if (allUploads.length > 0) {
                console.log(`Uploading ${allUploads.length} documents...`);

                const uploadPromises = allUploads.map((upload) =>
                  uploadBrandDocument(primaryOrg.id, upload)
                    .catch((error) => {
                      console.error(`Failed to upload ${upload.name}:`, error);
                      return null; // Continue with other uploads even if one fails
                    })
                );

                await Promise.all(uploadPromises);
                console.log("All documents uploaded successfully");
              }

              // 4. Update organization with brand details (legacy support)
              const brandDetails = {
                brandSummary: analysisData?.brand_summary || "",
                bussinesName: analysisData?.brand_name || primaryOrg.name,
                serviceLocation: analysisData?.service_location || "local",
                offeringType: analysisData?.offering_type || "services",
                brandVoice: brandVoiceData || "",
                brandDetailSkip: false,
              };

              await updateOrganizationReq(primaryOrg.id, null, brandDetails, true);

              toastSuccess("Brand Kit created successfully!");

              // Clear localStorage
              localStorage.removeItem('analysisData');
              localStorage.removeItem('brandVoiceData');
              localStorage.removeItem('brandDocuments');
              localStorage.removeItem('businessWebsiteUrl');

              // Redirect to calendar or dashboard
              router.push("/calendar");
            } catch (error) {
              console.error("Error saving brand kit:", error);
              toastError("Failed to save Brand Kit. Please try again.");
              setIsLoading(false);
              throw error; // Re-throw so AddBrandDocs can catch it
            }
          }}
          onBack={() => {
            setCurrentStep(3);
            router.push("/brand-kit?step=3", undefined, { shallow: true });
          }}
        />
      </StepWrapper>
    );
  }

  // Fallback: redirect to step 0 if no valid step
  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Loading Brand Kit...</h2>
          <button
            onClick={() => {
              setCurrentStep(0);
              router.push("/brand-kit?step=0", undefined, { shallow: true });
            }}
            className="px-6 py-2 bg-gradient-to-r from-[#F723F7] to-[#BD41DF] text-white rounded-lg"
          >
            Start Brand Kit
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default BrandKit;

