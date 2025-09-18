import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Book, BookCategory } from '../types';
import { 
  getBooks, 
  getFeaturedBooks, 
  getBooksByGenre, 
  getBookCategories,
  searchBooks 
} from '../services/bookService';

interface BookContextType {
  // State
  books: Book[];
  featuredBooks: Book[];
  categories: BookCategory[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadBooks: (options?: any) => Promise<void>;
  loadFeaturedBooks: (limit?: number) => Promise<void>;
  loadCategories: () => Promise<void>;
  searchBooks: (query: string) => Promise<Book[]>;
  getBooksByCategory: (categoryId: string) => Promise<Book[]>;
  refreshData: () => Promise<void>;
}

const BookContext = createContext<BookContextType | undefined>(undefined);

interface BookProviderProps {
  children: ReactNode;
}

export const BookProvider: React.FC<BookProviderProps> = ({ children }) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<BookCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBooks = async (options?: any) => {
    try {
      setIsLoading(true);
      setError(null);
      const booksData = await getBooks(options);
      setBooks(booksData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load books');
      console.error('Error loading books:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFeaturedBooks = async (limit: number = 5) => {
    try {
      setError(null);
      const featured = await getFeaturedBooks(limit);
      setFeaturedBooks(featured);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load featured books');
      console.error('Error loading featured books:', err);
    }
  };

  const loadCategories = async () => {
    try {
      setError(null);
      const categoriesData = await getBookCategories();
      setCategories(categoriesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
      console.error('Error loading categories:', err);
    }
  };

  const searchBooksAction = async (query: string): Promise<Book[]> => {
    try {
      setError(null);
      const results = await searchBooks(query);
      return results;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      console.error('Error searching books:', err);
      return [];
    }
  };

  const getBooksByCategory = async (categoryId: string): Promise<Book[]> => {
    try {
      setError(null);
      const results = await getBooksByGenre(categoryId);
      return results;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load books by category');
      console.error('Error loading books by category:', err);
      return [];
    }
  };

  const refreshData = async () => {
    await Promise.all([
      loadBooks({ forceRefresh: true }),
      loadFeaturedBooks(),
      loadCategories()
    ]);
  };

  // Load initial data
  useEffect(() => {
    refreshData();
  }, []);

  const value: BookContextType = {
    books,
    featuredBooks,
    categories,
    isLoading,
    error,
    loadBooks,
    loadFeaturedBooks,
    loadCategories,
    searchBooks: searchBooksAction,
    getBooksByCategory,
    refreshData,
  };

  return (
    <BookContext.Provider value={value}>
      {children}
    </BookContext.Provider>
  );
};

export const useBook = (): BookContextType => {
  const context = useContext(BookContext);
  if (context === undefined) {
    throw new Error('useBook must be used within a BookProvider');
  }
  return context;
};

export default BookContext;
