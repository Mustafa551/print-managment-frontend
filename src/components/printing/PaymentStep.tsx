import { useState, useEffect } from 'react';
import { usePrinting } from '@/contexts/PrintingContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, CreditCard, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { paymentApi, ApiError } from '@/lib/api';

export const PaymentStep = () => {
  const { 
    orderId,
    paymentStatus,
    setPaymentStatus,
    getTotalCost,
    getEstimatedCompletion,
    nextStep, 
    prevStep 
  } = usePrinting();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  // Check payment status when component mounts
  useEffect(() => {
    checkPaymentStatus();
  }, []);

  const checkPaymentStatus = async () => {
    setIsCheckingStatus(true);
    
    try {
      const response = await paymentApi.getPaymentStatus(orderId);
      
      if (response.success && response.data) {
        if (response.data.paymentStatus === 'paid') {
          setPaymentStatus('paid');
          console.log('Order is already paid');
        }
      }
    } catch (error) {
      // If error checking status, assume unpaid (could be 404 if no payment record exists)
      console.log('No payment record found or error checking status:', error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handlePayment = async () => {
    // Check if already paid before processing
    if (paymentStatus === 'paid') {
      toast({
        title: 'Already Paid',
        description: 'This order has already been paid.',
      });
      return;
    }

    setIsProcessing(true);
    
    try {
      const paymentData = {
        orderId,
        paymentMethod: 'mock' as const,
        paymentAmount: getTotalCost(),
      };

      console.log('Processing payment:', paymentData);

      const response = await paymentApi.processPayment(paymentData);
      
      if (response.success) {
        setPaymentStatus('paid');
        
        toast({
          title: 'Payment Successful!',
          description: `Transaction ID: ${response.data?.transactionId}`,
        });
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 409) {
          // Order already paid - update local state
          setPaymentStatus('paid');
          toast({
            title: 'Payment Already Processed',
            description: 'This order has already been paid.',
          });
        } else {
          toast({
            title: 'Payment Failed',
            description: error.message,
            variant: 'destructive',
          });
        }
      } else {
        toast({
          title: 'Payment Error',
          description: 'Unable to process payment. Please check your connection and try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <Card className="max-w-2xl mx-auto shadow-soft">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold text-foreground">Payment</CardTitle>
          <CardDescription>Complete your payment to confirm the order</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          {isCheckingStatus ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-primary" />
                <p className="text-muted-foreground">Checking payment status...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Order Summary */}
              <div className="bg-muted/50 rounded-xl p-6 border border-border">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-mono font-semibold">{orderId}</span>
                </div>
                <div className="flex items-center justify-between text-xl">
                  <span className="font-medium">Amount to Pay</span>
                  <span className="font-bold text-primary">Rs. {getTotalCost().toLocaleString('en-IN')}</span>
                </div>
              </div>

          {/* Payment Status */}
          <div className="flex justify-center">
            <Badge 
              variant={paymentStatus === 'paid' ? 'default' : 'secondary'}
              className={cn(
                'text-base px-4 py-2 gap-2',
                paymentStatus === 'paid' && 'bg-success hover:bg-success'
              )}
            >
              {paymentStatus === 'paid' ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Payment Confirmed
                </>
              ) : (
                <>
                  <Clock className="w-5 h-5" />
                  Awaiting Payment
                </>
              )}
            </Badge>
          </div>

          {/* Pay Button or Confirmation */}
          {paymentStatus === 'unpaid' ? (
            <div className="flex flex-col items-center gap-4">
              <Button 
                onClick={handlePayment} 
                size="lg" 
                className="w-full max-w-xs gap-2 h-14 text-lg"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    Pay Now
                  </>
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={checkPaymentStatus} 
                size="sm" 
                className="gap-2"
                disabled={isProcessing || isCheckingStatus}
              >
                {isCheckingStatus ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Check Payment Status
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                This is a mock payment. No actual transaction will occur.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-success/10 border border-success/20 rounded-xl p-6 text-center">
                <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
                <h3 className="font-semibold text-lg text-foreground mb-2">Order Confirmed!</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Your print order has been received and is being processed.
                </p>
                <div className="bg-card rounded-lg p-4 text-left space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order ID:</span>
                    <span className="font-mono font-medium">{orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Estimated Ready:</span>
                    <span className="font-medium text-primary">{getEstimatedCompletion()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          </>
          )}

          <div className="flex justify-between pt-4">
            <Button 
              variant="outline" 
              onClick={prevStep} 
              className="gap-2"
              disabled={isProcessing || isCheckingStatus}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button 
              onClick={nextStep} 
              size="lg" 
              className="gap-2"
              disabled={paymentStatus === 'unpaid' || isProcessing || isCheckingStatus}
            >
              Choose Delivery
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
