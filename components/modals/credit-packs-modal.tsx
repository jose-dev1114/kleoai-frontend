import cx from "classnames";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useModalStore } from "../../store";
import styles from "./styles/creditpacks.module.scss";
import { createStripeCreditsCheckout } from "@/utils/api.service";
import { handleErrorRequest } from "@/utils/error-handler";
import { toastError } from "@/utils/toasters";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";

type CreditPacksModalProps = {
  onrequestclose?: () => void;
} & React.HTMLAttributes<HTMLElement>;

interface CreditPack {
  id: string;
  name: string;
  credits: number;
  price: number;
  originalPrice?: number;
  savings?: string;
}

const CREDIT_PACKS: CreditPack[] = [
  {
    id: 'pack_1k',
    name: '1,000 Credits',
    credits: 1000,
    price: 10
  },
  {
    id: 'pack_2k',
    name: '2,000 Credits',
    credits: 2000,
    price: 20
  },
  {
    id: 'pack_3k',
    name: '3,000 Credits',
    credits: 3000,
    price: 30
  },
  {
    id: 'pack_5k',
    name: '5,000 Credits',
    credits: 5000,
    price: 50
  },
  {
    id: 'pack_10k',
    name: '10,000 Credits',
    credits: 10000,
    price: 100
  },
  {
    id: 'pack_25k',
    name: '25,000 Credits',
    credits: 25000,
    price: 250
  },
];

function CreditPacksModal({
  className,
  onrequestclose,
  ...props
}: CreditPacksModalProps) {
  const { showCreditPacksModal } = useModalStore((state) => state);
  const setShowModal = useModalStore((state) => state.setShowModal);
  const [selectedPack, setSelectedPack] = useState<CreditPack | null>(null);
  const [loading, setLoading] = useState(false);

  function closeModal() {
    onrequestclose?.();
    setSelectedPack(null);
  }

  const handlePurchase = async (pack: CreditPack) => {
    try {
      setLoading(true);
      setSelectedPack(pack);
      
      // Get current URL for success/cancel redirects
      const currentUrl = window.location.origin + window.location.pathname;
      
      const result = await createStripeCreditsCheckout({
        successUrl: currentUrl ,
        cancelUrl: currentUrl ,
        packId: pack.id
      });

      if (result && result?.url) {
        window.location.href = result.url;
      } else {
        setLoading(false);
        setSelectedPack(null);
      }
    } catch (e) {
      setLoading(false);
      setSelectedPack(null);
      toastError("Purchase Credits", handleErrorRequest(e));
    }
  };

  const formatCredits = (credits: number) => {
    return credits.toLocaleString();
  };

  return (
    <Dialog
      open={!!showCreditPacksModal}
      onOpenChange={(open) => !open && closeModal()}
    >
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle 
            style={{
              color: '#111827',
              textAlign: 'center',
              fontFamily: 'Inter',
              fontSize: '24px',
              fontStyle: 'normal',
              fontWeight: 700,
              lineHeight: 'normal'
            }}
          >
            Stay charged
          </DialogTitle>
          <DialogDescription className={styles.subtitle}>
            Add more credits anytime. Credits never expire.
          </DialogDescription>
        </DialogHeader>

        <div className={styles.packsGrid}>
          {CREDIT_PACKS.map((pack, index) => (
            <div
              key={index}
              className={cx(styles.packCard, {
                [styles.selected]: selectedPack?.credits === pack.credits,
                [styles.loading]: loading && selectedPack?.credits === pack.credits,
              })}
              onClick={() => !loading && handlePurchase(pack)}
            >
              <div className={styles.packContent}>
                <div className={"flex flex-col gap-2"}>
                   <div className={styles.credits}>
                  {formatCredits(pack.credits)}
                </div>
                <div className={styles.creditsLabel}>Credits</div>
                  </div>
               
                <div className={styles.price}>${pack.price}</div>
                
                {loading && selectedPack?.credits === pack.credits ? (
                  <div className={styles.loadingContainer}>
                    <LottieSvg
                      className={styles.loadingSpinner}
                      color="#fff"
                      autoPlay
                      loop
                      trigger
                      lottieJson={LottieLoadingJson}
                    />
                  </div>
                ) : (
                  <button className={styles.addButton}>
                    Add
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default CreditPacksModal;
