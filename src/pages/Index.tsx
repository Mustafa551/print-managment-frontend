import { PrintingProvider, usePrinting } from '@/contexts/PrintingContext';
import { StepProgress } from '@/components/printing/StepProgress';
import { StudentDetailsStep } from '@/components/printing/StudentDetailsStep';
import { PrintTypeStep } from '@/components/printing/PrintTypeStep';
import { PrintingOptionsStep } from '@/components/printing/PrintingOptionsStep';
import { InvoiceStep } from '@/components/printing/InvoiceStep';
import { PaymentStep } from '@/components/printing/PaymentStep';
import { DeliveryStep } from '@/components/printing/DeliveryStep';
import { Printer } from 'lucide-react';

const PrintingForm = () => {
  const { currentStep } = usePrinting();

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <StudentDetailsStep />;
      case 2:
        return <PrintTypeStep />;
      case 3:
        return <PrintingOptionsStep />;
      case 4:
        return <InvoiceStep />;
      case 5:
        return <PaymentStep />;
      case 6:
        return <DeliveryStep />;
      default:
        return <StudentDetailsStep />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Printer className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-foreground">Student Print Center</h1>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto">
          <StepProgress currentStep={currentStep} />
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {renderStep()}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-auto">
        <div className="container mx-auto px-4 py-4 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Student Print Center. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

const Index = () => {
  return (
    <PrintingProvider>
      <PrintingForm />
    </PrintingProvider>
  );
};

export default Index;
