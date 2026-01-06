import { useState } from 'react';
import { usePrinting } from '@/contexts/PrintingContext';
import { PICKUP_LOCATIONS, TIME_SLOTS } from '@/types/printing';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Truck, Building, CheckCircle2, MapPin, Calendar, Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { orderApi, ApiError } from '@/lib/api';

export const DeliveryStep = () => {
  const { 
    orderId,
    deliveryMethod,
    setDeliveryMethod,
    deliveryDetails,
    setDeliveryDetails,
    collectionDetails,
    setCollectionDetails,
    getEstimatedCompletion,
    getTotalCost,
    prevStep,
    resetOrder
  } = usePrinting();
  const { toast } = useToast();
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateDelivery = () => {
    const newErrors: Record<string, string> = {};
    
    if (deliveryMethod === 'delivery') {
      if (!deliveryDetails?.address?.trim()) newErrors.address = 'Address is required';
      if (!deliveryDetails?.city?.trim()) newErrors.city = 'City is required';
      if (!deliveryDetails?.pincode?.trim()) newErrors.pincode = 'Pincode is required';
      else if (!/^\d{6}$/.test(deliveryDetails.pincode)) newErrors.pincode = 'Invalid pincode';
    } else if (deliveryMethod === 'selfCollection') {
      if (!collectionDetails?.location) newErrors.location = 'Select pickup location';
      if (!collectionDetails?.date) newErrors.date = 'Select pickup date';
      if (!collectionDetails?.timeSlot) newErrors.timeSlot = 'Select time slot';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirmOrder = async () => {
    if (!deliveryMethod) {
      toast({
        title: 'Select delivery option',
        description: 'Please choose delivery or self-collection.',
        variant: 'destructive',
      });
      return;
    }

    if (!validateDelivery()) {
      toast({
        title: 'Please fill all required fields',
        variant: 'destructive',
      });
      return;
    }

    setIsProcessing(true);

    try {
      const orderData = {
        orderId,
        deliveryMethod,
        deliveryDetails: deliveryMethod === 'delivery' ? deliveryDetails : undefined,
        collectionDetails: deliveryMethod === 'selfCollection' ? collectionDetails : undefined,
      };

      console.log('Completing order:', orderData);

      const response = await orderApi.completeOrder(orderData);
      
      if (response.success) {
        setIsConfirmed(true);
        
        toast({
          title: 'Order Completed Successfully!',
          description: 'You will receive a confirmation email shortly.',
        });
      }
    } catch (error) {
      console.error('Error completing order:', error);
      
      if (error instanceof ApiError) {
        toast({
          title: 'Error completing order',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Connection Error',
          description: 'Unable to complete your order. Please check your connection and try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleNewOrder = () => {
    resetOrder();
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  if (isConfirmed) {
    return (
      <div className="animate-fade-in">
        <Card className="max-w-2xl mx-auto shadow-soft">
          <CardContent className="p-8">
            <div className="text-center space-y-6">
              <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-12 h-12 text-success" />
              </div>
              
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Order Confirmed!</h2>
                <p className="text-muted-foreground">
                  Thank you for your order. Here are your order details:
                </p>
              </div>

              <div className="bg-muted/50 rounded-xl p-6 text-left space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-border">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-mono font-bold text-primary">{orderId}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Total Amount</span>
                  <span className="font-semibold">Rs. {getTotalCost().toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Status</span>
                  <span className="text-success font-medium">Paid & Processing</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Ready By</span>
                  <span className="font-medium">{getEstimatedCompletion()}</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-border">
                  <span className="text-muted-foreground">
                    {deliveryMethod === 'delivery' ? 'Delivery Address' : 'Pickup Location'}
                  </span>
                  <span className="font-medium text-right max-w-[200px]">
                    {deliveryMethod === 'delivery' 
                      ? `${deliveryDetails?.address}, ${deliveryDetails?.city}`
                      : collectionDetails?.location
                    }
                  </span>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                A confirmation email has been sent to your registered email address.
              </p>

              <Button onClick={handleNewOrder} size="lg" className="mt-4">
                Place New Order
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <Card className="max-w-3xl mx-auto shadow-soft">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold text-foreground">Delivery Options</CardTitle>
          <CardDescription>Choose how you want to receive your printed documents</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          {/* Delivery Method Selection */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Delivery Option */}
            <div
              onClick={() => {
                setDeliveryMethod('delivery');
                setCollectionDetails(null);
              }}
              className={cn(
                'cursor-pointer rounded-xl border-2 p-6 transition-all duration-200 hover:shadow-md',
                deliveryMethod === 'delivery' 
                  ? 'border-primary bg-primary/5 shadow-md' 
                  : 'border-border hover:border-primary/50'
              )}
            >
              <div className="flex flex-col items-center text-center gap-3">
                <div className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center transition-colors',
                  deliveryMethod === 'delivery' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}>
                  <Truck className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Delivery</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Get it delivered to your address
                  </p>
                </div>
              </div>
            </div>

            {/* Self Collection Option */}
            <div
              onClick={() => {
                setDeliveryMethod('selfCollection');
                setDeliveryDetails(null);
              }}
              className={cn(
                'cursor-pointer rounded-xl border-2 p-6 transition-all duration-200 hover:shadow-md',
                deliveryMethod === 'selfCollection' 
                  ? 'border-primary bg-primary/5 shadow-md' 
                  : 'border-border hover:border-primary/50'
              )}
            >
              <div className="flex flex-col items-center text-center gap-3">
                <div className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center transition-colors',
                  deliveryMethod === 'selfCollection' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}>
                  <Building className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Self-Collection</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Pick up from campus location
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Address Form */}
          {deliveryMethod === 'delivery' && (
            <div className="animate-fade-in space-y-4 p-6 rounded-xl bg-muted/50 border border-border">
              <h4 className="font-medium text-foreground flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Delivery Address
              </h4>
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="address">Street Address *</Label>
                  <Input
                    id="address"
                    placeholder="Enter your complete address"
                    value={deliveryDetails?.address || ''}
                    onChange={(e) => setDeliveryDetails({
                      ...deliveryDetails,
                      address: e.target.value,
                      landmark: deliveryDetails?.landmark || '',
                      city: deliveryDetails?.city || '',
                      pincode: deliveryDetails?.pincode || '',
                    })}
                    className={errors.address ? 'border-destructive' : ''}
                  />
                  {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="landmark">Landmark (Optional)</Label>
                  <Input
                    id="landmark"
                    placeholder="Near..."
                    value={deliveryDetails?.landmark || ''}
                    onChange={(e) => setDeliveryDetails({
                      ...deliveryDetails,
                      address: deliveryDetails?.address || '',
                      landmark: e.target.value,
                      city: deliveryDetails?.city || '',
                      pincode: deliveryDetails?.pincode || '',
                    })}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      placeholder="City name"
                      value={deliveryDetails?.city || ''}
                      onChange={(e) => setDeliveryDetails({
                        ...deliveryDetails,
                        address: deliveryDetails?.address || '',
                        landmark: deliveryDetails?.landmark || '',
                        city: e.target.value,
                        pincode: deliveryDetails?.pincode || '',
                      })}
                      className={errors.city ? 'border-destructive' : ''}
                    />
                    {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pincode">Pincode *</Label>
                    <Input
                      id="pincode"
                      placeholder="6-digit pincode"
                      value={deliveryDetails?.pincode || ''}
                      onChange={(e) => setDeliveryDetails({
                        ...deliveryDetails,
                        address: deliveryDetails?.address || '',
                        landmark: deliveryDetails?.landmark || '',
                        city: deliveryDetails?.city || '',
                        pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                      })}
                      className={errors.pincode ? 'border-destructive' : ''}
                    />
                    {errors.pincode && <p className="text-xs text-destructive">{errors.pincode}</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Self Collection Form */}
          {deliveryMethod === 'selfCollection' && (
            <div className="animate-fade-in space-y-4 p-6 rounded-xl bg-muted/50 border border-border">
              <h4 className="font-medium text-foreground flex items-center gap-2">
                <Building className="w-5 h-5 text-primary" />
                Pickup Details
              </h4>
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    Pickup Location *
                  </Label>
                  <Select
                    value={collectionDetails?.location || ''}
                    onValueChange={(value) => setCollectionDetails({
                      location: value,
                      date: collectionDetails?.date || '',
                      timeSlot: collectionDetails?.timeSlot || '',
                    })}
                  >
                    <SelectTrigger className={errors.location ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select pickup location" />
                    </SelectTrigger>
                    <SelectContent>
                      {PICKUP_LOCATIONS.map((loc) => (
                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.location && <p className="text-xs text-destructive">{errors.location}</p>}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="pickupDate" className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary" />
                      Pickup Date *
                    </Label>
                    <Input
                      id="pickupDate"
                      type="date"
                      min={today}
                      value={collectionDetails?.date || ''}
                      onChange={(e) => setCollectionDetails({
                        location: collectionDetails?.location || '',
                        date: e.target.value,
                        timeSlot: collectionDetails?.timeSlot || '',
                      })}
                      className={errors.date ? 'border-destructive' : ''}
                    />
                    {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      Time Slot *
                    </Label>
                    <Select
                      value={collectionDetails?.timeSlot || ''}
                      onValueChange={(value) => setCollectionDetails({
                        location: collectionDetails?.location || '',
                        date: collectionDetails?.date || '',
                        timeSlot: value,
                      })}
                    >
                      <SelectTrigger className={errors.timeSlot ? 'border-destructive' : ''}>
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_SLOTS.map((slot) => (
                          <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.timeSlot && <p className="text-xs text-destructive">{errors.timeSlot}</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={prevStep} className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button 
              onClick={handleConfirmOrder} 
              size="lg" 
              className="gap-2"
              disabled={!deliveryMethod || isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Completing Order...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Confirm Order
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
