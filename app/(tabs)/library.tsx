import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  StatusBar,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, BookOpen, Download, MoveHorizontal as MoreHorizontal, Headphones, Grid2x2 as Grid, List } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { BookCard } from '@/components/BookCard';

const { width } = Dimensions.get('window');

interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  progress: number;
  isDownloaded: boolean;
  lastRead: string;
  hasAudio?: boolean;
  isAudiobook?: boolean;
  purchaseDate: string;
  fileSize: string;
}

const userBooks: Book[] = [
  {
    id: '1',
    title: 'Le Petit Prince',
    author: 'Antoine de Saint-Exupéry',
    coverUrl: 'https://images.pexels.com/photos/1261427/pexels-photo-1261427.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    progress: 65,
    isDownloaded: true,
    lastRead: 'Il y a 2 heures',
    hasAudio: true,
    purchaseDate: '2024-01-15',
    fileSize: '2.4 MB',
  },
  {
    id: '2',
    title: 'L\'Étranger',
    author: 'Albert Camus',
    coverUrl: 'https://images.pexels.com/photos/1130980/pexels-photo-1130980.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    progress: 23,
    isDownloaded: true,
    lastRead: 'Hier',
    hasAudio: false,
    purchaseDate: '2024-01-10',
    fileSize: '1.8 MB',
  },
  {
    id: '3',
    title: 'Les Misérables',
    author: 'Victor Hugo',
    coverUrl: 'https://images.pexels.com/photos/159866/books-book-pages-read-159866.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    progress: 89,
    isDownloaded: false,
    lastRead: 'Il y a 3 jours',
    hasAudio: true,
    purchaseDate: '2024-01-05',
    fileSize: '5.2 MB',
  },
  {
    id: '4',
    title: 'Madame Bovary',
    author: 'Gustave Flaubert',
    coverUrl: 'https://images.pexels.com/photos/1853542/pexels-photo-1853542.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    progress: 0,
    isDownloaded: true,
    lastRead: 'Jamais lu',
    isAudiobook: true,
    purchaseDate: '2024-01-20',
    fileSize: '45.6 MB',
  },
  {
    id: '5',
    title: 'Le Rouge et le Noir',
    author: 'Stendhal',
    coverUrl: 'https://images.pexels.com/photos/1112048/pexels-photo-1112048.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    progress: 45,
    isDownloaded: true,
    lastRead: 'Il y a 1 semaine',
    hasAudio: true,
    purchaseDate: '2023-12-28',
    fileSize: '3.1 MB',
  },
  {
    id: '6',
    title: 'Dune',
    author: 'Frank Herbert',
    coverUrl: 'https://images.pexels.com/photos/1666779/pexels-photo-1666779.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    progress: 78,
    isDownloaded: true,
    lastRead: 'Il y a 4 jours',
    hasAudio: true,
    isAudiobook: false,
    purchaseDate: '2024-01-12',
    fileSize: '4.7 MB',
  },
];

