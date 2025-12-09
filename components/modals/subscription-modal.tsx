import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import { cn } from '@/lib/utils';
import { useModalStore, useUserStore } from '../../store';
import CrossSvg from '@/icons/cross.svg';
import PlanCard from '../onboard-v2/components/onboarding/subscription/PlanCard';
import PlanToggle from '../onboard-v2/components/onboarding/subscription/PlanToggle';
import SocialMediaIcons from '../onboard-v2/components/onboarding/subscription/SocialMediaIcons';
import PaymentModal from './payment-modal';
import styles from './styles/subscription-modal.module.scss';

Modal.setAppElement('#__next');

interface SubscriptionModalProps {
  onPlanSelect?: (planType: string, billingPeriod: string) => void;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  onPlanSelect
}) => {
  const { showSubscriptionModal, setShowModal } = useModalStore();
  const [plan, setPlan] = useState('yearly');
  const [planType, setPlanType] = useState('business');
   const { globalUser } = useUserStore();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
 
  const [selectedPlanForPayment, setSelectedPlanForPayment] = useState<{
    title: string;
    price: number;
    seats: number;
  } | null>(null);

  // Set default to yearly when component mounts
  useEffect(() => {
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

  // Generate dynamic button text based on billing period and current plan
  const getButtonText = (planTitle: string, planKey: string) => {
    const currentPlan = globalUser?.subscription?.planTier?.toLowerCase() || '';
    
    if (planTitle === 'Enterprise') {
      return currentPlan === 'enterprise' ? 'Current' : 'Contact us';
    }
    
    if (currentPlan === planKey) {
      return 'Current';
    }
    
    return 'Switch to this plan';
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

  const handlePlanSelect = (selectedPlanType: string) => {
    const currentPlan = globalUser?.subscription?.planTier?.toLowerCase() || '';
    
    // Prevent selection of current plan
    if (currentPlan === selectedPlanType) {
      return;
    }
    
    if (selectedPlanType === 'enterprise') {
      // Handle enterprise contact us logic
      return;
    }
    
    setPlanType(selectedPlanType);
    
    // Get plan details for payment modal
    const planDetails = planData[selectedPlanType];
    const basePrice = plan === 'yearly' ? pricingConfig[selectedPlanType as keyof typeof pricingConfig].yearly : pricingConfig[selectedPlanType as keyof typeof pricingConfig].monthly;
    // For yearly plans, use the yearlyTotal
    const price = plan === 'yearly' ? pricingConfig[selectedPlanType as keyof typeof pricingConfig].yearlyTotal : basePrice;
    const seats = selectedPlanType === 'creator' ? 1 : selectedPlanType === 'business' ? 2 : 10;
    
    setSelectedPlanForPayment({
      title: planDetails.title,
      price,
      seats
    });
    
    // Close the subscription modal
    setShowModal('showSubscriptionModal', false);
    
    // Open the payment modal
    setShowPaymentModal(true);
    
    if (onPlanSelect) {
      onPlanSelect(selectedPlanType, plan);
    }
  };

  const closeModal = () => {
    setShowModal('showSubscriptionModal', false);
    document.body.style.overflow = 'initial';
    document.body.style.paddingRight = '0px';
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedPlanForPayment(null);
    // Reopen the subscription modal when payment modal is closed
    setShowModal('showSubscriptionModal', true);
  };

  return (
    <>
      <Modal
        isOpen={showSubscriptionModal}
        onRequestClose={closeModal}
        contentLabel="Subscription Plans Modal"
        className={styles.subscriptionModal}
        closeTimeoutMS={100}
        overlayClassName={styles.overlayModal}
        style={{
          content: {
            width: '1252px !important',
            height: '850px'
          }
        }}
      >
        <button className={styles.closebutton} onClick={closeModal}>
          <CrossSvg />
        </button>

        <div className={styles.headerpart}>
          <div className={styles.title}>Manage your plan</div> 
          {/* Social Media Icons and Plan Toggle */}
          <div className={styles.socialIcons} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
            <SocialMediaIcons />
            <div style={{ position: 'absolute', right: 0 }}>
              <PlanToggle 
                plan={plan} 
                setPlan={setPlan} 
                disabled={false}
              />
            </div>
          </div>
        </div>

        <div className={styles.content} style={{ borderRadius: "0 0 8px 8px" }}>
          {/* Plan Cards Grid */}
          <div className={styles.planCardsGrid}>
            {Object.entries(planData).map(([key, data]) => {
              const currentPlan = globalUser?.subscription?.planTier?.toLowerCase() || '';
              const isCurrentPlan = currentPlan === key;
              
              return (
                <PlanCard
                  key={key}
                  title={data.title}
                  price={data.price}
                  period={data.period}
                  description={data.description}
                  features={data.features}
                  buttonText={getButtonText(data.title, key)}
                  buttonVariant={data.title === 'Business' ? 'default' : 'outline'}
                  isPopular={data.isPopular || false}
                  isSelected={planType === key}
                  onClick={() => handlePlanSelect(key)}
                  disabled={isCurrentPlan}
                  featureTitle={data.featureTitle}
                />
              );
            })}
          </div>
        </div>
      </Modal>

      {/* Payment Modal - Rendered outside subscription modal */}
      {selectedPlanForPayment && (
        <PaymentModal
          open={showPaymentModal}
          onOpenChange={closePaymentModal}
          planTitle={selectedPlanForPayment.title}
          billingPeriod={plan}
          price={selectedPlanForPayment.price}
          seats={selectedPlanForPayment.seats}
        />
      )}
    </>
  );
};

export default SubscriptionModal;
