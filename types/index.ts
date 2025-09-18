export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  joinedDate: string;
  readingGoals?: number;
  booksRead?: number;
  booksOwned?: number;
  readingStreak?: number;
  favoriteGenre?: string;
  totalReadingTime?: string;
  averageRating?: number;
  followingCount?: number;
  followersCount?: number;
  isFollowing?: boolean;
}

export interface BookCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  bookCount?: number;
  coverImage?: string;
  parentId?: string | null;
  order?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  coverImage: string;
  genre: string[];
  categoryIds?: string[];
  categories?: BookCategory[];
  language: string;
  pageCount?: number;
  publishDate?: string;
  publisher?: string;
  isbn?: string;
  rating?: number;
  averageRating?: number;
  reviewCount?: number;
  price?: number;
  isFree?: boolean;
  isFeatured?: boolean;
  isNewRelease?: boolean;
  isBestSeller?: boolean;
  isPurchased?: boolean;
  isDownloaded?: boolean;
  isInLibrary?: boolean;
  downloadProgress?: number;
  hasAudiobook?: boolean;
  audiobookDuration?: number;
  readingProgress?: number;
  currentPage?: number;
  totalPages?: number;
  lastRead?: string;
  isFavorite?: boolean;
  fileSize?: number;
  fileFormat?: 'epub' | 'pdf';
  sampleUrl?: string;
  purchaseUrl?: string;
  createdAt?: string;
  updatedAt?: string;
  lastSyncedAt?: string;
}

export interface ReadingPlan {
  id: string;
  title: string;
  description: string;
  targetBookCount: number;
  targetCompletionDate: string;
  startDate: string;
  books: string[]; // Book IDs
  completedBooks: string[]; // Book IDs
  progress: number;
  isActive: boolean;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  title: string;
  content: string;
  bookId?: string;
  bookTitle?: string;
  likes: number;
  comments: number;
  isPublic: boolean;
  isLiked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Bookmark {
  id: string;
  bookId: string;
  page: number;
  content: string;
  note?: string;
  createdAt: string;
}

export interface Highlight {
  id: string;
  bookId: string;
  page: number;
  content: string;
  color: string;
  note?: string;
  createdAt: string;
}

export interface Note {
  id: string;
  bookId: string;
  page: number;
  title?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReadingProgress {
  bookId: string;
  currentPage: number;
  totalPages?: number;
  percentage: number;
  lastRead: string;
  bookmarks: Bookmark[];
  highlights: Highlight[];
  notes: Note[];
}

export interface AudiobookChapter {
  id: string;
  title: string;
  duration: number;
  startTime: number;
}

export interface AudiobookProgress {
  bookId: string;
  currentChapter: number;
  position: number;
  duration?: number;
  isPlaying: boolean;
  playbackSpeed: number;
  volume: number;
}

export interface SyncSettings {
  autoSync: boolean;
  syncOnWifiOnly: boolean;
  syncBookmarks: boolean;
  syncHighlights: boolean;
  syncNotes: boolean;
  syncReadingProgress: boolean;
  lastSync?: string;
}

export interface DownloadSettings {
  autoDownload: boolean;
  downloadOnWifiOnly: boolean;
  storageLimit?: number;
  deleteAfterRead: boolean;
}

export interface ReadingPreferences {
  fontSize: number;
  fontFamily: string;
  theme: 'light' | 'dark' | 'sepia';
  lineHeight: number;
  margin: number;
  textAlign: 'left' | 'justify' | 'center';
  autoScroll: boolean;
  scrollSpeed: number;
}
