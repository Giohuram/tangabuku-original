import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Dimensions } from 'react-native';
import { Text, useTheme, Button, Card, Title, Paragraph, ActivityIndicator } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Book } from '../../types';
import { useBook } from '../../contexts/BookContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.45;
const CARD_HEIGHT = 280;

const HomeScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { featuredBooks, loading, refreshBooks } = useBook();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshBooks();
    setRefreshing(false);
  };

  const renderBookItem = ({ item }: { item: Book }) => (
    <Card 
      style={styles.card}
      onPress={() => navigation.navigate('BookDetail', { bookId: item.id })}
    >
      <Card.Cover 
        source={{ uri: item.coverImage }} 
        style={styles.coverImage}
        resizeMode="cover"
      />
      <Card.Content style={styles.cardContent}>
        <Title style={styles.title} numberOfLines={1}>{item.title}</Title>
        <Paragraph style={styles.author} numberOfLines={1}>
          {item.author}
        </Paragraph>
        <View style={styles.ratingContainer}>
          <MaterialIcons name="star" size={16} color={theme.colors.warning} />
          <Text style={styles.rating}>{item.rating?.toFixed(1) || '4.5'}</Text>
          <Text style={styles.price}>{item.price ? `$${item.price.toFixed(2)}` : 'Gratuit'}</Text>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Découvrez nos livres</Text>
        <Button 
          mode="text" 
          onPress={() => navigation.navigate('Search')}
          icon="magnify"
        >
          Rechercher
        </Button>
      </View>

      <FlatList
        data={featuredBooks}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="menu-book" size={64} color={theme.colors.placeholder} />
            <Text style={styles.emptyText}>Aucun livre trouvé</Text>
            <Button 
              mode="contained" 
              onPress={handleRefresh}
              style={styles.retryButton}
            >
              Réessayer
            </Button>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 8,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    margin: 4,
    elevation: 2,
  },
  coverImage: {
    height: CARD_HEIGHT * 0.7,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  cardContent: {
    padding: 8,
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  author: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 'auto',
  },
  rating: {
    fontSize: 12,
    marginLeft: 4,
    marginRight: 8,
  },
  price: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6200ee',
    marginLeft: 'auto',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  retryButton: {
    width: '60%',
  },
});

export default HomeScreen;
