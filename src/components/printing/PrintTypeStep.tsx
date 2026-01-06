import { useRef, useState } from 'react';
import { usePrinting } from '@/contexts/PrintingContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { BookOpen, FileText, Upload, ArrowLeft, ArrowRight, X, File, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { printOrderApi, ApiError } from '@/lib/api';

export const PrintTypeStep = () => {
  const { 
    studentDetails,
    printType, 
    setPrintType, 
    bookDetails, 
    setBookDetails, 
    uploadedFile, 
    setUploadedFile,
    printOptions,
    orderId,
    getTotalPages,
    getTotalCost,
    getEstimatedCompletion,
    nextStep, 
    prevStep 
  } = usePrinting();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileUpload = (file: File) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a PDF or Word document.',
        variant: 'destructive',
      });
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Maximum file size is 50MB.',
        variant: 'destructive',
      });
      return;
    }

    // Simulate page count detection (in real app, use pdf.js or similar)
    let estimatedPages = 1;
    
    if (file.type === 'application/pdf') {
      // For PDF files, estimate 1 page per 100KB (rough estimate)
      estimatedPages = Math.max(1, Math.floor(file.size / 100000));
    } else {
      // For Word documents, estimate 1 page per 50KB
      estimatedPages = Math.max(1, Math.floor(file.size / 50000));
    }
    
    // Cap at reasonable maximum
    estimatedPages = Math.min(estimatedPages, 500);
    
    setUploadedFile({
      name: file.name,
      size: file.size,
      type: file.type,
      pageCount: estimatedPages,
    });

    toast({
      title: 'File uploaded successfully',
      description: `Detected approximately ${estimatedPages} pages.`,
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  const removeFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleContinue = async () => {
    if (!printType) {
      toast({
        title: 'Select print type',
        description: 'Please select either Book or Document printing.',
        variant: 'destructive',
      });
      return;
    }

    if (printType === 'book' && (!bookDetails?.title || !bookDetails?.totalPages)) {
      toast({
        title: 'Enter book details',
        description: 'Please enter the book title and total pages.',
        variant: 'destructive',
      });
      return;
    }

    if (printType === 'document' && !uploadedFile) {
      toast({
        title: 'Upload a document',
        description: 'Please upload your document to proceed.',
        variant: 'destructive',
      });
      return;
    }

    // Save print order to database
    setIsLoading(true);
    
    try {
      const orderData = {
        orderId,
        studentId: studentDetails.studentId,
        printType,
        bookDetails: printType === 'book' ? bookDetails : undefined,
        uploadedFile: printType === 'document' ? uploadedFile : undefined,
        printOptions,
        totalPages: getTotalPages(),
        totalCost: getTotalCost(),
        estimatedCompletion: getEstimatedCompletion(),
      };

      console.log('Creating order with data:', orderData);

      // First try to get existing order
      try {
        const existingOrder = await printOrderApi.getById(orderId);
        if (existingOrder.success && existingOrder.data) {
          // Order exists, update it instead
          const updateData = {
            printType,
            bookDetails: printType === 'book' ? bookDetails : undefined,
            uploadedFile: printType === 'document' ? uploadedFile : undefined,
            printOptions,
            totalPages: getTotalPages(),
            totalCost: getTotalCost(),
            estimatedCompletion: getEstimatedCompletion(),
          };
          
          const response = await printOrderApi.update(orderId, updateData);
          
          if (response.success) {
            toast({
              title: 'Print order updated!',
              description: `Order ${orderId} has been updated with your changes.`,
            });
            nextStep();
          }
          return;
        }
      } catch (error) {
        // Order doesn't exist, continue with creation
        if (error instanceof ApiError && error.status !== 404) {
          throw error;
        }
      }

      // Create new order if it doesn't exist
      const response = await printOrderApi.create(orderData);
      
      if (response.success) {
        toast({
          title: 'Print order created!',
          description: `Order ${orderId} has been saved. You can now configure print options.`,
        });
        nextStep();
      }
    } catch (error) {
      console.error('Error creating print order:', error);
      
      if (error instanceof ApiError) {
        toast({
          title: 'Error creating order',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Connection Error',
          description: 'Unable to save your order. Please check your internet connection and try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="animate-fade-in">
      <Card className="max-w-3xl mx-auto shadow-soft">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl font-bold text-foreground">What would you like to print?</CardTitle>
          <CardDescription>Choose between printing a book or uploading a document</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Book Printing Option */}
            <div
              onClick={() => {
                setPrintType('book');
                setUploadedFile(null);
              }}
              className={cn(
                'cursor-pointer rounded-xl border-2 p-6 transition-all duration-200 hover:shadow-md',
                printType === 'book' 
                  ? 'border-primary bg-primary/5 shadow-md' 
                  : 'border-border hover:border-primary/50'
              )}
            >
              <div className="flex flex-col items-center text-center gap-3">
                <div className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center transition-colors',
                  printType === 'book' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}>
                  <BookOpen className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Book Printing</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Print from a book with specified pages
                  </p>
                </div>
              </div>
            </div>

            {/* Document Printing Option */}
            <div
              onClick={() => {
                setPrintType('document');
                setBookDetails(null);
              }}
              className={cn(
                'cursor-pointer rounded-xl border-2 p-6 transition-all duration-200 hover:shadow-md',
                printType === 'document' 
                  ? 'border-primary bg-primary/5 shadow-md' 
                  : 'border-border hover:border-primary/50'
              )}
            >
              <div className="flex flex-col items-center text-center gap-3">
                <div className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center transition-colors',
                  printType === 'document' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}>
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Document Printing</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Upload PDF or Word documents
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Book Details Form */}
          {printType === 'book' && (
            <div className="animate-fade-in space-y-4 p-6 rounded-xl bg-muted/50 border border-border">
              <h4 className="font-medium text-foreground">Book Details</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="bookTitle">Book Title</Label>
                  <Input
                    id="bookTitle"
                    placeholder="Enter the book title"
                    value={bookDetails?.title || ''}
                    onChange={(e) => setBookDetails({ 
                      title: e.target.value, 
                      totalPages: bookDetails?.totalPages || 0 
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalPages">Total Pages to Print</Label>
                  <Input
                    id="totalPages"
                    type="number"
                    min="1"
                    placeholder="Number of pages"
                    value={bookDetails?.totalPages || ''}
                    onChange={(e) => setBookDetails({ 
                      title: bookDetails?.title || '', 
                      totalPages: parseInt(e.target.value) || 0 
                    })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Document Upload Area */}
          {printType === 'document' && (
            <div className="animate-fade-in space-y-4">
              {!uploadedFile ? (
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    'cursor-pointer rounded-xl border-2 border-dashed p-8 transition-all duration-200 text-center',
                    isDragging 
                      ? 'border-primary bg-primary/10' 
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                      <Upload className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Drag & drop your file here
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        or click to browse (PDF, DOC, DOCX - Max 50MB)
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border p-4 bg-muted/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <File className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{uploadedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(uploadedFile.size)} • ~{uploadedFile.pageCount} pages
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={removeFile}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              )}
            </div>
          )}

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
                  Creating Order...
                </>
              ) : (
                <>
                  Continue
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
