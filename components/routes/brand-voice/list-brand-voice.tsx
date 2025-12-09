import React, { ReactNode } from "react";
import Layout from "@/components/layout/layout";
import { Card, CardFooter } from "@/components/ui/card";
import BrandVoiceIcon from "@/icons/brand-voice-black.svg";
import MoreVertical from "@/icons/more-vertical.svg";
import Button from "@/components/button/button";
import { MenuPopover } from "@/components/menu-pop-over/menu-pop-over";
import CreateBrandVoiceModal from "@/components/modals/create-brand-voice";
import { BrandVoice } from "./types";
import styles from "./styles/brand-voice-list.module.sass";
import stylesM from "../brand-voice/styles/brand-voice-page.module.scss";
import BrandVoiceModalContent from "./brand-voice-modal-content";
import SkeletonScreenList from "./skeleton-screen-list";
import NoSearchResult from "@/imgs/NoSearchResult.png";
import NoBVoices from "@/imgs/nobrandvoices.png";
import Image from "next/image";
import { useBrandVoiceStore, useChatStore } from "../../../store";

function BrandVoiceList({
  brandVoiceList,
  modalState,
  handleCloseModal,
  handleUpdateBrandVoice,
  handleCreateBrandVoice,
  handleCreateCardClick,
  getMenuItems,
  handleGetAnalysisBrandVoice,
  searchText,
}: {
  brandVoiceList: BrandVoice[];
  modalState: any;
  handleCloseModal: any;
  handleUpdateBrandVoice: any;
  handleCreateBrandVoice: any;
  handleCreateCardClick: any;
  getMenuItems: any;
  handleGetAnalysisBrandVoice: any;
  searchText: string;
}) {
  const { setSelectedBrandVoice } = useBrandVoiceStore();
  const {
    chatWidth,
    setChatWidth,
    setHistoryMode,
    historyMode,
    initializeFromLocalStorage,
  } = useChatStore();
  const changeTheStyle = () => {
    if (modalState.mode === "create" || modalState.isLoading === true) {
      return stylesM.createModalHeight;
    }
    if (modalState.mode === "edit" || modalState.mode === "generated") {
      return stylesM.editModalHeight;
    }

    if (modalState.mode === "done") {
      return stylesM.doneModalHeight;
    }
    return "";
  };
  if (!brandVoiceList) {
    return null;
  }
  return (
    <div className={styles.container}>
      <CreateBrandVoiceModal
        classNameOverlay={stylesM.overlayModal}
        className={`${stylesM.brandVoicemodal} ${changeTheStyle()}`}
      >
        <BrandVoiceModalContent
          modalState={modalState}
          handleCloseModal={handleCloseModal}
          handleUpdateBrandVoice={handleUpdateBrandVoice}
          handleCreateBrandVoice={handleCreateBrandVoice}
          handleGetAnalysisBrandVoice={handleGetAnalysisBrandVoice}
        />
      </CreateBrandVoiceModal>
      {modalState.isLoading ? (
        <SkeletonScreenList />
      ) : brandVoiceList && brandVoiceList.length ? (
        brandVoiceList.map((item: BrandVoice) => (
          <Card className={styles.itemCard} key={item.id}>
            <div
              className={styles.itemHeader}
              style={{ backgroundColor: item.color }}
            >
              <div className={styles.itemEmoji}>{item.emoji}</div>
              <Button
                variant="default"
                className={styles.useBrandVoiceButton}
                onClick={() => {
                  setHistoryMode(false);
                  setChatWidth(424);
                  setSelectedBrandVoice(item);
                }}
              >
                Use Brand Voice
              </Button>
            </div>
            <CardFooter className={styles.cardFooter}>
              <div className={styles.cardFooterText}>{item.voiceName}</div>
              <MenuPopover
                actions={getMenuItems(item)}
                id={item.id}
                classNameTriggerButton={stylesM.openpopup}
              >
                <MoreVertical />
              </MenuPopover>
            </CardFooter>
          </Card>
        ))
      ) : (
        <>
          {searchText && searchText.length ? (
            <div className={styles.noresult}>
              <div className={styles.emptywrapper}>
                <Image
                  src={NoSearchResult}
                  alt="No result"
                  width={205}
                  height={205}
                />
              </div>
              <h3>No results found</h3>
              <p>We couldn’t find a Brand Voice with that name</p>
            </div>
          ) : (
            <div className={styles.noresult}>
              <div className={styles.emptywrapper}>
                <Image
                  src={NoBVoices}
                  alt="No result"
                  width={205}
                  height={205}
                />
              </div>
              <h3>You have no Brand Voices</h3>
              <p>Create a Brand Voice to categorize your content</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

BrandVoiceList.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default BrandVoiceList;
