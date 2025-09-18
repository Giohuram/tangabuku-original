import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Book, BookCategory } from '../types';

// Response types
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Book related types
export interface BookListParams {
  page?: number;
  limit?: number;
  search?: string;
  genre?: string;
  category?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  minPrice?: number;
  maxPrice?: number;
  isFree?: boolean;
  isFeatured?: boolean;
  isNewRelease?: boolean;
  isBestSeller?: boolean;
  hasAudiobook?: boolean;
}

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://sombabuku.com/api';

// Create axios instance with base URL and default headers
// Create a base API client
const createApiClient = (baseURL: string) => {
  const client = axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    timeout: 15000, // 15 seconds
  });

  // Request interceptor to add auth token to requests
  client.interceptors.request.use(
    async (config) => {
      try {
        const token = await SecureStore.getItemAsync('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      } catch (error) {
        return Promise.reject(error);
      }
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  return client;
};

// Create API clients for different services
const defaultClient = createApiClient(process.env.EXPO_PUBLIC_API_URL || 'https://sombabuku.com/api');

// Main API client with type-safe methods
const apiClient = {
  // Books
  getBooks: async (params?: BookListParams): Promise<ApiResponse<Book[]>> => {
    try {
      const response = await defaultClient.get<ApiResponse<Book[]>>('/books', { params });
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getBookById: async (id: string): Promise<ApiResponse<Book>> => {
    try {
      const response = await defaultClient.get<ApiResponse<Book>>(`/books/${id}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getFeaturedBooks: async (limit: number = 5): Promise<ApiResponse<Book[]>> => {
    try {
      const response = await defaultClient.get<ApiResponse<Book[]>>('/books/featured', {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  searchBooks: async (query: string, params?: Omit<BookListParams, 'search'>): Promise<ApiResponse<Book[]>> => {
    try {
      const response = await defaultClient.get<ApiResponse<Book[]>>('/books/search', {
        params: { q: query, ...params }
      });
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Categories
  getBookCategories: async (): Promise<ApiResponse<BookCategory[]>> => {
    try {
      const response = await defaultClient.get<ApiResponse<BookCategory[]>>('/books/categories');
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getBooksByCategory: async (categoryId: string, params?: Omit<BookListParams, 'category'>): Promise<ApiResponse<Book[]>> => {
    try {
      const response = await defaultClient.get<ApiResponse<Book[]>>(`/categories/${categoryId}/books`, {
        params
      });
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Sync
  syncBooks: async (lastSync?: string): Promise<ApiResponse<{ lastUpdated: string; updatedBooks: Book[] }>> => {
    try {
      const response = await defaultClient.get<ApiResponse<{ lastUpdated: string; updatedBooks: Book[] }>>(
        '/books/sync', 
        { params: { lastSync } }
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Set auth token
  setToken: (token: string | null) => {
    if (token) {
      defaultClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete defaultClient.defaults.headers.common['Authorization'];
    }
  },

  // Get base URL
  getBaseUrl: (): string => {
    return defaultClient.defaults.baseURL || '';
  }
};

// Error handler
const handleApiError = (error: any): ApiResponse<any> => {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      return {
        success: false,
        error: error.response.data?.message || 'An error occurred',
        data: error.response.data
      };
    } else if (error.request) {
      // The request was made but no response was received
      return {
        success: false,
        error: 'No response from server. Please check your internet connection.'
      };
    }
  }
  
  // Something happened in setting up the request that triggered an Error
  return {
    success: false,
    error: error.message || 'An unknown error occurred'
  };
};

export default apiClient;
