export interface StudentDetails {
  name: string;
  studentId: string;
  department: string;
  email: string;
  phone: string;
}

export type PrintType = 'book' | 'document' | null;

export interface BookDetails {
  title: string;
  totalPages: number;
}

export interface UploadedFile {
  name: string;
  size: number;
  type: string;
  pageCount: number;
}

export interface PrintOption {
  type: 'blackWhite' | 'color' | 'images';
  label: string;
  pages: number;
  quantity: number;
  isDoubleSided: boolean;
}

export type PaymentStatus = 'unpaid' | 'paid';

export type DeliveryMethod = 'delivery' | 'selfCollection' | null;

export interface DeliveryDetails {
  address: string;
  landmark: string;
  city: string;
  pincode: string;
}

export interface CollectionDetails {
  location: string;
  date: string;
  timeSlot: string;
}

export interface PrintOrder {
  orderId: string;
  studentDetails: StudentDetails;
  printType: PrintType;
  bookDetails: BookDetails | null;
  uploadedFile: UploadedFile | null;
  printOptions: PrintOption[];
  totalPages: number;
  totalCost: number;
  paymentStatus: PaymentStatus;
  deliveryMethod: DeliveryMethod;
  deliveryDetails: DeliveryDetails | null;
  collectionDetails: CollectionDetails | null;
  estimatedCompletion: string;
  createdAt: Date;
}

export const PRICE_PER_PAGE = 20; // Rs. 20 per page

export const DEPARTMENTS = [
  'Computer Science',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Information Technology',
  'Chemical Engineering',
  'Biotechnology',
  'MBA',
  'Other',
];

export const PICKUP_LOCATIONS = [
  'Main Library - Ground Floor',
  'Print Center - Block A',
  'Student Services - Admin Building',
];

export const TIME_SLOTS = [
  '9:00 AM - 10:00 AM',
  '10:00 AM - 11:00 AM',
  '11:00 AM - 12:00 PM',
  '2:00 PM - 3:00 PM',
  '3:00 PM - 4:00 PM',
  '4:00 PM - 5:00 PM',
];
