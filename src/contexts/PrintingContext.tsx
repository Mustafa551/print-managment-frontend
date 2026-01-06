import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  StudentDetails,
  PrintType,
  BookDetails,
  UploadedFile,
  PrintOption,
  PaymentStatus,
  DeliveryMethod,
  DeliveryDetails,
  CollectionDetails,
  PRICE_PER_PAGE,
} from '@/types/printing';

interface PrintingContextType {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  
  studentDetails: StudentDetails;
  setStudentDetails: (details: StudentDetails) => void;
  
  printType: PrintType;
  setPrintType: (type: PrintType) => void;
  
  bookDetails: BookDetails | null;
  setBookDetails: (details: BookDetails | null) => void;
  
  uploadedFile: UploadedFile | null;
  setUploadedFile: (file: UploadedFile | null) => void;
  
  printOptions: PrintOption[];
  setPrintOptions: (options: PrintOption[]) => void;
  
  paymentStatus: PaymentStatus;
  setPaymentStatus: (status: PaymentStatus) => void;
  
  deliveryMethod: DeliveryMethod;
  setDeliveryMethod: (method: DeliveryMethod) => void;
  
  deliveryDetails: DeliveryDetails | null;
  setDeliveryDetails: (details: DeliveryDetails | null) => void;
  
  collectionDetails: CollectionDetails | null;
  setCollectionDetails: (details: CollectionDetails | null) => void;
  
  orderId: string;
  
  getTotalPages: () => number;
  getAvailablePages: () => number;
  getTotalCost: () => number;
  getEstimatedCompletion: () => string;
  
  nextStep: () => void;
  prevStep: () => void;
  resetOrder: () => void;
}

const PrintingContext = createContext<PrintingContextType | undefined>(undefined);

const generateOrderId = () => {
  const prefix = 'PRN';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

const initialStudentDetails: StudentDetails = {
  name: '',
  studentId: '',
  department: '',
  email: '',
  phone: '',
};

const initialPrintOptions: PrintOption[] = [
  { type: 'blackWhite', label: 'Black & White', pages: 0, quantity: 1, isDoubleSided: false },
  { type: 'color', label: 'Color', pages: 0, quantity: 1, isDoubleSided: false },
  { type: 'images', label: 'Pages with Images', pages: 0, quantity: 1, isDoubleSided: false },
];

export const PrintingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [studentDetails, setStudentDetails] = useState<StudentDetails>(initialStudentDetails);
  const [printType, setPrintType] = useState<PrintType>(null);
  const [bookDetails, setBookDetails] = useState<BookDetails | null>(null);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [printOptions, setPrintOptions] = useState<PrintOption[]>(initialPrintOptions);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('unpaid');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(null);
  const [deliveryDetails, setDeliveryDetails] = useState<DeliveryDetails | null>(null);
  const [collectionDetails, setCollectionDetails] = useState<CollectionDetails | null>(null);
  const [orderId] = useState(generateOrderId());

  const getTotalPages = () => {
    // Return the total calculated pages from print options (for billing)
    return printOptions.reduce((total, option) => {
      const effectivePages = option.isDoubleSided 
        ? Math.ceil(option.pages / 2) 
        : option.pages;
      return total + (effectivePages * option.quantity);
    }, 0);
  };

  const getAvailablePages = () => {
    // Return available pages from book or document
    if (printType === 'book' && bookDetails) {
      return bookDetails.totalPages;
    }
    if (printType === 'document' && uploadedFile) {
      return uploadedFile.pageCount;
    }
    return 0;
  };

  const getTotalCost = () => {
    return getTotalPages() * PRICE_PER_PAGE;
  };

  const getEstimatedCompletion = () => {
    const now = new Date();
    const totalPages = getTotalPages();
    
    // Estimate: 1 hour for every 50 pages, minimum 2 hours
    const hoursNeeded = Math.max(2, Math.ceil(totalPages / 50));
    const estimatedDate = new Date(now.getTime() + hoursNeeded * 60 * 60 * 1000);
    
    return estimatedDate.toLocaleString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const nextStep = () => {
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const resetOrder = () => {
    setCurrentStep(1);
    setStudentDetails(initialStudentDetails);
    setPrintType(null);
    setBookDetails(null);
    setUploadedFile(null);
    setPrintOptions(initialPrintOptions);
    setPaymentStatus('unpaid');
    setDeliveryMethod(null);
    setDeliveryDetails(null);
    setCollectionDetails(null);
  };

  return (
    <PrintingContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        studentDetails,
        setStudentDetails,
        printType,
        setPrintType,
        bookDetails,
        setBookDetails,
        uploadedFile,
        setUploadedFile,
        printOptions,
        setPrintOptions,
        paymentStatus,
        setPaymentStatus,
        deliveryMethod,
        setDeliveryMethod,
        deliveryDetails,
        setDeliveryDetails,
        collectionDetails,
        setCollectionDetails,
        orderId,
        getTotalPages,
        getAvailablePages,
        getTotalCost,
        getEstimatedCompletion,
        nextStep,
        prevStep,
        resetOrder,
      }}
    >
      {children}
    </PrintingContext.Provider>
  );
};

export const usePrinting = () => {
  const context = useContext(PrintingContext);
  if (context === undefined) {
    throw new Error('usePrinting must be used within a PrintingProvider');
  }
  return context;
};
