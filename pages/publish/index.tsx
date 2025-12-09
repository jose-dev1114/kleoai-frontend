import Layout from "@/components/layout/layout";
import PageHead from "@/components/page-head";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";

export default function PublishPage() {
  const router = useRouter();

  useEffect(() => {
    router.push("/calendar");
  }, [router]);

  return <>{null}</>;
}
