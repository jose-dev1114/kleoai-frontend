import Layout from "@/components/layout/layout";
import React, { ReactNode, useEffect } from "react";
import BrandVoiceList from "../components/routes/brand-voice/list-brand-voice";
import Button from "@/components/button/button";
import classNames from "classnames";
import styles from "../components/routes/brand-voice/styles/brand-voice-page.module.scss";
import PlusIcon from "@/icons/plus.svg";
import { useBrandVoice } from "@/components/routes/brand-voice/hooks/useBrandVoice";
import SearchBar from "@/components/search-bar/seach-bar";

function BrandVoice() {
  const {
    brandVoiceList,
    onFetchAllBrandVoices,
    modalState,
    handleCloseModal,
    handleUpdateBrandVoice,
    handleCreateBrandVoice,
    handleCreateCardClick,
    getMenuItems,
    handleGetAnalysisBrandVoice,
    onSearch,
  } = useBrandVoice();
  const [search, setSearch] = React.useState("");

  useEffect(() => {
    onFetchAllBrandVoices();
  }, [onFetchAllBrandVoices]);
  return (
    <>
      <div className={styles.brandVoicePage}>
        <SearchBar
          onSearch={(searchText) => {
            setSearch(searchText);
            onSearch(searchText);
          }}
          placeholder="Search for a Brand Voice"
        />
        <div className={classNames(styles.pagecontent, styles.content)}>
          <div className={styles.divider}>
            <h2>Brand Voice</h2>
            <div className="flex items-center gap-2">
              <Button
                className={classNames(styles.newBtn,styles.learn)}
                variant="default"
                onClick={() =>
                  window.open(
                    "https://support.mykleo.ai/en/articles/10754985-create-your-brand-voice"
                  )
                }
              >
                <span>Learn More</span>
              </Button>
              <Button
                className={classNames(styles.newBtn, styles.ll)}
                icon={PlusIcon}
                variant="default"
                disabled={modalState.isLoading}
                onClick={handleCreateCardClick}
              >
                <span>Create Brand Voice</span>
              </Button>
            </div>
          </div>

          <BrandVoiceList
            getMenuItems={getMenuItems}
            handleCloseModal={handleCloseModal}
            brandVoiceList={brandVoiceList}
            handleCreateBrandVoice={handleCreateBrandVoice}
            handleCreateCardClick={handleCreateCardClick}
            handleGetAnalysisBrandVoice={handleGetAnalysisBrandVoice}
            handleUpdateBrandVoice={handleUpdateBrandVoice}
            modalState={modalState}
            searchText={search}
          />
        </div>
      </div>
    </>
  );
}

BrandVoice.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default BrandVoice;
