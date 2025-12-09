import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import { cn } from '@/lib/utils';
import { useModalStore } from '../../store';
import { createStripeCheckoutSessionCoupon, PlanTier, BillingPeriod } from '../../utils/api.service';
import CrossSvg from '@/icons/cross.svg';
import PlanCard from '../onboard-v2/components/onboarding/subscription/PlanCard';
import PlanToggle from '../onboard-v2/components/onboarding/subscription/PlanToggle';
import SocialMediaIcons from '../onboard-v2/components/onboarding/subscription/SocialMediaIcons';
import styles from './styles/subscription-modal.module.scss';

Modal.setAppElement('#__next');

interface SelectPlanModalProps {
  onPlanSelect?: (planType: string, billingPeriod: string) => void;
}

const SelectPlanModal: React.FC<SelectPlanModalProps> = ({
  onPlanSelect
}) => {
  const { showSelectPlanModal, setShowModal } = useModalStore();
  const [plan, setPlan] = useState('yearly');
  const [planType, setPlanType] = useState('business');

  // Set default to yearly when component mounts
  useEffect(() => {
    if (plan === 'monthly') {
      setPlan('yearly');
    }
  }, []);

  // Define pricing structure
  const pricingConfig = {
    creator: { monthly: 49, yearly: 490 }, // 10 months price for yearly
    business: { monthly: 99, yearly: 990 }, // 10 months price for yearly
    agency: { monthly: 199, yearly: 1990 } // 10 months price for yearly
  };

  // Generate dynamic button text - always "Select plan" except for Enterprise
  const getButtonText = (planTitle: string) => {
    if (planTitle === 'Enterprise') {
      return 'Contact us';
    }
    return 'Select plan';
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
      period: plan === 'yearly' ? 'billed yearly' : 'per month',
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
      period: plan === 'yearly' ? 'billed yearly' : 'per month',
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
      period: plan === 'yearly' ? 'billed yearly' : 'per month',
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

  const handlePlanSelect = async (selectedPlanType: string) => {
    if (selectedPlanType === 'enterprise') {
      // Handle enterprise contact us logic
      return;
    }
    
    setPlanType(selectedPlanType);
    
    // Map plan type to PlanTier
    const planTierMap: Record<string, PlanTier> = {
      creator: 'CREATOR',
      business: 'BUSINESS',
      agency: 'AGENCY'
    };
    
    const planTier = planTierMap[selectedPlanType];
    const billingPeriod: BillingPeriod = plan === 'monthly' ? 'MONTHLY' : 'ANNUAL';
    
    try {
      const response = await createStripeCheckoutSessionCoupon({
        planTier,
        billingPeriod,
        successUrl: `${window.location.origin}/settings/billing?success=true`,
        cancelUrl: `${window.location.origin}/settings/billing?canceled=true`
      });
      
      // Redirect to Stripe checkout
      if (response?.checkoutUrl) {
        window.location.href = response.checkoutUrl;
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
    }
    
    if (onPlanSelect) {
      onPlanSelect(selectedPlanType, plan);
    }
  };

  const closeModal = () => {
    setShowModal('showSelectPlanModal', false);
    document.body.style.overflow = 'initial';
    document.body.style.paddingRight = '0px';
  };


  return (
    <>
      <Modal
        isOpen={showSelectPlanModal}
        onRequestClose={closeModal}
        contentLabel="Select Plan Modal"
        className={styles.subscriptionModal}
        closeTimeoutMS={100}
        overlayClassName={styles.overlayModal}
      >
        <button className={styles.closebutton} onClick={closeModal}>
          <CrossSvg />
        </button>

        <div className={styles.headerpart}>
          <div style={{
            color: '#000',
            textAlign: 'center',
            fontFamily: 'Inter',
            fontSize: '24px',
            fontStyle: 'normal',
            fontWeight: 700,
            lineHeight: 'normal',
            padding:'30px'
          }}>Choose your plan</div> 
          {/* Social Media Icons and Plan Toggle on same line */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginBottom: '32px', flexWrap: 'nowrap' }}>
            <SocialMediaIcons />
            <PlanToggle 
              plan={plan} 
              setPlan={setPlan} 
              disabled={false}
            />
          </div>
        </div>

        <div className={styles.content} style={{ borderRadius: "0 0 8px 8px" }}>
          {/* Plan Cards Grid */}
          <div className={styles.planCardsGrid}>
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
                onClick={() => handlePlanSelect(key)}
                disabled={false}
                featureTitle={data.featureTitle}
              />
            ))}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default SelectPlanModal;
