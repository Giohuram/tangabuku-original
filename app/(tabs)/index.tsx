import React, { useState, useEffect } from 'react';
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
  ActivityIndicator,
  RefreshControl,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Star, ShoppingCart, TrendingUp, BookOpen, Heart, Filter } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Book, BookCategory } from '../../types';
import { getBooks, getFeaturedBooks, getBooksByGenre, getBookCategories } from '../../services/bookService';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.4;
const CARD_MARGIN = 10;

export default function HomeScreen() {
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<BookCategory[]>([]);
  const [selectedGenre, setSelectedGenre] = useState('Tous');
  const [genreBooks, setGenreBooks] = useState<Record<string, Book[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  // Load data from Sombabuku backend
  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch featured books from backend
      const featured = await getFeaturedBooks(5);
      setFeaturedBooks(featured);
      
      // Fetch categories from backend
      const cats = await getBookCategories();
      setCategories([{ id: 'all', name: 'Tous', description: '', slug: 'tous' }, ...cats]);
      
      // Load books for the selected genre
      if (selectedGenre !== 'Tous') {
        const books = await getBooksByGenre(selectedGenre, 10);
        setGenreBooks(prev => ({ ...prev, [selectedGenre]: books }));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/auth/login');
      return;
    }
    loadData();
  }, [isAuthenticated]);

  // Load genre books when genre changes
  useEffect(() => {
    if (selectedGenre !== 'Tous' && !genreBooks[selectedGenre]) {
      const loadGenreBooks = async () => {
        try {
          const books = await getBooksByGenre(selectedGenre, 10);
          setGenreBooks(prev => ({ ...prev, [selectedGenre]: books }));
        } catch (error) {
          console.error('Error loading genre books:', error);
        }
      };
      loadGenreBooks();
    }
  }, [selectedGenre]);

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  const filteredBooks = featuredBooks.filter((book: Book) => {
    const matchesSearch = book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.author?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const openBookDetail = (book: Book) => {
    router.push({
      pathname: '/book-detail',
      params: { 
        bookId: book.id, 
        title: book.title, 
        author: book.author,
        price: book.price,
        rating: book.rating?.toString() || '0',
        coverImage: book.coverImage || ''
      }
    });
  };

  const renderBookCard = ({ item: book }: { item: Book }) => (
    <TouchableOpacity 
      style={styles.bookCard} 
      onPress={() => openBookDetail(book)}
    >
      <Image 
        source={{ uri: book.coverImage || 'https://via.placeholder.com/150x200' }} 
        style={styles.bookCover} 
        resizeMode="cover"
      />
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>{book.author}</Text>
        <View style={styles.ratingContainer}>
          <Star size={14} color="#FFD700" fill="#FFD700" />
          <Text style={styles.ratingText}>{book.rating || 0}</Text>
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>{book.price}</Text>
          <TouchableOpacity style={styles.buyButton}>
            <ShoppingCart size={16} color="#FFFFFF" />
            <Text style={styles.buyButtonText}>Acheter</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderGenreTab = (category: BookCategory) => (
    <TouchableOpacity
      key={category.id}
      style={[
        styles.genreTab,
        selectedGenre === category.name && styles.selectedGenreTab
      ]}
      onPress={() => setSelectedGenre(category.name)}
    >
      <Text style={[
        styles.genreText,
        selectedGenre === category.name && styles.selectedGenreText
      ]}>
        {category.name}
      </Text>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Chargement des livres...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tanga Buku</Text>
        <TouchableOpacity style={styles.profileButton}>
          <Heart size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher des livres..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        <TouchableOpacity style={styles.filterButton}>
          <Filter size={20} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
      >
        {/* Featured Books Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Livres en vedette</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Voir tout</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={filteredBooks}
            renderItem={renderBookCard}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          />
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Catégories</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.genreContainer}
          >
            {categories.map(renderGenreTab)}
          </ScrollView>
        </View>

        {/* Genre Books */}
        {selectedGenre !== 'Tous' && genreBooks[selectedGenre] && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{selectedGenre}</Text>
            <FlatList
              data={genreBooks[selectedGenre]}
              renderItem={renderBookCard}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  profileButton: {
    padding: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#F8F8F8',
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  filterButton: {
    padding: 5,
  },
  content: {
    flex: 1,
  },
  section: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAllText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  horizontalList: {
    paddingHorizontal: 15,
  },
  bookCard: {
    width: CARD_WIDTH,
    marginHorizontal: CARD_MARGIN / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  bookCover: {
    width: '100%',
    height: 180,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  bookInfo: {
    padding: 12,
  },
  bookTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  buyButtonText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '500',
    marginLeft: 4,
  },
  genreContainer: {
    paddingHorizontal: 20,
  },
  genreTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 10,
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
  },
  selectedGenreTab: {
    backgroundColor: '#007AFF',
  },
  genreText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  selectedGenreText: {
    color: '#FFFFFF',
  },
});
