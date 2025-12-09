import { useRouter } from "next/navigation";
import { useEffect } from "react";

const HomePage = () => {
  const router = useRouter();

  useEffect(() => {
    router.push("/calendar");
  }, [router]);

  return <>{null}</>;
};
export default HomePage;
