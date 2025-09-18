import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Dimensions, TouchableOpacity } from 'react-native';
import { Text, useTheme, Searchbar, Menu, Button, ActivityIndicator } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Book } from '../../types';
import { useBook } from '../../contexts/BookContext';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.9;

const LibraryScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { libraryBooks, loading, refreshLibrary } = useBook();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [sortMenuVisible, setSortMenuVisible] = useState(false);
  const [sortBy, setSortBy] = useState('recent');
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);

  useEffect(() => {
    let filtered = [...libraryBooks];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        book => 
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query)
      );
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'author':
          return a.author.localeCompare(b.author);
        case 'recent':
          return (b.lastReadAt || 0) - (a.lastReadAt || 0);
        default:
          return 0;
      }
    });
    
    setFilteredBooks(filtered);
  }, [libraryBooks, searchQuery, sortBy]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshLibrary();
    setRefreshing(false);
  };

  const renderBookItem = ({ item }: { item: Book }) => (
    <TouchableOpacity
      style={[styles.bookItem, { backgroundColor: theme.colors.surface }]}
      onPress={() => navigation.navigate('Reading', { bookId: item.id })}
    >
      <View style={styles.bookCover}>
        <MaterialIcons name="book" size={40} color={theme.colors.primary} />
        {item.progress && item.progress > 0 && (
          <View style={styles.progressBarContainer}>
            <View 
              style={[
                styles.progressBar, 
                { 
                  width: `${Math.min(100, Math.max(5, item.progress * 100))}%`,
                  backgroundColor: theme.colors.primary,
                }
              ]} 
            />
          </View>
        )}
      </View>
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>{item.author}</Text>
        <View style={styles.bookMeta}>
          {item.lastReadAt && (
            <Text style={styles.lastRead}>
              Dernière lecture: {new Date(item.lastReadAt).toLocaleDateString()}
            </Text>
          )}
          {item.progress && item.progress > 0 && (
            <Text style={styles.progressText}>
              {Math.round(item.progress * 100)}% lu
            </Text>
          )}
        </View>
      </View>
      <MaterialIcons 
        name="chevron-right" 
        size={24} 
        color={theme.colors.text} 
        style={styles.chevron}
      />
    </TouchableOpacity>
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
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          Bonjour{user?.name ? `, ${user.name}` : ''} 👋
        </Text>
        <Text style={styles.subtitle}>Votre bibliothèque personnelle</Text>
        
        <Searchbar
          placeholder="Rechercher dans votre bibliothèque"
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          iconColor={theme.colors.primary}
          placeholderTextColor={theme.colors.onSurfaceDisabled}
        />
        
        <View style={styles.filterRow}>
          <Text style={styles.sectionTitle}>
            {filteredBooks.length} livre{filteredBooks.length !== 1 ? 's' : ''}
          </Text>
          
          <Menu
            visible={sortMenuVisible}
            onDismiss={() => setSortMenuVisible(false)}
            anchor={
              <Button 
                onPress={() => setSortMenuVisible(true)}
                mode="outlined"
                icon="sort"
                style={styles.sortButton}
                contentStyle={{ flexDirection: 'row-reverse' }}
              >
                {{
                  recent: 'Récents',
                  title: 'Titre',
                  author: 'Auteur',
                }[sortBy]}
              </Button>
            }
          >
            <Menu.Item 
              onPress={() => {
                setSortBy('recent');
                setSortMenuVisible(false);
              }} 
              title="Récents"
            />
            <Menu.Item 
              onPress={() => {
                setSortBy('title');
                setSortMenuVisible(false);
              }} 
              title="Titre"
            />
            <Menu.Item 
              onPress={() => {
                setSortBy('author');
                setSortMenuVisible(false);
              }} 
              title="Auteur"
            />
          </Menu>
        </View>
      </View>

      <FlatList
        data={filteredBooks}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons 
              name="menu-book" 
              size={64} 
              color={theme.colors.placeholder} 
            />
            <Text style={styles.emptyText}>
              {searchQuery 
                ? 'Aucun résultat pour votre recherche' 
                : 'Votre bibliothèque est vide'}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery 
                ? 'Essayez avec d\'autres termes de recherche' 
                : 'Parcourez notre catalogue pour trouver votre prochaine lecture'}
            </Text>
            {!searchQuery && (
              <Button 
                mode="contained" 
                onPress={() => navigation.navigate('Discover')}
                style={styles.discoverButton}
                icon="compass"
              >
                Découvrir des livres
              </Button>
            )}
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
  header: {
    padding: 16,
    paddingBottom: 8,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  searchBar: {
    marginBottom: 16,
    elevation: 2,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  sortButton: {
    borderRadius: 20,
  },
  listContent: {
    padding: 8,
    paddingTop: 0,
    paddingBottom: 24,
  },
  bookItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    elevation: 1,
  },
  bookCover: {
    width: 50,
    height: 70,
    borderRadius: 4,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    overflow: 'hidden',
  },
  progressBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#e0e0e0',
  },
  progressBar: {
    height: '100%',
  },
  bookInfo: {
    flex: 1,
    marginRight: 8,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  bookAuthor: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  bookMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastRead: {
    fontSize: 12,
    color: '#888',
    marginRight: 8,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6200ee',
  },
  chevron: {
    opacity: 0.5,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    marginTop: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  discoverButton: {
    width: '80%',
  },
});

export default LibraryScreen;
