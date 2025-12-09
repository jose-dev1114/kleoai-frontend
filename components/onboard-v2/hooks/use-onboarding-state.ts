
import { useState } from 'react';

// Business types for the dropdown
export const businessTypes = [
  { label: "🛍️ Retail & eCommerce", value: "retail_ecommerce" },
  { label: "💻 Software", value: "software" },
  { label: "📈 Agency", value: "agency" },
  { label: "🎓 Education & Nonprofit", value: "education_nonprofit" },
  { label: "🏬 Local Small Business", value: "local_small_business" },
  { label: "🌀 Other", value: "other" },
];
// Updated company size options with new values
export const companySizes = [
  { value: "", label: "Select your company size" },
  { value: "solo", label: "👤 Solo Entrepreneur" },
  { value: "small", label: "👥 2–10 employees" },
  { value: "medium", label: "🏢 11–50 employees" },
  { value: "medium-large", label: "🏙️ 51–100 employees" },
  { value: "large", label: "🌆 101–500 employees" },
  { value: "very-large", label: "🌇 501–1000 employees" },
  { value: "enterprise", label: "🌃 1000+ employees" }
];

// Updated user role options with new values
export const userRoles = [
  { value: "", label: "Select your role" },
  { value: "ceo", label: "👑 CEO or Leadership" },
  { value: "marketing-director", label: "📊 Marketing Director or Manager" },
  { value: "founder", label: "🚀 Founder or Owner" },
  { value: "social-media", label: "📱 Social Media Manager" },
  { value: "freelancer", label: "🔄 Freelancer" },
  { value: "content", label: "✍️ Content Marketer or Copywriter" },
  { value: "creator", label: "🎬 Creator" },
  { value: "other", label: "🔍 Other" }
];

// Referral source options
export const referralSources = [
  { value: "", label: "How did you find us?" },
  { value: "search", label: "🔎 Google/Search" },
  { value: "social", label: "📱 Social Media" },
  { value: "friend", label: "👋 Friend/Colleague" },
  { value: "ad", label: "📣 Advertisement" },
  { value: "blog", label: "📝 Blog/Article" },
  { value: "podcast", label: "🎧 Podcast" },
  { value: "event", label: "🎪 Event/Conference" },
  { value: "other", label: "✨ Other" }
];

export const useOnboardingState = () => {
  // Organization details
  const [orgName, setOrgName] = useState('');
  const [orgUrl, setOrgUrl] = useState('');
  const [orgLogo, setOrgLogo] = useState<null | File>(null);
  const [businessType, setBusinessType] = useState('');
  
  // Personal details
  const [companySize, setCompanySize] = useState('');
  const [userRole, setUserRole] = useState('');
  const [referralSource, setReferralSource] = useState('');
  
  // Subscription details
  const [subscriptionPlan, setSubscriptionPlan] = useState('monthly');
  const [channelCount, setChannelCount] = useState(2); // Changed from 3 to 1
  const [planType, setPlanType] = useState('paid');
  
  // Loading state
  const [isLoading, setIsLoading] = useState(false);
  
  // Business details
  const [businessWebsite, setBusinessWebsite] = useState('');
  
  // Error states
  const [nameError, setNameError] = useState('');
  const [urlError, setUrlError] = useState('');
  const [businessTypeError, setBusinessTypeError] = useState('');
  const [companySizeError, setCompanySizeError] = useState('');
  const [userRoleError, setUserRoleError] = useState('');
  const [referralSourceError, setReferralSourceError] = useState('');
  
  return {
    orgName, setOrgName,
    orgUrl, setOrgUrl,
    orgLogo, setOrgLogo,
    businessType, setBusinessType,
    companySize, setCompanySize,
    userRole, setUserRole,
    referralSource, setReferralSource,
    subscriptionPlan, setSubscriptionPlan,
    channelCount, setChannelCount,
    planType, setPlanType,
    isLoading, setIsLoading,
    businessWebsite, setBusinessWebsite,
    nameError, setNameError,
    urlError, setUrlError,
    businessTypeError, setBusinessTypeError,
    companySizeError, setCompanySizeError,
    userRoleError, setUserRoleError,
    referralSourceError, setReferralSourceError
  };
};
