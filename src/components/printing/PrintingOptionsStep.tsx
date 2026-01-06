import { useState } from 'react';
import { usePrinting } from '@/contexts/PrintingContext';
import { PrintOption, PRICE_PER_PAGE } from '@/types/printing';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft, ArrowRight, Printer, Palette, Image, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { printOrderApi, ApiError } from '@/lib/api';

const printTypeIcons = {
  blackWhite: Printer,
  color: Palette,
  images: Image,
};

export const PrintingOptionsStep = () => {
  const { 
    printOptions, 
    setPrintOptions, 
    printType,
    bookDetails,
    uploadedFile,
    orderId,
    getTotalPages,
    getTotalCost,
    getEstimatedCompletion,
    nextStep, 
    prevStep 
  } = usePrinting();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const suggestedPages = printType === 'book' 
    ? bookDetails?.totalPages || 0 
    : uploadedFile?.pageCount || 0;

  const updateOption = (index: number, field: keyof PrintOption, value: number | boolean) => {
    const newOptions = [...printOptions];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setPrintOptions(newOptions);
  };

  const handleContinue = async () => {
    const hasPages = printOptions.some(opt => opt.pages > 0);
    
    if (!hasPages) {
      toast({
        title: 'Add pages to print',
        description: 'Please enter the number of pages for at least one print type.',
        variant: 'destructive',
      });
      return;
    }

    // Update print order with print options
    setIsLoading(true);
    
    try {
      const updateData = {
        printOptions,
        totalPages: getTotalPages(),
        totalCost: getTotalCost(),
        estimatedCompletion: getEstimatedCompletion(),
      };

      console.log('Sending print options update:', updateData);
      console.log('Print options details:', printOptions);

      const response = await printOrderApi.update(orderId, updateData);
      
      if (response.success) {
        toast({
          title: 'Print options saved!',
          description: 'Your printing preferences have been updated.',
        });
        nextStep();
      }
    } catch (error) {
      console.error('Error updating print options:', error);
      
      if (error instanceof ApiError) {
        toast({
          title: 'Error saving options',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Connection Error',
          description: 'Unable to save your print options. Please check your internet connection and try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <Card className="max-w-4xl mx-auto shadow-soft">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold text-foreground">Printing Options</CardTitle>
          <CardDescription>
            Configure how you want your pages printed
            {suggestedPages > 0 && (
              <span className="block mt-1 text-primary">
                Suggested total: {suggestedPages} pages based on your selection
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Print Type</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">Pages</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">Copies</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">Double-Sided</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {printOptions.map((option, index) => {
                  const Icon = printTypeIcons[option.type];
                  const effectivePages = option.isDoubleSided 
                    ? Math.ceil(option.pages / 2) 
                    : option.pages;
                  const subtotal = effectivePages * option.quantity * PRICE_PER_PAGE;

                  return (
                    <tr key={option.type} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-primary" />
                          </div>
                          <span className="font-medium">{option.label}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Input
                          type="number"
                          min="0"
                          value={option.pages || ''}
                          onChange={(e) => updateOption(index, 'pages', parseInt(e.target.value) || 0)}
                          className="w-24 mx-auto text-center"
                          placeholder="0"
                        />
                      </td>
                      <td className="py-4 px-4">
                        <Input
                          type="number"
                          min="1"
                          value={option.quantity}
                          onChange={(e) => updateOption(index, 'quantity', Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-20 mx-auto text-center"
                        />
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex justify-center">
                          <Switch
                            checked={option.isDoubleSided}
                            onCheckedChange={(checked) => updateOption(index, 'isDoubleSided', checked)}
                          />
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right font-medium">
                        {subtotal > 0 ? `Rs. ${subtotal.toLocaleString('en-IN')}` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Summary Card */}
          <div className="flex justify-end">
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 min-w-[200px]">
              <div className="flex justify-between items-center mb-2">
                <span className="text-muted-foreground">Total Pages:</span>
                <span className="font-semibold">{getTotalPages()}</span>
              </div>
              <div className="flex justify-between items-center text-lg">
                <span className="font-medium">Total Cost:</span>
                <span className="font-bold text-primary">Rs. {getTotalCost().toLocaleString('en-IN')}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                @ Rs. {PRICE_PER_PAGE}/page
              </p>
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={prevStep} className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button 
              onClick={handleContinue} 
              size="lg" 
              className="gap-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving Options...
                </>
              ) : (
                <>
                  Continue to Invoice
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
