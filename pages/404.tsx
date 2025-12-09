import ContainerPage from "@/components/routes/container-onboard/container";
import React from "react";
import Image from "next/image";
import KleoIcon from "@/icons/404/404.png";
import { Button } from "@/components/ui/button";
import styles from "@/components/routes/404/styles.module.scss";
import { useRouter } from "next/router";
function Custom404() {
  const router = useRouter();
  return (
    <ContainerPage hideLogout={true} hidePrevious={true}>
      <div className={styles.containerFourOFour}>
        <Image src={KleoIcon} alt="404 Icon" />
        <div className={styles.opsTitle}>Ooops... </div>
        <div className={styles.subtitle}>You’re not supposed to be here :(</div>
        <Button
          className="bg-[#F9FAFB] hover:bg-[#E5E7EB] text-black border border-[#E5E7EB]"
          onClick={() => router.push("/")}
        >
          Back to Kleo
        </Button>
      </div>
    </ContainerPage>
  );
}

export default Custom404;
