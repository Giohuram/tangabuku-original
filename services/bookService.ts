import { Book, BookCategory } from '../types';
import apiClient from './apiClient';
import * as SecureStore from 'expo-secure-store';
import NetInfo from '@react-native-community/netinfo';
// Simple event emitter for React Native compatibility
class SimpleEventEmitter {
  private listeners: { [key: string]: Function[] } = {};

  emit(event: string, data?: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(listener => listener(data));
    }
  }

  on(event: string, listener: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(listener);
  }

  off(event: string, listener: Function) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(l => l !== listener);
    }
  }
}

// Local cache for books and categories
let bookCache: Record<string, CacheItem<Book>> = {};
let categoryCache: Record<string, CacheItem<BookCategory[]>> = {};
let genreCache: Record<string, CacheItem<Book[]>> = {};
let featuredBooksCache: CacheItem<Book[]> | null = null;
let searchCache: Record<string, CacheItem<Book[]>> = {};
let lastSyncTime: number = 0;

// Constants for cache TTL (1 hour in milliseconds)
const CACHE_TTL = 60 * 60 * 1000;

// Event emitter for real-time updates
export const bookEvents = new SimpleEventEmitter();

// Cache interface
interface CacheItem<T> {
  data: T;
  timestamp: number;
}

export interface BookFilterOptions {
  genre?: string;
  searchQuery?: string;
  sortBy?: 'title' | 'author' | 'price' | 'rating' | 'publicationDate';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
  forceRefresh?: boolean;
}

// Helper function to check if cache is still valid
const isCacheValid = (cacheItem: CacheItem<any> | null): boolean => {
  if (!cacheItem) return false;
  return Date.now() - cacheItem.timestamp < CACHE_TTL;
};

// Helper function to fetch with cache fallback
const fetchWithCache = async <T>(
  key: string,
  cache: Record<string, CacheItem<T>>,
  fetchFn: () => Promise<T>,
  forceRefresh = false
): Promise<T> => {
  const cachedItem = cache[key];
  
  // Return cached data if it's still valid and not forcing refresh
  if (!forceRefresh && isCacheValid(cachedItem)) {
    return cachedItem.data;
  }

  // Check network connectivity
  const netInfo = await NetInfo.fetch();
  
  // If offline and we have cached data, return it even if expired
  if (!netInfo.isConnected && cachedItem) {
    return cachedItem.data;
  }

  try {
    // Fetch fresh data
    const data = await fetchFn();
    
    // Update cache
    cache[key] = {
      data,
      timestamp: Date.now()
    };
    
    // Save to secure storage for offline access
    if (key) { // Only save if we have a valid key
      await SecureStore.setItem(`book_cache_${key}`, JSON.stringify(cache[key]));
    }
    
    return data;
  } catch (error) {
    console.error(`Error fetching ${key}:`, error);
    
    // If we have cached data, return it even if there's an error
    if (cachedItem) {
      return cachedItem.data;
    }
    
    throw error;
  }
};

// Initialize cache from storage
const initializeCache = async () => {
  try {
    // Load book cache
    const bookCacheData = await SecureStore.getItemAsync('book_cache');
    if (bookCacheData) {
      bookCache = JSON.parse(bookCacheData);
    }
    
    // Load category cache
    const categoryCacheData = await SecureStore.getItemAsync('category_cache');
    if (categoryCacheData) {
      categoryCache = JSON.parse(categoryCacheData);
    }
    
    // Load genre cache
    const genreCacheData = await SecureStore.getItemAsync('genre_cache');
    if (genreCacheData) {
      genreCache = JSON.parse(genreCacheData);
    }
    
    // Load featured books cache
    const featuredBooksData = await SecureStore.getItemAsync('featured_books_cache');
    if (featuredBooksData) {
      featuredBooksCache = JSON.parse(featuredBooksData);
    }
    
    // Load search cache
    const searchCacheData = await SecureStore.getItemAsync('search_cache');
    if (searchCacheData) {
      searchCache = JSON.parse(searchCacheData);
    }
    
    // Load last sync time
    const syncTime = await SecureStore.getItemAsync('last_sync_time');
    if (syncTime) {
      lastSyncTime = parseInt(syncTime, 10);
    }
    
    console.log('Book cache initialized');
  } catch (error) {
    console.error('Error initializing book cache:', error);
  }
};

// Save cache to storage
const saveCache = async () => {
  try {
    await SecureStore.setItemAsync('book_cache', JSON.stringify(bookCache));
    await SecureStore.setItemAsync('category_cache', JSON.stringify(categoryCache));
    await SecureStore.setItemAsync('genre_cache', JSON.stringify(genreCache));
    await SecureStore.setItemAsync('search_cache', JSON.stringify(searchCache));
    
    if (featuredBooksCache) {
      await SecureStore.setItemAsync('featured_books_cache', JSON.stringify(featuredBooksCache));
    }
  } catch (error) {
    console.error('Error saving cache:', error);
  }
};

