import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Dimensions, RefreshControl } from 'react-native';
import { Text, useTheme, Searchbar, Chip, ActivityIndicator, Button } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Book } from '../../types';
import { useBook } from '../../contexts/BookContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.6;

const genres = [
  'Tous',
  'Roman',
  'Science-Fiction',
  'Fantastique',
  'Policier',
  'Thriller',
  'Romance',
  'Biographie',
  'Histoire',
  'Développement personnel',
  'Science',
  'Jeunesse',
  'Bandes dessinées',
  'Poésie',
  'Théâtre',
];

const DiscoverScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { discoverBooks, loading, refreshDiscover } = useBook();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Tous');
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshDiscover();
    setRefreshing(false);
  }, [refreshDiscover]);

  const filteredBooks = discoverBooks.filter(book => {
    const matchesSearch = searchQuery === '' || 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesGenre = selectedGenre === 'Tous' || 
      (book.genres && book.genres.includes(selectedGenre));
    
    return matchesSearch && matchesGenre;
  });

  const renderBookItem = ({ item }: { item: Book }) => (
    <View style={[styles.bookCard, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.bookCover}>
        <MaterialIcons name="book" size={48} color={theme.colors.primary} />
      </View>
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>{item.author}</Text>
        <View style={styles.genresContainer}>
          {item.genres?.slice(0, 2).map((genre, index) => (
            <Chip 
              key={index} 
              mode="outlined"
              style={styles.genreChip}
              textStyle={styles.genreText}
            >
              {genre}
            </Chip>
          ))}
        </View>
        <View style={styles.bookFooter}>
          <View style={styles.ratingContainer}>
            <MaterialIcons name="star" size={16} color={theme.colors.warning} />
            <Text style={styles.rating}>{item.rating?.toFixed(1) || '4.5'}</Text>
          </View>
          <Button 
            mode="contained" 
            compact
            style={styles.viewButton}
            labelStyle={styles.viewButtonLabel}
            onPress={() => navigation.navigate('BookDetail', { bookId: item.id })}
          >
            Voir
          </Button>
        </View>
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Searchbar
        placeholder="Rechercher des livres..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
        iconColor={theme.colors.primary}
        placeholderTextColor={theme.colors.onSurfaceDisabled}
      />

      <View style={styles.genresRow}>
        <FlatList
          horizontal
          data={genres}
          renderItem={({ item }) => (
            <Chip
              mode={selectedGenre === item ? 'flat' : 'outlined'}
              selected={selectedGenre === item}
              onPress={() => setSelectedGenre(item)}
              style={[
                styles.genreChip,
                selectedGenre === item && { backgroundColor: theme.colors.primaryContainer }
              ]}
              textStyle={[
                styles.genreText,
                selectedGenre === item && { color: theme.colors.onPrimaryContainer }
              ]}
            >
              {item}
            </Chip>
          )}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.genresList}
        />
      </View>

      <View style={styles.resultsHeader}>
        <Text style={styles.sectionTitle}>
          {selectedGenre === 'Tous' 
            ? 'Livres populaires' 
            : `${selectedGenre} : ${filteredBooks.length} livre${filteredBooks.length !== 1 ? 's' : ''}`}
        </Text>
        <Button 
          mode="text" 
          compact
          onPress={() => {
            // Navigate to advanced search
          }}
        >
          Recherche avancée
        </Button>
      </View>

      <FlatList
        data={filteredBooks}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.booksList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons 
              name="search-off" 
              size={64} 
              color={theme.colors.placeholder} 
            />
            <Text style={styles.emptyText}>
              Aucun livre trouvé
            </Text>
            <Text style={styles.emptySubtext}>
              Essayez de modifier vos critères de recherche
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
      />

      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>Parcourir par catégorie</Text>
        <View style={styles.categoriesGrid}>
          {genres.filter(g => g !== 'Tous').slice(0, 8).map((genre) => (
            <Button
              key={genre}
              mode="outlined"
              style={styles.categoryButton}
              labelStyle={styles.categoryButtonLabel}
              onPress={() => setSelectedGenre(genre)}
            >
              {genre}
            </Button>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBar: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  genresRow: {
    paddingVertical: 8,
  },
  genresList: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  genreChip: {
    marginRight: 8,
    height: 32,
    justifyContent: 'center',
  },
  genreText: {
    fontSize: 12,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  booksList: {
    paddingLeft: 16,
    paddingBottom: 16,
  },
  bookCard: {
    width: CARD_WIDTH,
    marginRight: 16,
    borderRadius: 8,
    padding: 12,
    elevation: 2,
  },
  bookCover: {
    width: '100%',
    height: 160,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  bookInfo: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    minHeight: 44,
  },
  bookAuthor: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  genresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  bookFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    marginLeft: 4,
    fontSize: 14,
  },
  viewButton: {
    borderRadius: 16,
    height: 32,
  },
  viewButtonLabel: {
    fontSize: 12,
    paddingHorizontal: 12,
    marginVertical: 0,
  },
  emptyContainer: {
    width: CARD_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  categoriesSection: {
    padding: 16,
    paddingTop: 0,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  categoryButton: {
    width: '48%',
    marginBottom: 12,
    height: 48,
    justifyContent: 'center',
  },
  categoryButtonLabel: {
    fontSize: 13,
  },
});

export default DiscoverScreen;
