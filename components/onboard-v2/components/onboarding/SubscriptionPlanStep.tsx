
import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import PlanToggle from './subscription/PlanToggle';
import SocialMediaIcons from './subscription/SocialMediaIcons';
import PlanCard from './subscription/PlanCard';

interface SubscriptionPlanStepProps {
  plan: string;
  setPlan: (plan: string) => void;
  channelCount: number;
  setChannelCount: (count: number) => void;
  planType: string;
  setPlanType: (type: string) => void;
  disabled?: boolean;
}

const SubscriptionPlanStep: React.FC<SubscriptionPlanStepProps> = ({
  plan,
  setPlan,
  channelCount,
  setChannelCount,
  planType,
  setPlanType,
  disabled = false
}) => {
  // Set default to yearly when component mounts
  React.useEffect(() => {
    if (plan === 'monthly') {
      setPlan('yearly');
    }
  }, []);

  // Define pricing structure
  const pricingConfig = {
    creator: { monthly: 49, yearly: 40, yearlyTotal: 490 },
    business: { monthly: 99, yearly: 82, yearlyTotal: 990 },
    agency: { monthly: 199, yearly: 165, yearlyTotal: 1990 }
  };

  // Generate dynamic button text based on billing period
  const getButtonText = (planTitle: string) => {
    if (planTitle === 'Enterprise') {
      return 'Contact us';
    }
    const trialDays = plan === 'monthly' ? '3' : '7';
    return `Start ${trialDays} day free trial`;
  };

  const planData: Record<string, {
    title: string;
    price: string;
    period: string;
    description: string;
    featureTitle: string;
    features: string[];
    isPopular?: boolean;
  }> = {
    creator: {
      title: 'Creator',
      price: plan === 'yearly' ? `$${pricingConfig.creator.yearly}` : `$${pricingConfig.creator.monthly}`,
      period: plan === 'yearly' ? `$${pricingConfig.creator.monthly} per month\nBilled at $${pricingConfig.creator.yearlyTotal} yearly` : 'per month',
      description: 'For individuals and small teams scaling their social presence.',
      featureTitle: 'Plan features',
      features:  [
    "Publish to all social channels",
    "1 seat",
    "1,000 credits per month",
    "AI Image Styles",
    "AI video generation & templates",
    "Brand Kit"
  ]
    },
    business: {
      title: 'Business',
      price: plan === 'yearly' ? `$${pricingConfig.business.yearly}` : `$${pricingConfig.business.monthly}`,
      period: plan === 'yearly' ? `$${pricingConfig.business.monthly} per month\nBilled at $${pricingConfig.business.yearlyTotal} yearly` : 'per month',
      description: 'For brands streamlining content creation and management.',
      featureTitle: 'Everything in Creator, plus',
      features:  [
    "Publish to all social channels",
    "2 seats",
    "2,000 credits per month",
    "AI Image Styles",
    "AI video generation & templates",
    "Brand Kit",
    "Smart Inbox",
    "Analytics dashboard"
  ]
,
      isPopular: true
    },
    agency: {
      title: 'Agency',
      price: plan === 'yearly' ? `$${pricingConfig.agency.yearly}` : `$${pricingConfig.agency.monthly}`,
      period: plan === 'yearly' ? `$${pricingConfig.agency.monthly} per month\nBilled at $${pricingConfig.agency.yearlyTotal} yearly` : 'per month',
      description: 'For agencies managing multiple clients and advanced workflows.',
      featureTitle: 'Everything in Business, plus',
      features: [
    "Publish to all social channels",
    "10 seats",
    "3,000 credits per month",
    "AI Image Styles",
    "AI video generation & templates",
    "Brand Kit",
    "Smart Inbox",
    "AI comment replies",
    "Analytics dashboard",
    "Advance reporting",
    "Competitor analysis",
    "Priority feature request"
  ]
    },
    enterprise: {
      title: 'Enterprise',
      price: '',
      period: 'Custom pricing',
      description: 'For large organizations needing scalable, API-powered solutions.',
      featureTitle: 'Everything in Agency, plus',
      features: [
    "Publish to all social channels",
    "Unlimited seats",
    "Custom credits per month",
    "AI Image Styles",
    "AI video generation & templates",
    "Brand Kit",
    "Smart Inbox",
    "AI comment replies",
    "Analytics dashboard",
    "Advance reporting",
    "Competitor analysis",
    "Priority feature request",
    "Custom feature request",
    "Access to API"
  ]
    }
  };

  return (
    <div className="space-y-6 ">
        {/* Social Media Icons */}
      <div className="flex justify-center items-center relative mb-6">
        <SocialMediaIcons />
        {/* Plan Toggle */}
        <div className="absolute right-0">
          <PlanToggle 
            plan={plan} 
            setPlan={setPlan} 
            disabled={disabled}
          />
        </div>
      </div>

    

      {/* Plan Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2" style={{margin: 0}}>
        {Object.entries(planData).map(([key, data]) => (
          <PlanCard
            key={key}
            title={data.title}
            price={data.price}
            period={data.period}
            description={data.description}
            features={data.features}
            buttonText={getButtonText(data.title)}
            buttonVariant={data.title === 'Business' ? 'default' : 'outline'}
            isPopular={data.isPopular || false}
            isSelected={planType === key}
            onClick={() => setPlanType(key)}
            disabled={disabled}
            planTier={data.title === 'Creator' ? 'CREATOR' : data.title === 'Agency' ? 'AGENCY' : data.title === 'Business' ? 'BUSINESS' : 'CREATOR'}
            billingPeriod={plan === 'monthly' ? 'MONTHLY' : 'ANNUAL'}
            featureTitle={data.featureTitle}
          />
        ))}
      </div>

    </div>
  );
};

export default SubscriptionPlanStep;
