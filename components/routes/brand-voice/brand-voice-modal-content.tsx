import React from "react";
import CustomTabs from "./customtabs";
import BrandVoiceLoader from "./brand-voice-loader";
import SuccessMessage from "./success-message";
import {  BrandVoice } from "./types";

interface BrandVoiceModalContentProps {
  modalState: {
    isLoading: boolean;
    isDone: boolean;
    mode: "create" | "edit" | "done" | "generated" | "isGenerating" | null;
    data: BrandVoice | null;
    analysisData: BrandVoice | null;
    message: string;
  };
  handleCloseModal: () => void;
  handleUpdateBrandVoice: (updatedData: BrandVoice) => void;
  handleCreateBrandVoice: (newData: BrandVoice) => void;
  handleGetAnalysisBrandVoice: () => void;
}

const BrandVoiceModalContent: React.FC<BrandVoiceModalContentProps> = ({
  modalState,
  handleCloseModal,
  handleUpdateBrandVoice,
  handleCreateBrandVoice,
  handleGetAnalysisBrandVoice,
}) => {
  const { isLoading, isDone, mode, data, analysisData, message } = modalState;

  if (isLoading) {
    return <BrandVoiceLoader mode={mode} />;
  }

  if (isDone) {
    return (
      <SuccessMessage message={message} handleCloseModal={handleCloseModal} />
    );
  }

  return (
    <CustomTabs
      onCloseModal={handleCloseModal}
      onUpdateBrandVoice={handleUpdateBrandVoice}
      onCreateBrandVoice={handleCreateBrandVoice}
      dataFromEdit={mode === "edit" ? data : null}
      onAnaliseBrandVoice={handleGetAnalysisBrandVoice}
      dataFromAnalise={analysisData}
      isBrandVoiceEdit={mode === "edit"}
      isBrandVoiceGenerated={Boolean(analysisData)}
    />
  );
};

export default BrandVoiceModalContent;
