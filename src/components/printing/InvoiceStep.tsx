import { useState, useEffect } from 'react';
import { usePrinting } from '@/contexts/PrintingContext';
import { PRICE_PER_PAGE } from '@/types/printing';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, ArrowRight, FileText, User, Printer, Receipt, Download, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { invoiceApi, ApiError, InvoiceApiResponse } from '@/lib/api';

export const InvoiceStep = () => {
  const { 
    studentDetails,
    printType,
    bookDetails,
    uploadedFile,
    printOptions,
    orderId,
    getTotalPages,
    getTotalCost,
    nextStep, 
    prevStep 
  } = usePrinting();
  const { toast } = useToast();
  const [invoice, setInvoice] = useState<InvoiceApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Generate invoice when component mounts
  useEffect(() => {
    // Add a small delay to ensure print options are saved
    const timer = setTimeout(() => {
      generateInvoice();
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);

  const generateInvoice = async () => {
    setIsGenerating(true);
    
    try {
      console.log('Generating invoice for order:', orderId);
      
      const response = await invoiceApi.generate(orderId);
      
      if (response.success && response.data) {
        console.log('Invoice generated successfully:', response.data);
        setInvoice(response.data);
        toast({
          title: 'Invoice generated!',
          description: `Invoice ${response.data.invoiceNumber} has been created.`,
        });
      }
    } catch (error) {
      console.error('Error generating invoice:', error);
      
      if (error instanceof ApiError) {
        toast({
          title: 'Error generating invoice',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Connection Error',
          description: 'Unable to generate invoice. Please check your internet connection and try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadInvoice = () => {
    if (!invoice) return;
    
    // Create a simple text-based invoice for download
    const invoiceText = `
STUDENT PRINT CENTER - INVOICE
==============================

Invoice Number: ${invoice.invoiceNumber}
Order ID: ${invoice.invoiceData.orderId}
Date: ${new Date(invoice.invoiceData.invoiceDate).toLocaleDateString('en-IN')}

STUDENT DETAILS:
Name: ${invoice.invoiceData.studentDetails.name}
Student ID: ${invoice.invoiceData.studentDetails.studentId}
Department: ${invoice.invoiceData.studentDetails.department}
Email: ${invoice.invoiceData.studentDetails.email}
Phone: ${invoice.invoiceData.studentDetails.phone}

PRINT DETAILS:
Type: ${invoice.invoiceData.printDetails.printType} Printing
${invoice.invoiceData.printDetails.bookDetails ? `Book: ${invoice.invoiceData.printDetails.bookDetails.title}` : ''}
${invoice.invoiceData.printDetails.uploadedFile ? `File: ${invoice.invoiceData.printDetails.uploadedFile.name}` : ''}

ORDER BREAKDOWN:
${invoice.invoiceData.printOptions.map(opt => 
  `${opt.label}: ${opt.pages} pages × ${opt.quantity} copies (${opt.isDoubleSided ? 'Double' : 'Single'}-sided) = Rs. ${opt.subtotal}`
).join('\n')}

SUMMARY:
Total Pages: ${invoice.invoiceData.summary.totalPages}
Total Sheets: ${invoice.invoiceData.summary.totalSheets}
Rate: Rs. ${invoice.invoiceData.summary.pricePerPage}/page
Subtotal: Rs. ${invoice.invoiceData.summary.subtotal}
Tax: Rs. ${invoice.invoiceData.summary.tax}
TOTAL AMOUNT: Rs. ${invoice.invoiceData.summary.totalAmount}

Estimated Completion: ${new Date(invoice.invoiceData.estimatedCompletion).toLocaleString('en-IN')}

Thank you for using Student Print Center!
    `.trim();

    const blob = new Blob([invoiceText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${invoice.invoiceNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Invoice Downloaded',
      description: 'Your invoice has been saved as a text file.',
    });
  };

  const handleContinue = async () => {
    if (!invoice) {
      toast({
        title: 'Invoice not ready',
        description: 'Please wait for the invoice to be generated.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // Here you could add any additional processing before proceeding to payment
      nextStep();
    } catch (error) {
      console.error('Error proceeding to payment:', error);
      toast({
        title: 'Error',
        description: 'Unable to proceed to payment. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="animate-fade-in flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md mx-auto shadow-soft">
          <CardContent className="p-8 text-center">
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
            <h3 className="text-lg font-semibold mb-2">Generating Invoice</h3>
            <p className="text-muted-foreground">Please wait while we prepare your invoice...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="animate-fade-in flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md mx-auto shadow-soft">
          <CardContent className="p-8 text-center">
            <Receipt className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Invoice Not Available</h3>
            <p className="text-muted-foreground mb-4">Unable to generate invoice. Please try again.</p>
            <Button onClick={generateInvoice} className="gap-2">
              <Receipt className="w-4 h-4" />
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeOptions = invoice.invoiceData.printOptions;
  
  // Debug log to see the structure
  console.log('Invoice data:', invoice);
  console.log('Active options:', activeOptions);
  console.log('Active options length:', activeOptions?.length);
  console.log('Active options type:', typeof activeOptions);
  console.log('Is array?', Array.isArray(activeOptions));
  
  // Log each option individually
  if (activeOptions && Array.isArray(activeOptions)) {
    activeOptions.forEach((option, index) => {
      console.log(`Option ${index}:`, option);
    });
  }

  return (
    <div className="animate-fade-in">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Invoice Header */}
        <Card className="shadow-soft overflow-hidden">
          <div className="bg-primary text-primary-foreground p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Receipt className="w-8 h-8" />
                <div>
                  <h2 className="text-xl font-bold">Print Order Invoice</h2>
                  <p className="text-primary-foreground/80 text-sm">Order ID: {invoice.invoiceData.orderId}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-primary-foreground/80">Invoice #</p>
                <p className="font-medium">{invoice.invoiceNumber}</p>
                <p className="text-xs text-primary-foreground/60 mt-1">
                  {new Date(invoice.invoiceData.invoiceDate).toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>
          </div>

          <CardContent className="p-6 space-y-6">
            {/* Student Details Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <User className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-foreground">Student Information</h3>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 text-sm bg-muted/50 rounded-lg p-4">
                <div>
                  <span className="text-muted-foreground">Name:</span>
                  <span className="ml-2 font-medium">{invoice.invoiceData.studentDetails.name}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Student ID:</span>
                  <span className="ml-2 font-medium">{invoice.invoiceData.studentDetails.studentId}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Department:</span>
                  <span className="ml-2 font-medium">{invoice.invoiceData.studentDetails.department}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Email:</span>
                  <span className="ml-2 font-medium">{invoice.invoiceData.studentDetails.email}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-muted-foreground">Phone:</span>
                  <span className="ml-2 font-medium">{invoice.invoiceData.studentDetails.phone}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Print Details Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-foreground">Print Details</h3>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 text-sm">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="font-medium capitalize">{invoice.invoiceData.printDetails.printType} Printing</span>
                </div>
                {invoice.invoiceData.printDetails.bookDetails && (
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Book:</span>
                    <span className="font-medium">{invoice.invoiceData.printDetails.bookDetails.title}</span>
                  </div>
                )}
                {invoice.invoiceData.printDetails.uploadedFile && (
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">File:</span>
                    <span className="font-medium">{invoice.invoiceData.printDetails.uploadedFile.name}</span>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Print Configuration Table */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Printer className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-foreground">Order Breakdown</h3>
              </div>
             
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left py-2 px-3 font-medium">Item</th>
                      <th className="text-center py-2 px-3 font-medium">Pages</th>
                      <th className="text-center py-2 px-3 font-medium">Copies</th>
                      <th className="text-center py-2 px-3 font-medium">Sided</th>
                      <th className="text-center py-2 px-3 font-medium">Sheets</th>
                      <th className="text-right py-2 px-3 font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      console.log('Rendering table body, activeOptions:', activeOptions);
                      
                      if (!activeOptions) {
                        console.log('No activeOptions');
                        return (
                          <tr>
                            <td colSpan={6} className="py-4 px-3 text-center text-muted-foreground">
                              No print options data available.
                            </td>
                          </tr>
                        );
                      }
                      
                      if (!Array.isArray(activeOptions)) {
                        console.log('activeOptions is not an array:', typeof activeOptions);
                        return (
                          <tr>
                            <td colSpan={6} className="py-4 px-3 text-center text-muted-foreground">
                              Print options data format error.
                            </td>
                          </tr>
                        );
                      }
                      
                      if (activeOptions.length === 0) {
                        console.log('activeOptions array is empty');
                        return (
                          <tr>
                            <td colSpan={6} className="py-4 px-3 text-center text-muted-foreground">
                              No print options configured.
                            </td>
                          </tr>
                        );
                      }
                      
                      console.log('Rendering', activeOptions.length, 'options');
                      
                      return activeOptions.map((option, index) => {
                        console.log(`Rendering option ${index}:`, option);
                        
                        try {
                          return (
                            <tr key={option.type || index} className="border-b border-border/50">
                              <td className="py-2 px-3">{option.label || 'Unknown'}</td>
                              <td className="py-2 px-3 text-center">{option.pages || 0}</td>
                              <td className="py-2 px-3 text-center">{option.quantity || 1}</td>
                              <td className="py-2 px-3 text-center">
                                {option.isDoubleSided ? 'Double' : 'Single'}
                              </td>
                              <td className="py-2 px-3 text-center">{option.totalSheets || 0}</td>
                              <td className="py-2 px-3 text-right">Rs. {(option.subtotal || 0).toLocaleString('en-IN')}</td>
                            </tr>
                          );
                        } catch (error) {
                          console.error('Error rendering option:', error, option);
                          return (
                            <tr key={index}>
                              <td colSpan={6} className="py-2 px-3 text-center text-red-500">
                                Error rendering option {index + 1}
                              </td>
                            </tr>
                          );
                        }
                      });
                    })()}
                  </tbody>
                  <tfoot>
                    <tr className="bg-primary/5">
                      <td colSpan={4} className="py-3 px-3 font-semibold">Total</td>
                      <td className="py-3 px-3 text-center font-semibold">{invoice.invoiceData.summary.totalSheets}</td>
                      <td className="py-3 px-3 text-right font-bold text-primary text-lg">
                        Rs. {invoice.invoiceData.summary.totalAmount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-right">
                Rate: Rs. {invoice.invoiceData.summary.pricePerPage} per page
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <Button variant="outline" onClick={prevStep} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div className="flex gap-3">
            {/* <Button 
              variant="outline" 
              onClick={generateInvoice} 
              className="gap-2"
              disabled={isGenerating}
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Receipt className="w-4 h-4" />
              )}
              Regenerate Invoice
            </Button> */}
            <Button 
              variant="secondary" 
              onClick={handleDownloadInvoice} 
              className="gap-2"
              disabled={!invoice}
            >
              <Download className="w-4 h-4" />
              Download Invoice
            </Button>
            <Button 
              onClick={handleContinue} 
              size="lg" 
              className="gap-2"
              disabled={isLoading || !invoice}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Proceed to Payment
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
