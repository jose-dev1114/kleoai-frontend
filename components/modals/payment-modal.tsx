import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { changeSubscription, PlanTier, BillingPeriod } from '@/utils/api.service';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planTitle: string;
  billingPeriod: string;
  price: number;
  seats: number;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  open,
  onOpenChange,
  planTitle,
  billingPeriod,
  price,
  seats
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const today = new Date();
  const billingEndDate = billingPeriod === 'yearly' 
    ? new Date(today.getFullYear() + 1, today.getMonth(), today.getDate())
    : new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
  
  const billingStart = formatDate(today);
  const billingEnd = formatDate(billingEndDate);

  const handlePayNow = async () => {
    if (isLoading) return;
    
    try {
      setIsLoading(true);
      
      // Map plan title to PlanTier
      const planTierMap: Record<string, PlanTier> = {
        'Creator': 'CREATOR',
        'Business': 'BUSINESS',
        'Agency': 'AGENCY'
      };
      
      // Map billing period to BillingPeriod
      const billingPeriodMap: Record<string, BillingPeriod> = {
        'monthly': 'MONTHLY',
        'yearly': 'ANNUAL'
      };
      
      const planTier = planTierMap[planTitle];
      const billingPeriodEnum = billingPeriodMap[billingPeriod];
      
      if (!planTier || !billingPeriodEnum) {
        throw new Error('Invalid plan or billing period');
      }
      
      const response = await changeSubscription({
        planTier,
        billingPeriod: billingPeriodEnum
      });
      
      console.log('Subscription changed successfully:', response);
      
      // Close modal and reload page on success
      onOpenChange(false);
      window.location.reload();
      
    } catch (error) {
      console.error('Error changing subscription:', error);
      // You might want to show an error toast here
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex w-[462px] h-[277px] max-w-[90vw] max-h-[90vh] p-4 flex-col justify-between overflow-hidden">
        <div className="flex flex-col gap-2 flex-shrink-0">
          <DialogHeader className="w-full">
            <DialogTitle className="text-lg font-semibold text-gray-900 text-left">
              Update plan
            </DialogTitle>
          </DialogHeader>

          <div className="w-full">
            <h3 className="text-base font-semibold text-gray-900">{planTitle}</h3>
          </div>
        </div>

        <div className="flex flex-col gap-2 flex-1 min-h-0 w-full">
          <div className="flex flex-col gap-1 py-2 border-t border-b border-gray-200 w-full">
            <div className="flex justify-between items-center w-full">
              <span 
                className="font-normal"
                style={{ 
                  color: '#6B7280', 
                  textAlign: 'right', 
                  fontFamily: 'Inter', 
                  fontSize: '14px', 
                  fontWeight: 400, 
                  lineHeight: '20px' 
                }}
              >
                Billing period
              </span>
              <span className="text-xs text-gray-900 font-medium"  style={{ 
                  color: '#6B7280', 
                  textAlign: 'right', 
                  fontFamily: 'Inter', 
                  fontSize: '14px', 
                  fontWeight: 400, 
                  lineHeight: '20px' 
                }}>{billingStart} - {billingEnd}</span>
            </div>
            
            <div className="flex justify-between items-center w-full">
              <span 
                className="font-normal"
                style={{ 
                  color: '#6B7280', 
                  textAlign: 'right', 
                  fontFamily: 'Inter', 
                  fontSize: '14px', 
                  fontWeight: 400, 
                  lineHeight: '20px' 
                }}
              >
                Seats
              </span>
              <span className="text-xs text-gray-900 font-medium"  style={{ 
                  color: '#6B7280', 
                  textAlign: 'right', 
                  fontFamily: 'Inter', 
                  fontSize: '14px', 
                  fontWeight: 400, 
                  lineHeight: '20px' 
                }}>{seats}</span>
            </div>
            
            <div className="flex justify-between items-center w-full">
              <span 
                className="font-normal"
                style={{ 
                  color: '#6B7280', 
                  textAlign: 'right', 
                  fontFamily: 'Inter', 
                  fontSize: '14px', 
                  fontWeight: 400, 
                  lineHeight: '20px' 
                }}
              >
                Total
              </span>
              <span className="text-xs text-gray-900 font-medium"  style={{ 
                  color: '#6B7280', 
                  textAlign: 'right', 
                  fontFamily: 'Inter', 
                  fontSize: '14px', 
                  fontWeight: 400, 
                  lineHeight: '20px' 
                }}>${price} / {billingPeriod === 'yearly' ? 'year' : 'month'}</span>
            </div>
          </div>

          <div className="flex justify-between items-center w-full">
            <span className="text-sm font-semibold text-gray-900">Due now</span>
            <span className="text-base   text-gray-900"  style={{ 
                  color: '#6B7280', 
                  textAlign: 'right', 
                  fontFamily: 'Inter', 
                  fontSize: '14px', 
                  fontWeight: 400, 
                  lineHeight: '20px' 
                }}>${price.toFixed(2)}</span>
          </div>
        </div>

        <DialogFooter className="w-full flex-shrink-0 mt-2 justify-end">
          <button 
            className={cn(
              "flex py-1.5 px-3 justify-center items-center gap-1 rounded-md text-white border-none text-sm font-semibold cursor-pointer transition-colors",
              "hover:bg-gray-700 active:bg-gray-900",
              "disabled:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-60"
            )}
            style={{ backgroundColor: '#111827' }}
            onClick={handlePayNow}
            disabled={isLoading}
          >
            {isLoading ? 'Processing...' : 'Pay now'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal;
