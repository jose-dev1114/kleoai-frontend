import { PaymentOverdueScreen } from "@/components/layout/payment-overdue";
import Head from "next/head";

export default function PaymentOverduePage() {
  return (
    <>
      <Head>
        <title>Kleo | Payment Overdue</title>
      </Head>
      <PaymentOverdueScreen />
    </>
  );
}