export default function Library() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const router = useRouter();

  const filteredBooks = userBooks.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'recent') {
      return matchesSearch && book.progress > 0;
    } else if (activeTab === 'downloaded') {
      return matchesSearch && book.isDownloaded;
    } else if (activeTab === 'audiobooks') {
      return matchesSearch && (book.hasAudio || book.isAudiobook);
    }
    
    return matchesSearch;
  });

  const recentBooks = userBooks.filter(book => book.progress > 0).slice(0, 3);

  const openBook = (book: Book) => {
    if (book.isAudiobook) {
      router.push({
        pathname: '/audiobook-player',
        params: { bookId: book.id, title: book.title, author: book.author }
      });
    } else {
      router.push({
        pathname: '/reader',
        params: { bookId: book.id, title: book.title, author: book.author }
      });
    }
  };

  const openAudiobook = (book: Book) => {
    router.push({
      pathname: '/audiobook-player',
      params: { bookId: book.id, title: book.title, author: book.author }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Ma Bibliothèque</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.viewButton}
            onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          >
            {viewMode === 'grid' ? (
              <List size={24} color="#007AFF" />
            ) : (
              <Grid size={24} color="#007AFF" />
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.moreButton}>
            <MoreHorizontal size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Library Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <BookOpen size={20} color="#007AFF" />
          <Text style={styles.statNumber}>{userBooks.length}</Text>
          <Text style={styles.statLabel}>Livres</Text>
        </View>
        <View style={styles.statCard}>
          <Download size={20} color="#32D74B" />
          <Text style={styles.statNumber}>{userBooks.filter(b => b.isDownloaded).length}</Text>
          <Text style={styles.statLabel}>Téléchargés</Text>
        </View>
        <View style={styles.statCard}>
          <Headphones size={20} color="#FF9500" />
          <Text style={styles.statNumber}>{userBooks.filter(b => b.hasAudio || b.isAudiobook).length}</Text>
          <Text style={styles.statLabel}>Audio</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#8E8E93" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher dans ma bibliothèque"
            placeholderTextColor="#8E8E93"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.activeTab]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
            Tous
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'recent' && styles.activeTab]}
          onPress={() => setActiveTab('recent')}
        >
          <Text style={[styles.tabText, activeTab === 'recent' && styles.activeTabText]}>
            En cours
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'downloaded' && styles.activeTab]}
          onPress={() => setActiveTab('downloaded')}
        >
          <Text style={[styles.tabText, activeTab === 'downloaded' && styles.activeTabText]}>
            Téléchargés
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'audiobooks' && styles.activeTab]}
          onPress={() => setActiveTab('audiobooks')}
        >
          <Text style={[styles.tabText, activeTab === 'audiobooks' && styles.activeTabText]}>
            Audio
          </Text>
        </TouchableOpacity>
      </View>

      {/* Books Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'all' && recentBooks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Continuer la lecture</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
              {recentBooks.map((book) => (
                <BookCard
                  key={book.id}
                  id={book.id}
                  title={book.title}
                  author={book.author}
                  coverUrl={book.coverUrl}
                  progress={book.progress}
                  isDownloaded={book.isDownloaded}
                  hasAudio={book.hasAudio}
                  isAudiobook={book.isAudiobook}
                  onPress={() => openBook(book)}
                  onAudioPress={() => openAudiobook(book)}
                  variant="featured"
                />
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {activeTab === 'all' && 'Tous mes livres'}
            {activeTab === 'recent' && 'Lectures en cours'}
            {activeTab === 'downloaded' && 'Livres téléchargés'}
            {activeTab === 'audiobooks' && 'Livres audio'}
          </Text>
          
          {viewMode === 'grid' ? (
            <View style={styles.booksGrid}>
              {filteredBooks.map((book) => (
                <BookCard
                  key={book.id}
                  id={book.id}
                  title={book.title}
                  author={book.author}
                  coverUrl={book.coverUrl}
                  progress={book.progress}
                  isDownloaded={book.isDownloaded}
                  hasAudio={book.hasAudio}
                  isAudiobook={book.isAudiobook}
                  onPress={() => openBook(book)}
                  onAudioPress={() => openAudiobook(book)}
                  variant="grid"
                />
              ))}
            </View>
          ) : (
            <View style={styles.booksList}>
              {filteredBooks.map((book) => (
                <BookCard
                  key={book.id}
                  id={book.id}
                  title={book.title}
                  author={book.author}
                  coverUrl={book.coverUrl}
                  progress={book.progress}
                  isDownloaded={book.isDownloaded}
                  hasAudio={book.hasAudio}
                  isAudiobook={book.isAudiobook}
                  onPress={() => openBook(book)}
                  onAudioPress={() => openAudiobook(book)}
                  variant="list"
                />
              ))}
            </View>
          )}
        </View>

        {filteredBooks.length === 0 && (
          <View style={styles.emptyState}>
            <BookOpen size={64} color="#C7C7CC" />
            <Text style={styles.emptyTitle}>Aucun livre trouvé</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery 
                ? 'Essayez de modifier votre recherche'
                : 'Commencez par acheter quelques livres dans l\'onglet Accueil'
              }
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#000000',
  },
  headerButtons: {
    flexDirection: 'row',
  },
  viewButton: {
    padding: 8,
    marginRight: 8,
  },
  moreButton: {
    padding: 8,
  },
  
  // Stats
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginVertical: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
  },
  
  // Search
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
  },
  
  // Tabs
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  
  // Content
  content: {
    flex: 1,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  horizontalScroll: {
    paddingLeft: 20,
  },
  booksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  booksList: {
    paddingHorizontal: 20,
  },
  
  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#C7C7CC',
    textAlign: 'center',
    lineHeight: 22,
  },
});