// Initialize cache on service load
initializeCache();

export const getBooks = async (options: BookFilterOptions = {}): Promise<Book[]> => {
  const { forceRefresh = false, ...queryParams } = options;
  
  try {
    // Convert our filter options to match the Sombabuku API
    const apiParams: any = {
      ...queryParams,
      limit: queryParams.limit || 20,
      offset: queryParams.offset || 0
    };
    
    // Remove undefined values
    Object.keys(apiParams).forEach(key => 
      apiParams[key] === undefined && delete apiParams[key]
    );
    
    const response = await apiClient.getBooks(apiParams);
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch books');
    }
    
    // Update individual book caches
    if (response.data) {
      response.data.forEach((book: Book) => {
        if (book.id) {
          bookCache[book.id] = {
            data: book,
            timestamp: Date.now()
          };
        }
      });
      await saveCache();
    }
    
    return response.data || [];
  } catch (error) {
    console.error('Error in getBooks:', error);
    
    // If offline, try to return cached data if available
    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected) {
      const cachedBooks = Object.values(bookCache).map(item => item.data);
      if (cachedBooks.length > 0) {
        return cachedBooks;
      }
    }
    
    throw error;
  }
};

export const getBookById = async (id: string, forceRefresh = false): Promise<Book> => {
  // Try to get from cache first if not forcing refresh
  if (!forceRefresh && bookCache[id] && isCacheValid(bookCache[id])) {
    return bookCache[id].data;
  }
  
  try {
    const response = await apiClient.getBookById(id);
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch book');
    }
    
    // Update cache
    if (response.data) {
      bookCache[id] = {
        data: response.data,
        timestamp: Date.now()
      };
      await saveCache();
    }
    
    return response.data!;
  } catch (error) {
    console.error(`Error fetching book ${id}:`, error);
    
    // If offline, try to return cached data if available
    if (bookCache[id]) {
      return bookCache[id].data;
    }
    
    throw error;
  }
};

export const getFeaturedBooks = async (limit: number = 5, forceRefresh = false): Promise<Book[]> => {
  const cacheKey = `featured_${limit}`;
  
  // Use the featured books cache if available and valid
  if (!forceRefresh && featuredBooksCache && isCacheValid(featuredBooksCache)) {
    return featuredBooksCache.data;
  }
  
  try {
    // Use the main books endpoint with isFeatured filter
    const response = await apiClient.getBooks({
      isFeatured: true,
      limit: limit || 5
    });
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch featured books');
    }
    
    // Update cache
    featuredBooksCache = {
      data: response.data || [],
      timestamp: Date.now()
    };
    
    // Update individual book caches
    if (response.data) {
      response.data.forEach((book: Book) => {
        if (book.id) {
          bookCache[book.id] = {
            data: book,
            timestamp: Date.now()
          };
        }
      });
      await saveCache();
    }
    
    return response.data || [];
  } catch (error) {
    console.error('Error fetching featured books:', error);
    
    // Return cached data if available, even if expired
    if (featuredBooksCache) {
      return featuredBooksCache.data;
    }
    
    // If no cache, try to get some books from the regular cache
    const cachedBooks = Object.values(bookCache)
      .map(item => item.data)
      .slice(0, limit);
      
    if (cachedBooks.length > 0) {
      return cachedBooks;
    }
    
    throw new Error('Failed to fetch featured books. Please check your connection and try again.');
  }
};

export const getBooksByGenre = async (genre: string, limit: number = 10, forceRefresh = false): Promise<Book[]> => {
  const cacheKey = `genre_${genre}_${limit}`;
  
  try {
    // Try to get from cache first if not forcing refresh
    if (!forceRefresh && genreCache[cacheKey] && isCacheValid(genreCache[cacheKey])) {
      return genreCache[cacheKey].data;
    }
    
    // Get category ID from name if needed, or use the ID directly
    const categoryId = genre; // Assuming genre is the category ID for now
    
    const response = await apiClient.getBooks({
      category: categoryId,
      limit: limit || 10
    });
    
    if (!response.success) {
      throw new Error(response.error || `Failed to fetch ${genre} books`);
    }
    
    // Update genre cache
    if (response.data) {
      genreCache[cacheKey] = {
        data: response.data,
        timestamp: Date.now()
      };
      
      // Update individual book caches
      response.data.forEach((book: Book) => {
        if (book.id) {
          bookCache[book.id] = {
            data: book,
            timestamp: Date.now()
          };
        }
      });
      
      await saveCache();
    }
    
    return response.data || [];
  } catch (error) {
    console.error(`Error fetching books for genre ${genre}:`, error);
    
    // If offline, try to return cached data if available
    if (genreCache[cacheKey]) {
      return genreCache[cacheKey].data;
    }
    
    // Try to find books with matching genre in the cache
    const cachedBooks = Object.values(bookCache)
      .map(item => item.data)
      .filter(book => 
        book.genre?.includes(genre) || 
        book.categories?.some(cat => cat.name === genre || cat.slug === genre)
      )
      .slice(0, limit);
      
    if (cachedBooks.length > 0) {
      return cachedBooks;
    }
    
    throw error;
  }
};

