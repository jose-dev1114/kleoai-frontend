import { useState, useCallback } from "react";
import { BrandVoice } from "../types";

import { toast } from "sonner";
import { useBrandVoiceStore, useModalStore, useUserStore } from "../../../../store";
import {
  analyzeBrandVoice,
  createBrandVoice,
  getAllBrandVoice,
  deleteBrandVoice,
  updateBrandVoice,
  searchBrandVoice
} from "@/utils/api.service";
import { toastError } from "@/utils/toasters";

  
interface ModalState {
  isLoading: boolean;
  isDone: boolean;
  mode: "create" | "edit" | "done" | "generated" | "isGenerating" | null;
  data: BrandVoice | null;
  analysisData: BrandVoice | null;
  message: string;
}

interface UseBrandVoiceReturn {
  modalState: ModalState;
  brandVoiceList: BrandVoice[];
  handleCloseModal: () => void;
  handleEditBrandVoice: (item: BrandVoice) => void;
  handleUpdateBrandVoice: (updatedData: BrandVoice) => void;
  handleCreateBrandVoice: (newData: BrandVoice) => void;
  handleCreateCardClick: () => void;
  getMenuItems: (item: BrandVoice) => Array<{
    label: string;
    onClick: () => void;
    loading: boolean;
  }>;
  handleGetAnalysisBrandVoice: (type: string, value: string | File) => void;
  onFetchAllBrandVoices: () => void;
  onSearch: (searchTerm: string) => void;
}

export const useBrandVoice = (): UseBrandVoiceReturn => {
  const [modalState, setModalState] = useState<ModalState>({
    isLoading: false,
    isDone: false,
    mode: null,
    data: null,
    analysisData: null,
    message: "",
  });
  const [brandVoiceList, setBrandVoiceList] = useState<BrandVoice[]>([]);

  const { setShowModal } = useModalStore((state) => state);
  const { globalUser } = useUserStore((state) => state);
    const { setBrandVoices, setSelectedBrandVoice , } = useBrandVoiceStore();
const noSubscription = globalUser?.subscription === null;
  const onFetchAllBrandVoices = useCallback(async () => {
    setModalState((prev) => ({ ...prev, isLoading: true }));
    const fetchedData: BrandVoice[] = await getAllBrandVoice();
    setBrandVoiceList(fetchedData);
    setBrandVoices(fetchedData);
    setModalState((prev) => ({ ...prev, isLoading: false }));
    setSelectedBrandVoice(null);
  }, [setBrandVoices, setSelectedBrandVoice]);

  const onSearch = useCallback((searchTerm: string) => {
    if (searchTerm === "") {
      onFetchAllBrandVoices();
      return;
    }
    const filteredData = brandVoiceList.filter((voice) =>
      voice.voiceName.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setBrandVoiceList(filteredData);
  }, [brandVoiceList, onFetchAllBrandVoices]);

  const resetModalState = useCallback(() => {
    setModalState({
      isLoading: false,
      isDone: false,
      mode: null,
      data: null,
      analysisData: null,
      message: "",
    });
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowModal("showCreateBrandVoiceModal", false);
  }, [setShowModal]);

  const handleGetAnalysisBrandVoice = useCallback(
    async (type: string, value: string | File) => {
      console.log(value);
      setModalState((prev) => ({
        ...prev,
        isLoading: true,
        mode: "isGenerating",
      }));
      const analyzeData = await analyzeBrandVoice(type, value);
      console.log(analyzeData);
      if (analyzeData.showModal){
        setShowModal("showNoCreditsLeft", true);
               setModalState((prev) => ({
          ...prev,
          isLoading: false,
          mode: null,
          analysisData: null,
        }));
        return ;
      }
      if (analyzeData === null    ) { 
        toastError("Generate Brand Voice", "Error while generating Brand Voice");
        setModalState((prev) => ({
          ...prev,
          isLoading: false,
          mode: null,
          analysisData: null,
        }));
        return ;
      }
      if (analyzeData) {
        setModalState((prev) => ({
          ...prev,
          isLoading: false,
          mode: "generated",
          analysisData: analyzeData,
        }));
      }
    },
    []
  );

  const handleGetEditBrandVoice = useCallback(
    (item: BrandVoice) => {
      resetModalState();
      setModalState((prev) => ({
        ...prev,
        mode: "edit",
        data: item,
      }));
    },
    [resetModalState]
  );

  const handleEditBrandVoice = useCallback(
    (item: BrandVoice) => {
      console.log("Edit Brand Voice with ID:", item.id);
      handleGetEditBrandVoice(item);
      setShowModal("showCreateBrandVoiceModal", true);
    },
    [handleGetEditBrandVoice, setShowModal]
  );

  const handleUpdateBrandVoice = useCallback(async (updatedData: BrandVoice) => {
    setModalState((prev) => ({ ...prev, isLoading: true }));
    const updatedBrandVoice =  await updateBrandVoice(updatedData); 
    if (updatedBrandVoice) {
      setModalState((prev) => ({
        ...prev,
        isLoading: false,
        isDone: true,
        mode: "done", 
        message: "Brand Voice updated",
      })); 

      await onFetchAllBrandVoices();
    }
  }, [onFetchAllBrandVoices]);

  const handleCreateBrandVoice = useCallback(async (newData: BrandVoice) => {
    setModalState((prev) => ({ ...prev, isLoading: true }));
    const createbrandvoice = await createBrandVoice(newData);
    if (createbrandvoice) {
      setModalState((prev) => ({
        ...prev,
        isLoading: false,
        isDone: true,
        mode: "done",
        message: "Brand Voice created",
        analysisData: newData,
      }));
      console.log("Created Data:", newData);
      // setSelectedBrandVoice(newData);
     await onFetchAllBrandVoices();
    }
  }, [onFetchAllBrandVoices]);

  const handleCreateCardClick = useCallback(() => {
    if (noSubscription) {
      setShowModal("showUpgradeModal", true);
      return;
    }
    if (brandVoiceList.length >= 10) {
      toast.info( 
        "Limit Reached. You can only have 10 Brand Voices at a time."
      );
      return;
    }
    setShowModal("showCreateBrandVoiceModal", true);
    resetModalState();
    setModalState((prev) => ({
      ...prev,
      mode: "create",
    }));
  }, [brandVoiceList.length, setShowModal, resetModalState]);

  const getMenuItems = useCallback(
    (item: BrandVoice) => [
      {
        label: "Edit",
        onClick: () => handleEditBrandVoice(item),
        loading: false,
      },
      {
        label: "Delete",
        onClick: async () => {
          setModalState((prev) => ({ ...prev, isLoading: true }));
         const isDeleted =  await deleteBrandVoice(item.id);
         setSelectedBrandVoice(null);
           if (isDeleted) {
            await onFetchAllBrandVoices();
            toast.success("Brand Voice has been deleted successfully.");
           }
        },
        loading: modalState.isLoading,
      },
    ],
    [handleEditBrandVoice, modalState.isLoading, onFetchAllBrandVoices, setSelectedBrandVoice]
  );

  return {
    modalState,
    brandVoiceList,
    handleCloseModal,
    onSearch,
    handleEditBrandVoice,
    handleUpdateBrandVoice,
    handleCreateBrandVoice,
    handleCreateCardClick,
    getMenuItems,
    handleGetAnalysisBrandVoice,
    onFetchAllBrandVoices,
  };
};
