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
import { Search, Star, ShoppingCart, TrendingUp } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  price: string;
  rating: number;
  category: string;
  description: string;
  isBestseller?: boolean;
  isNew?: boolean;
}

const categories = ['Tout', 'Roman', 'Science-Fiction', 'Histoire', 'Biographie', 'Philosophie'];

const featuredBooks: Book[] = [
  {
    id: '1',
    title: 'Dune',
    author: 'Frank Herbert',
    coverUrl: 'https://images.pexels.com/photos/1666779/pexels-photo-1666779.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    price: '12,99 €',
    rating: 4.8,
    category: 'Science-Fiction',
    description: 'Un chef-d\'œuvre de la science-fiction qui vous transporte sur la planète Arrakis.',
    isBestseller: true,
  },
  {
    id: '2',
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    coverUrl: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    price: '15,99 €',
    rating: 4.7,
    category: 'Histoire',
    description: 'Une brève histoire de l\'humanité qui révolutionne notre compréhension du monde.',
    isNew: true,
  },
  {
    id: '3',
    title: 'L\'Art de la guerre',
    author: 'Sun Tzu',
    coverUrl: 'https://images.pexels.com/photos/1261728/pexels-photo-1261728.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    price: '8,99 €',
    rating: 4.6,
    category: 'Philosophie',
    description: 'Un traité millénaire sur la stratégie et la tactique militaire.',
  },
];

const newReleases: Book[] = [
  {
    id: '4',
    title: 'Klara et le Soleil',
    author: 'Kazuo Ishiguro',
    coverUrl: 'https://images.pexels.com/photos/1370295/pexels-photo-1370295.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    price: '18,99 €',
    rating: 4.5,
    category: 'Roman',
    description: 'Une histoire touchante racontée du point de vue d\'une amie artificielle.',
    isNew: true,
  },
  {
    id: '5',
    title: 'Devenir',
    author: 'Michelle Obama',
    coverUrl: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
    price: '16,99 €',
    rating: 4.9,
    category: 'Biographie',
    description: 'Les mémoires inspirants de l\'ancienne Première Dame des États-Unis.',
  },
];

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tout');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Explorer</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#8E8E93" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher des livres, auteurs..."
            placeholderTextColor="#8E8E93"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Categories */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryButton,
                  selectedCategory === category && styles.activeCategoryButton,
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category && styles.activeCategoryText,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Books */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Livres recommandés</Text>
            <TrendingUp size={20} color="#007AFF" />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {featuredBooks.map((book) => (
              <TouchableOpacity key={book.id} style={styles.featuredBookCard}>
                <View style={styles.bookImageContainer}>
                  <Image source={{ uri: book.coverUrl }} style={styles.featuredBookCover} />
                  {book.isBestseller && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>Best-seller</Text>
                    </View>
                  )}
                  {book.isNew && (
                    <View style={[styles.badge, styles.newBadge]}>
                      <Text style={styles.badgeText}>Nouveau</Text>
                    </View>
                  )}
                </View>
                <View style={styles.featuredBookInfo}>
                  <Text style={styles.featuredBookTitle} numberOfLines={2}>
                    {book.title}
                  </Text>
                  <Text style={styles.featuredBookAuthor} numberOfLines={1}>
                    {book.author}
                  </Text>
                  <Text style={styles.bookDescription} numberOfLines={2}>
                    {book.description}
                  </Text>
                  <View style={styles.ratingContainer}>
                    <Star size={14} color="#FFD700" fill="#FFD700" />
                    <Text style={styles.ratingText}>{book.rating}</Text>
                    <Text style={styles.categoryTag}>{book.category}</Text>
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
            ))}
          </ScrollView>
        </View>

        {/* New Releases */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nouveautés</Text>
          <View style={styles.booksGrid}>
            {newReleases.map((book) => (
              <TouchableOpacity key={book.id} style={styles.bookCard}>
                <View style={styles.bookImageContainer}>
                  <Image source={{ uri: book.coverUrl }} style={styles.bookCover} />
                  {book.isNew && (
                    <View style={[styles.badge, styles.newBadge, styles.smallBadge]}>
                      <Text style={[styles.badgeText, styles.smallBadgeText]}>Nouveau</Text>
                    </View>
                  )}
                </View>
                <View style={styles.bookInfo}>
                  <Text style={styles.bookTitle} numberOfLines={2}>
                    {book.title}
                  </Text>
                  <Text style={styles.bookAuthor} numberOfLines={1}>
                    {book.author}
                  </Text>
                  <View style={styles.ratingPriceContainer}>
                    <View style={styles.miniRatingContainer}>
                      <Star size={12} color="#FFD700" fill="#FFD700" />
                      <Text style={styles.miniRatingText}>{book.rating}</Text>
                    </View>
                    <Text style={styles.miniPrice}>{book.price}</Text>
                  </View>
                  <TouchableOpacity style={styles.miniBuyButton}>
                    <Text style={styles.miniBuyButtonText}>Acheter</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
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
  content: {
    flex: 1,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
  },
  categoriesScroll: {
    paddingLeft: 20,
  },
  categoryButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
  },
  activeCategoryButton: {
    backgroundColor: '#007AFF',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },
  activeCategoryText: {
    color: '#FFFFFF',
  },
  horizontalScroll: {
    paddingLeft: 20,
  },
  featuredBookCard: {
    width: 320,
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 20,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  bookImageContainer: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  featuredBookCover: {
    width: 80,
    height: 120,
    borderRadius: 8,
    marginBottom: 16,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  newBadge: {
    backgroundColor: '#32D74B',
  },
  smallBadge: {
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  smallBadgeText: {
    fontSize: 8,
  },
  featuredBookInfo: {
    flex: 1,
  },
  featuredBookTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
    lineHeight: 22,
  },
  featuredBookAuthor: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  bookDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 18,
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
    marginLeft: 4,
    marginRight: 12,
  },
  categoryTag: {
    fontSize: 12,
    color: '#007AFF',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  buyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  booksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  bookCard: {
    width: (width - 60) / 2,
    marginBottom: 24,
  },
  bookCover: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 8,
  },
  bookInfo: {
    paddingHorizontal: 4,
  },
  bookTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
    lineHeight: 18,
  },
  bookAuthor: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 8,
  },
  ratingPriceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  miniRatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniRatingText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#000000',
    marginLeft: 2,
  },
  miniPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  miniBuyButton: {
    backgroundColor: '#007AFF',
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
  },
  miniBuyButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});