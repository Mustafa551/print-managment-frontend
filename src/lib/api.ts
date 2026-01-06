import { StudentDetails } from '@/types/printing';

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

export { ApiError };