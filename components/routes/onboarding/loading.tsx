import React from "react";
import KleoWhiteIcon from "@/imgs/kleo-logo-white.svg";
import CompanyIcon from "@/icons/company.svg";
import { useOnboardStore } from "../../../store";
import styles from "./style/LoadingPage.module.scss";

export const Loading = ({ isAnalyzing }: { isAnalyzing: boolean }) => {
  const { workspaceDetails } = useOnboardStore();
  const AnalaizingComponent = () => (
    <>
      <div className={styles.title}>We are analyzing your brand</div>
      <div className={styles.description}>
        Hold tight, we will gather all the information we can
      </div>
    </>
  );
  const SettingUpOrganizationComponent = () => (
    <>
      <div className={styles.title}>We are setting up your Organization...</div>
      <div className={styles.description}>
        Next, explore the features and start scheduling your posts
      </div>
      <div className={styles.companyIcon}>
        <CompanyIcon />
        <div className={styles.companyName}>{workspaceDetails.name}</div>
      </div>
    </>
  );
  return (
    <div className={styles.container}>
      <div>
        <div className={styles.robot}>
          <div className="loader">
            <div className="loader_cube loader_cube--color"></div>
            <div className="loader_cube loader_cube--glowing"></div>
          </div>
          <KleoWhiteIcon />
        </div>
      </div>

      {isAnalyzing ? (
        <AnalaizingComponent />
      ) : (
        <SettingUpOrganizationComponent />
      )}
    </div>
  );
};
