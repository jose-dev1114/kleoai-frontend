import { ReactNode, useEffect, useState } from "react";
import Layout from "../components/layout/layout";
import toast from "react-hot-toast";
import { getUser } from "../utils/api.service";
import { useUserStore } from "../store";
import { useRouter } from "next/navigation";
import PageHead from '@/components/page-head';

export default function Dashboard() {
  const router = useRouter();
  useEffect(() => {
    router.push("/calendar");
  }, [router]);
  return (
    <>
      {null}
    </>
  );
}

Dashboard.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};
