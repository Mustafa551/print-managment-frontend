import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Step {
  number: number;
  title: string;
}

const steps: Step[] = [
  { number: 1, title: 'Student Details' },
  { number: 2, title: 'Print Type' },
  { number: 3, title: 'Options' },
  { number: 4, title: 'Invoice' },
  { number: 5, title: 'Payment' },
  { number: 6, title: 'Delivery' },
];

interface StepProgressProps {
  currentStep: number;
}

export const StepProgress: React.FC<StepProgressProps> = ({ currentStep }) => {
  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between max-w-3xl mx-auto px-4">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          const isLast = index === steps.length - 1;

          return (
            <div key={step.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300',
                    isCompleted && 'bg-step-completed text-success-foreground',
                    isCurrent && 'bg-step-active text-primary-foreground ring-4 ring-primary/20',
                    !isCompleted && !isCurrent && 'bg-step-pending text-muted-foreground'
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    step.number
                  )}
                </div>
                <span
                  className={cn(
                    'mt-2 text-xs font-medium text-center hidden sm:block',
                    isCurrent && 'text-primary',
                    isCompleted && 'text-success',
                    !isCompleted && !isCurrent && 'text-muted-foreground'
                  )}
                >
                  {step.title}
                </span>
              </div>
              
              {!isLast && (
                <div
                  className={cn(
                    'h-1 flex-1 mx-2 rounded-full transition-all duration-300',
                    isCompleted ? 'bg-step-completed' : 'bg-step-pending'
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
