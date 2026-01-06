import { StudentDetails, PrintOption, BookDetails, UploadedFile, DeliveryDetails, CollectionDetails } from '@/types/printing';

const API_BASE_URL = 'http://localhost:8000/api/v1';

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface StudentApiResponse {
  id: number;
  name: string;
  studentId: string;
  department: string;
  email: string;
  phone: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreatePrintOrderRequest {
  orderId: string;
  studentId: string;
  printType: 'book' | 'document';
  bookDetails?: BookDetails;
  uploadedFile?: UploadedFile;
  printOptions: PrintOption[];
  totalPages: number;
  totalCost: number;
  deliveryMethod?: 'delivery' | 'selfCollection';
  deliveryDetails?: DeliveryDetails;
  collectionDetails?: CollectionDetails;
  estimatedCompletion: string;
}

export interface UpdatePrintOrderRequest {
  printType?: 'book' | 'document';
  bookDetails?: BookDetails;
  uploadedFile?: UploadedFile;
  printOptions?: PrintOption[];
  totalPages?: number;
  totalCost?: number;
  deliveryMethod?: 'delivery' | 'selfCollection';
  deliveryDetails?: DeliveryDetails;
  collectionDetails?: CollectionDetails;
  estimatedCompletion?: string;
}

export interface PaymentRequest {
  orderId: string;
  paymentMethod: 'mock' | 'card' | 'upi' | 'cash';
  paymentAmount: number;
}

export interface PaymentResponse {
  orderId: string;
  transactionId: string;
  paymentStatus: 'paid' | 'unpaid';
  orderStatus: string;
  paymentAmount: number;
  paymentMethod: string;
  processedAt: string;
  updatedAt: string;
}

export interface CompleteOrderRequest {
  orderId: string;
  deliveryMethod: 'delivery' | 'selfCollection';
  deliveryDetails?: DeliveryDetails;
  collectionDetails?: CollectionDetails;
}

export interface OrderStatusResponse {
  orderId: string;
  studentDetails: {
    name: string;
    email: string;
    phone: string;
  };
  orderStatus: string;
  paymentStatus: string;
  deliveryMethod?: string;
  deliveryDetails?: DeliveryDetails;
  collectionDetails?: CollectionDetails;
  totalAmount: number;
  estimatedCompletion: string;
  completedAt?: string;
  createdAt: string;
}

export interface InvoiceApiResponse {
  invoiceNumber: string;
  orderId: string;
  invoiceData: {
    orderId: string;
    studentDetails: {
      name: string;
      studentId: string;
      department: string;
      email: string;
      phone: string;
    };
    printDetails: {
      printType: string;
      bookDetails?: {
        title: string;
        totalPages: number;
      };
      uploadedFile?: {
        name: string;
        size: number;
        type: string;
        pageCount: number;
      };
    };
    printOptions: Array<{
      type: string;
      label: string;
      pages: number;
      quantity: number;
      isDoubleSided: boolean;
      effectivePages: number;
      totalSheets: number;
      subtotal: number;
    }>;
    summary: {
      totalPages: number;
      totalSheets: number;
      subtotal: number;
      tax: number;
      totalAmount: number;
      pricePerPage: number;
    };
    invoiceDate: string;
    estimatedCompletion: string;
  };
  subtotal: number;
  tax: number;
  totalAmount: number;
  invoiceStatus: 'generated' | 'sent' | 'paid' | 'cancelled';
  generatedAt: string;
  updatedAt?: string;
}

export interface PrintOrderApiResponse {
  id: number;
  orderId: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  studentPhone?: string;
  printType: 'book' | 'document';
  bookDetails?: BookDetails;
  uploadedFile?: UploadedFile;
  printOptions: PrintOption[];
  totalPages: number;
  totalCost: number;
  paymentStatus: 'unpaid' | 'paid';
  deliveryMethod?: 'delivery' | 'selfCollection';
  deliveryDetails?: DeliveryDetails;
  collectionDetails?: CollectionDetails;
  orderStatus: 'pending' | 'processing' | 'ready' | 'completed' | 'cancelled';
  estimatedCompletion: string;
  createdAt: string;
  updatedAt?: string;
}

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

const handleApiResponse = async <T>(response: Response): Promise<ApiResponse<T>> => {
  const data = await response.json();
  
  if (!response.ok) {
    throw new ApiError(response.status, data.message || 'An error occurred');
  }
  
  return data;
};

export const studentApi = {
  // Create a new student
  create: async (studentDetails: StudentDetails): Promise<ApiResponse<StudentApiResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(studentDetails),
      });

      return await handleApiResponse<StudentApiResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },

  // Get student by ID
  getById: async (studentId: string): Promise<ApiResponse<StudentApiResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/students/${encodeURIComponent(studentId)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return await handleApiResponse<StudentApiResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },

  // Update student by ID
  update: async (studentId: string, updates: Partial<StudentDetails>): Promise<ApiResponse<StudentApiResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/students/${encodeURIComponent(studentId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      return await handleApiResponse<StudentApiResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },
};

