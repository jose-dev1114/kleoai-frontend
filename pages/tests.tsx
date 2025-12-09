import { useRouter } from "next/navigation";
import { useEffect } from "react";

const TestsPage = () => {
  const router = useRouter();

  // TODO: DO NOT REMOVE THIS UNTIL /TESTS REDIRECT ISSUE IS FIXED
  // I DID THIS TO REDIRECT USER TO CALENDAR WHEN HE GETS REDIRECTED TO THIS PAGE
  // TEMP ONLY

  useEffect(() => {
    router.push("/calendar");
  }, []);

  return null;
};

export default TestsPage;
