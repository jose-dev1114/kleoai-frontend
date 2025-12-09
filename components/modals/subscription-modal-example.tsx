import React from 'react';
import { Button } from '@/components/ui/button';
import { useModalStore } from '../../store';
import SubscriptionModal from './subscription-modal';

/**
 * Example component demonstrating how to use the SubscriptionModal
 * This can be used as a reference or integrated into existing components
 */
const SubscriptionModalExample: React.FC = () => {
  const { setShowModal } = useModalStore();

  const handleOpenModal = () => {
    setShowModal('showSubscriptionModal', true);
  };

  const handlePlanSelect = (planType: string, billingPeriod: string) => {
    console.log('Selected plan:', planType, 'Billing period:', billingPeriod);
    // Handle plan selection logic here
    // For example: redirect to checkout, update user preferences, etc.
  };

  return (
    <div className="p-8">
      <div className="max-w-md mx-auto text-center">
        <h1 className="text-2xl font-bold mb-4">Subscription Modal Demo</h1>
        <p className="text-gray-600 mb-6">
          Click the button below to open the subscription modal with the same design 
          and functionality as the onboarding subscription flow.
        </p>
        
        <Button 
          onClick={handleOpenModal}
          className="bg-[#F723F7] hover:bg-[#E619E6] text-white"
        >
          Open Subscription Modal
        </Button>
      </div>

      <SubscriptionModal
        onPlanSelect={handlePlanSelect}
      />
    </div>
  );
};

export default SubscriptionModalExample;
