
// This file contains metadata for the onboarding steps
// like titles and descriptions

export const useOnboardingStepMetadata = () => {
  // Define step titles and descriptions
  const stepTitles = [
    "Create your Organization",
    "Let's get to know you better!",
    "Select your Kleo plan",
    ""  // Loading step has its own title
  ];
  
  const stepDescriptions = [
    "Organizations have their own socials, posts & members",
    "Enhance your experience by answering a few questions",
    "",
    ""  // Loading step has its own description
  ];

  return {
    stepTitles,
    stepDescriptions
  };
};
