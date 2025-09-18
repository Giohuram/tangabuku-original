import { Book, User, ReadingPlan, CommunityPost } from '../types';

// Base API configuration
const API_BASE_URL = 'https://sombabuku.com/api'; // Replace with actual backend URL
const API_TIMEOUT = 10000;

// Types for API responses
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  user: User;
}

interface LoginResponse {
  token: string;
  refresh_token: string;
  user: User;
  expires_in?: number;
  token_type?: string;
}

interface BookResponse extends Book {
  contentUrl?: string;
  downloadUrl?: string;
}

// API Client Class
class ApiClient {
  private token: string | null = null;
  private baseUrl: string = API_BASE_URL;

  // Get the base URL for API requests
  getBaseUrl(): string {
    return this.baseUrl;
  }

  // Set the authentication token
  setToken(token: string) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { 'Authorization': `Bearer ${this.token}` }),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data: ApiResponse<T> = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'API request failed');
      }
      
      return data;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Authentication
  async login(email: string, password: string): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('/auth/sso/login', {
      method: 'POST',
      body: JSON.stringify({ 
        email, 
        password,
        client_id: 'tanga-buku-mobile',
        grant_type: 'password',
        scope: 'openid profile email offline_access'
      }),
    });
  }

  // SSO specific methods
  async ssoInitiate(): Promise<{ authorizationUrl: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/sso/initiate?client_id=tanga-buku-mobile&redirect_uri=tangabuku://auth/callback`);
    return response.json();
  }

  async ssoCallback(code: string): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('/auth/sso/callback', {
      method: 'POST',
      body: JSON.stringify({
        code,
        client_id: 'tanga-buku-mobile',
        grant_type: 'authorization_code',
        redirect_uri: 'tangabuku://auth/callback'
      }),
    });
  }

  async refreshToken(refreshToken: string): Promise<ApiResponse<TokenResponse>> {
    return this.request<TokenResponse>('/auth/sso/refresh', {
      method: 'POST',
      body: JSON.stringify({
        refresh_token: refreshToken,
        client_id: 'tanga-buku-mobile',
        grant_type: 'refresh_token'
      }),
    });
  }

  async register(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('/auth/sso/register', {
      method: 'POST',
      body: JSON.stringify({
        ...userData,
        client_id: 'tanga-buku-mobile'
      }),
    });
  }

  async logout(): Promise<ApiResponse<null>> {
    return this.request<null>('/auth/logout', {
      method: 'POST',
    });
  }

  // User Profile
  async getProfile(): Promise<ApiResponse<User>> {
    return this.request<User>('/user/profile');
  }

  async updateProfile(userData: Partial<User>): Promise<ApiResponse<User>> {
    return this.request<User>('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  // Books
  async getBooks(): Promise<ApiResponse<Book[]>> {
    return this.request<Book[]>('/books');
  }

  async getBook(id: string): Promise<ApiResponse<BookResponse>> {
    return this.request<BookResponse>(`/books/${id}`);
  }

  async purchaseBook(bookId: string): Promise<ApiResponse<null>> {
    return this.request<null>(`/books/${bookId}/purchase`, {
      method: 'POST',
    });
  }

  async getBookContent(bookId: string): Promise<ApiResponse<string>> {
    // This would return a secure URL or encrypted content
    return this.request<string>(`/books/${bookId}/content`);
  }

  // Library
  async getUserLibrary(): Promise<ApiResponse<Book[]>> {
    return this.request<Book[]>('/library');
  }

  async addBookToLibrary(bookId: string): Promise<ApiResponse<null>> {
    return this.request<null>('/library', {
      method: 'POST',
      body: JSON.stringify({ bookId }),
    });
  }

  async removeBookFromLibrary(bookId: string): Promise<ApiResponse<null>> {
    return this.request<null>(`/library/${bookId}`, {
      method: 'DELETE',
    });
  }

  // Reading Progress
  async getReadingProgress(bookId: string): Promise<ApiResponse<any>> {
    return this.request<any>(`/reading-progress/${bookId}`);
  }

  async updateReadingProgress(bookId: string, progress: {
    currentPage: number;
    totalPages?: number;
    percentage: number;
    lastRead?: string;
  }): Promise<ApiResponse<null>> {
    return this.request<null>(`/reading-progress/${bookId}`, {
      method: 'PUT',
      body: JSON.stringify(progress),
    });
  }

  // Bookmarks
  async getBookmarks(bookId: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/bookmarks/${bookId}`);
  }

  async addBookmark(bookId: string, bookmark: {
    page: number;
    content: string;
    note?: string;
  }): Promise<ApiResponse<null>> {
    return this.request<null>(`/bookmarks/${bookId}`, {
      method: 'POST',
      body: JSON.stringify(bookmark),
    });
  }

  async removeBookmark(bookId: string, bookmarkId: string): Promise<ApiResponse<null>> {
    return this.request<null>(`/bookmarks/${bookId}/${bookmarkId}`, {
      method: 'DELETE',
    });
  }

  // Highlights
  async getHighlights(bookId: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/highlights/${bookId}`);
  }

  async addHighlight(bookId: string, highlight: {
    page: number;
    content: string;
    color: string;
    note?: string;
  }): Promise<ApiResponse<null>> {
    return this.request<null>(`/highlights/${bookId}`, {
      method: 'POST',
      body: JSON.stringify(highlight),
    });
  }

  async removeHighlight(bookId: string, highlightId: string): Promise<ApiResponse<null>> {
    return this.request<null>(`/highlights/${bookId}/${highlightId}`, {
      method: 'DELETE',
    });
  }

  // Notes
  async getNotes(bookId: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/notes/${bookId}`);
  }

  async addNote(bookId: string, note: {
    page: number;
    content: string;
    title?: string;
  }): Promise<ApiResponse<null>> {
    return this.request<null>(`/notes/${bookId}`, {
      method: 'POST',
      body: JSON.stringify(note),
    });
  }

  async updateNote(bookId: string, noteId: string, note: Partial<any>): Promise<ApiResponse<null>> {
    return this.request<null>(`/notes/${bookId}/${noteId}`, {
      method: 'PUT',
      body: JSON.stringify(note),
    });
  }

  async removeNote(bookId: string, noteId: string): Promise<ApiResponse<null>> {
    return this.request<null>(`/notes/${bookId}/${noteId}`, {
      method: 'DELETE',
    });
  }

  // Reading Plans
  async getReadingPlans(): Promise<ApiResponse<ReadingPlan[]>> {
    return this.request<ReadingPlan[]>('/reading-plans');
  }

  async createReadingPlan(plan: Partial<ReadingPlan>): Promise<ApiResponse<ReadingPlan>> {
    return this.request<ReadingPlan>('/reading-plans', {
      method: 'POST',
      body: JSON.stringify(plan),
    });
  }

  async updateReadingPlan(planId: string, plan: Partial<ReadingPlan>): Promise<ApiResponse<ReadingPlan>> {
    return this.request<ReadingPlan>(`/reading-plans/${planId}`, {
      method: 'PUT',
      body: JSON.stringify(plan),
    });
  }

  async deleteReadingPlan(planId: string): Promise<ApiResponse<null>> {
    return this.request<null>(`/reading-plans/${planId}`, {
      method: 'DELETE',
    });
  }

  async getReadingPlanProgress(planId: string): Promise<ApiResponse<any>> {
    return this.request<any>(`/reading-plans/${planId}/progress`);
  }

  async updateReadingPlanProgress(planId: string, progress: any): Promise<ApiResponse<null>> {
    return this.request<null>(`/reading-plans/${planId}/progress`, {
      method: 'PUT',
      body: JSON.stringify(progress),
    });
  }

  // Community
  async getCommunityPosts(): Promise<ApiResponse<CommunityPost[]>> {
    return this.request<CommunityPost[]>('/community/posts');
  }

  async getCommunityPost(id: string): Promise<ApiResponse<CommunityPost>> {
    return this.request<CommunityPost>(`/community/posts/${id}`);
  }

  async createCommunityPost(post: {
    title: string;
    content: string;
    bookId?: string;
    isPublic: boolean;
  }): Promise<ApiResponse<CommunityPost>> {
    return this.request<CommunityPost>('/community/posts', {
      method: 'POST',
      body: JSON.stringify(post),
    });
  }

  async updateCommunityPost(id: string, post: Partial<CommunityPost>): Promise<ApiResponse<CommunityPost>> {
    return this.request<CommunityPost>(`/community/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(post),
    });
  }

  async deleteCommunityPost(id: string): Promise<ApiResponse<null>> {
    return this.request<null>(`/community/posts/${id}`, {
      method: 'DELETE',
    });
  }

  async getCommunityComments(postId: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/community/posts/${postId}/comments`);
  }

  async addCommunityComment(postId: string, comment: {
    content: string;
    parentId?: string;
  }): Promise<ApiResponse<null>> {
    return this.request<null>(`/community/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify(comment),
    });
  }

  async likeCommunityPost(postId: string): Promise<ApiResponse<null>> {
    return this.request<null>(`/community/posts/${postId}/like`, {
      method: 'POST',
    });
  }

  async followUser(userId: string): Promise<ApiResponse<null>> {
    return this.request<null>(`/user/${userId}/follow`, {
      method: 'POST',
    });
  }

  async unfollowUser(userId: string): Promise<ApiResponse<null>> {
    return this.request<null>(`/user/${userId}/unfollow`, {
      method: 'POST',
    });
  }

  // Audiobooks
  async getAudiobook(bookId: string): Promise<ApiResponse<any>> {
    return this.request<any>(`/audiobooks/${bookId}`);
  }

  async getAudiobookChapters(bookId: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/audiobooks/${bookId}/chapters`);
  }

  async updateAudiobookProgress(bookId: string, progress: {
    chapter: number;
    position: number;
    duration?: number;
  }): Promise<ApiResponse<null>> {
    return this.request<null>(`/audiobooks/${bookId}/progress`, {
      method: 'PUT',
      body: JSON.stringify(progress),
    });
  }

  // Sync
  async syncData(): Promise<ApiResponse<null>> {
    return this.request<null>('/sync', {
      method: 'POST',
    });
  }
}

export const apiClient = new ApiClient();