export const printOrderApi = {
  // Create a new print order
  create: async (orderData: CreatePrintOrderRequest): Promise<ApiResponse<PrintOrderApiResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/print-orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      return await handleApiResponse<PrintOrderApiResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },

  // Get print order by ID
  getById: async (orderId: string): Promise<ApiResponse<PrintOrderApiResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/print-orders/${encodeURIComponent(orderId)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return await handleApiResponse<PrintOrderApiResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },

  // Update print order
  update: async (orderId: string, updates: UpdatePrintOrderRequest): Promise<ApiResponse<PrintOrderApiResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/print-orders/${encodeURIComponent(orderId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      return await handleApiResponse<PrintOrderApiResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },

  // Update print order status
  updateStatus: async (orderId: string, updates: { orderStatus?: string; paymentStatus?: string }): Promise<ApiResponse<Partial<PrintOrderApiResponse>>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/print-orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      return await handleApiResponse<Partial<PrintOrderApiResponse>>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },
};

export const invoiceApi = {
  // Generate invoice for an order
  generate: async (orderId: string): Promise<ApiResponse<InvoiceApiResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/invoices/generate/${encodeURIComponent(orderId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return await handleApiResponse<InvoiceApiResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },

  // Get invoice by number
  getByNumber: async (invoiceNumber: string): Promise<ApiResponse<InvoiceApiResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/invoices/${encodeURIComponent(invoiceNumber)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return await handleApiResponse<InvoiceApiResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },

  // Update invoice status
  updateStatus: async (invoiceNumber: string, invoiceStatus: string): Promise<ApiResponse<Partial<InvoiceApiResponse>>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/invoices/${encodeURIComponent(invoiceNumber)}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ invoiceStatus }),
      });

      return await handleApiResponse<Partial<InvoiceApiResponse>>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },
};

export const paymentApi = {
  // Process payment for an order
  processPayment: async (paymentData: PaymentRequest): Promise<ApiResponse<PaymentResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/payments/process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });

      return await handleApiResponse<PaymentResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },

  // Get payment status for an order
  getPaymentStatus: async (orderId: string): Promise<ApiResponse<Partial<PaymentResponse>>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/payments/${encodeURIComponent(orderId)}/status`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return await handleApiResponse<Partial<PaymentResponse>>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },
};

export const orderApi = {
  // Complete an order with delivery details
  completeOrder: async (orderData: CompleteOrderRequest): Promise<ApiResponse<OrderStatusResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/orders/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      return await handleApiResponse<OrderStatusResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },

  // Get order status and details
  getOrderStatus: async (orderId: string): Promise<ApiResponse<OrderStatusResponse>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return await handleApiResponse<OrderStatusResponse>(response);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, 'Network error occurred');
    }
  },
};

export { ApiError };