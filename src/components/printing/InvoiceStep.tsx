import { usePrinting } from '@/contexts/PrintingContext';
import { PRICE_PER_PAGE } from '@/types/printing';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, ArrowRight, FileText, User, Printer, Receipt, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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

  const handleDownloadInvoice = () => {
    toast({
      title: 'Invoice Downloaded',
      description: 'Your invoice has been saved as PDF.',
    });
  };

  const activeOptions = printOptions.filter(opt => opt.pages > 0);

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
                  <p className="text-primary-foreground/80 text-sm">Order ID: {orderId}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-primary-foreground/80">Date</p>
                <p className="font-medium">{new Date().toLocaleDateString('en-IN')}</p>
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
                  <span className="ml-2 font-medium">{studentDetails.name}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Student ID:</span>
                  <span className="ml-2 font-medium">{studentDetails.studentId}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Department:</span>
                  <span className="ml-2 font-medium">{studentDetails.department}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Email:</span>
                  <span className="ml-2 font-medium">{studentDetails.email}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-muted-foreground">Phone:</span>
                  <span className="ml-2 font-medium">{studentDetails.phone}</span>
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
                  <span className="font-medium capitalize">{printType} Printing</span>
                </div>
                {printType === 'book' && bookDetails && (
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Book:</span>
                    <span className="font-medium">{bookDetails.title}</span>
                  </div>
                )}
                {printType === 'document' && uploadedFile && (
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">File:</span>
                    <span className="font-medium">{uploadedFile.name}</span>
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
                    {activeOptions.map((option) => {
                      const effectivePages = option.isDoubleSided 
                        ? Math.ceil(option.pages / 2) 
                        : option.pages;
                      const totalSheets = effectivePages * option.quantity;
                      const subtotal = totalSheets * PRICE_PER_PAGE;

                      return (
                        <tr key={option.type} className="border-b border-border/50">
                          <td className="py-2 px-3">{option.label}</td>
                          <td className="py-2 px-3 text-center">{option.pages}</td>
                          <td className="py-2 px-3 text-center">{option.quantity}</td>
                          <td className="py-2 px-3 text-center">
                            {option.isDoubleSided ? 'Double' : 'Single'}
                          </td>
                          <td className="py-2 px-3 text-center">{totalSheets}</td>
                          <td className="py-2 px-3 text-right">Rs. {subtotal.toLocaleString('en-IN')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-primary/5">
                      <td colSpan={4} className="py-3 px-3 font-semibold">Total</td>
                      <td className="py-3 px-3 text-center font-semibold">{getTotalPages()}</td>
                      <td className="py-3 px-3 text-right font-bold text-primary text-lg">
                        Rs. {getTotalCost().toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-right">
                Rate: Rs. {PRICE_PER_PAGE} per page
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
            <Button variant="secondary" onClick={handleDownloadInvoice} className="gap-2">
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
            <Button onClick={nextStep} size="lg" className="gap-2">
              Proceed to Payment
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
