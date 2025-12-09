import { SignIn, useSignIn } from "@clerk/nextjs";
import WhiteRoundCheckmark from "../public/icons/white-round-check.svg";
import styles from "../components/routes/sign-in/sign-in.module.sass";
import ContainerPage from "@/components/routes/container-onboard/container";
import PageHead from "@/components/page-head";

const details = [
  {
    title: "Sign in to your account",
    description:
      "Lorem ipsum dolor sit amet consectetur. Ultricies consequat urna tellus pharetra vel. Eget maecenas vel aliquet consectetur neque quis. ",
  },
  {
    title: "Don't have an account?",
    description:
      "Lorem ipsum dolor sit amet consectetur. Ultricies consequat urna tellus pharetra vel. Eget maecenas vel aliquet consectetur neque quis. ",
  },
  {
    title: "Forgot your password?",
    description:
      "Lorem ipsum dolor sit amet consectetur. Ultricies consequat urna tellus pharetra vel. Eget maecenas vel aliquet consectetur neque quis. ",
  },
  {
    title: "Need help?",
    description:
      "Lorem ipsum dolor sit amet consectetur. Ultricies consequat urna tellus pharetra vel. Eget maecenas vel aliquet consectetur neque quis. ",
  },
];
export default function SignInPage() {
  const { isLoaded, signIn } = useSignIn();
  if (!isLoaded) return <div>Loading</div>;
  return (
    <>
      <div className="flex justify-center items-center h-screen w-full bg-[#f9f9f9] relative">
        <div
          style={{
            borderRadius: "10px",
            border: "1px solid #DFDFDF",
            background: "#FEFEFE",
            boxShadow:
              "0px 5px 15px 0px rgba(0, 0, 0, 0.08), 0px 15px 35px -5px rgba(25, 28, 33, 0.20), 0px 0px 0px 1px rgba(0, 0, 0, 0.07)",
          }}
        >
          <SignIn
            appearance={{
              layout: {
                logoImageUrl: "",
                logoLinkUrl: "",
                logoPlacement: "none",
                unsafe_disableDevelopmentModeWarnings: false,
              },
              elements: {
                card: {
                  backgroundColor: "none",
                  borderRadius: "none",
                  border: "none",
                  boxShadow: "none",
                  padding: "2rem 2.5rem 0 2.5rem", // Removed padding bottom
                },
                buttonArrowIcon: {
                  display: "none",
                },
                formButtonPrimary: {
                  background: "#F723F7 !important",
                  color: "#FAFAFA",
                  fontSize: "12px",
                  fontStyle: "normal",
                  fontWeight: 600,
                  lineHeight: "normal",
                },
                rootBox: {
                  width: "351px !important",
                },
                headerTitle: {
                  "&:first-child": {
                    "&::target-text": "Sign in to your account",
                  },
                },
                footer: {
                  background: "white",
                },
              },
            }}
            routing="hash"
          />
        </div>
      </div>
    </>
  );
}