export const searchBooks = async (query: string, options: { limit?: number } = {}): Promise<Book[]> => {
  const { limit = 20 } = options;
  const cacheKey = `search_${query.toLowerCase()}_${limit}`;
  
  try {
    // For search, we typically want fresh results, but we can check cache if offline
    const netInfo = await NetInfo.fetch();
    const isOffline = !netInfo.isConnected;
    
    // If online or no cached results, fetch from the server
    if (!isOffline) {
      const response = await apiClient.searchBooks(query, {
        limit
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Search failed');
      }
      
      // Update individual book caches
      if (response.data) {
        response.data.forEach((book: Book) => {
          if (book.id) {
            bookCache[book.id] = {
              data: book,
              timestamp: Date.now()
            };
          }
        });
        
        // Update search cache
        searchCache[cacheKey] = {
          data: response.data,
          timestamp: Date.now()
        };
        
        await saveCache();
      }
      
      return response.data || [];
    }
    
    // If offline, try to return cached search results if available
    if (searchCache[cacheKey] && isCacheValid(searchCache[cacheKey])) {
      return searchCache[cacheKey].data;
    }
    
    // If no cached search results, try to find matching books in the cache
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 2);
    
    if (searchTerms.length > 0) {
      const cachedBooks = Object.values(bookCache)
        .map(item => item.data)
        .filter(book => 
          searchTerms.some(term => 
            book.title?.toLowerCase().includes(term) || 
            book.author?.toLowerCase().includes(term) ||
            book.description?.toLowerCase().includes(term)
          )
        )
        .slice(0, limit);
        
      if (cachedBooks.length > 0) {
        return cachedBooks;
      }
    }
    
    throw new Error('No search results found. Please check your connection and try again.');
  } catch (error) {
    console.error('Search error:', error);
    
    // If there was an error but we have cached results, return those
    if (searchCache[cacheKey]) {
      return searchCache[cacheKey].data;
    }
    
    throw error;
  }
};

// Get all book categories
export const getBookCategories = async (forceRefresh = false): Promise<BookCategory[]> => {
  const cacheKey = 'all_categories';
  
  // Try to get from cache first if not forcing refresh
  if (!forceRefresh && categoryCache[cacheKey] && isCacheValid(categoryCache[cacheKey])) {
    return categoryCache[cacheKey].data;
  }
  
  try {
    const response = await apiClient.getBookCategories();
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch book categories');
    }
    
    // Update cache
    if (response.data) {
      categoryCache[cacheKey] = {
        data: response.data,
        timestamp: Date.now()
      };
      await saveCache();
    }
    
    return response.data || [];
  } catch (error) {
    console.error('Error fetching book categories:', error);
    
    // If offline, try to return cached data if available
    if (categoryCache[cacheKey]) {
      return categoryCache[cacheKey].data;
    }
    
    throw error;
  }
};

// Sync book data with server
export const syncBookData = async (): Promise<{ success: boolean; message: string }> => {
  try {
    // Get updated books from server since last sync
    const response = await apiClient.syncBooks(lastSyncTime.toString());
    
    if (!response.success) {
      return { success: false, message: response.error || 'Failed to sync book data' };
    }
    
    // Update local cache with synced data
    if (response.data?.updatedBooks) {
      response.data.updatedBooks.forEach((book: Book) => {
        if (book.id) {
          bookCache[book.id] = {
            data: book,
            timestamp: Date.now()
          };
        }
      });
      
      // Save updated cache
      await saveCache();
    }
    
    // Update last sync time
    const newSyncTime = Date.now();
    await SecureStore.setItemAsync('last_sync_time', newSyncTime.toString());
    lastSyncTime = newSyncTime;
    
    // Emit sync complete event
    bookEvents.emit('syncComplete', { success: true });
    
    return { success: true, message: 'Book data synced successfully' };
  } catch (error) {
    console.error('Error syncing book data:', error);
    return { success: false, message: 'An error occurred while syncing book data' };
  }
};

// Clear all cached data
export const clearCache = async (): Promise<void> => {
  try {
    // Clear in-memory caches
    bookCache = {};
    categoryCache = {};
    genreCache = {};
    featuredBooksCache = null;
    searchCache = {};
    lastSyncTime = 0;
    
    // Clear secure storage
    await Promise.all([
      SecureStore.deleteItemAsync('book_cache'),
      SecureStore.deleteItemAsync('category_cache'),
      SecureStore.deleteItemAsync('genre_cache'),
      SecureStore.deleteItemAsync('featured_books_cache'),
      SecureStore.deleteItemAsync('search_cache'),
      SecureStore.deleteItemAsync('last_sync_time')
    ]);
    
    console.log('Cache cleared successfully');
  } catch (error) {
    console.error('Error clearing cache:', error);
    throw error;
  }
};
