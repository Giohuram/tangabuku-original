import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { 
  ArrowLeft, 
  Star, 
  ShoppingCart, 
  Heart, 
  Share2, 
  BookOpen, 
  Headphones,
  Download,
  Play,
  MessageCircle,
  Users
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface Review {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  date: string;
}

const sampleReviews: Review[] = [
  {
    id: '1',
    userName: 'Pierre Martin',
    userAvatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=100',
    rating: 5,
    comment: 'Un chef-d\'œuvre absolu ! L\'univers créé par Herbert est d\'une richesse incroyable.',
    date: '2024-01-20',
  },
  {
    id: '2',
    userName: 'Sophie Laurent',
    userAvatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100',
    rating: 4,
    comment: 'Excellent livre, même si parfois un peu dense. À recommander !',
    date: '2024-01-18',
  },
];

export default function BookDetail() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  const bookData = {
    id: params.bookId as string,
    title: params.title as string,
    author: params.author as string,
    price: params.price as string,
    rating: parseFloat(params.rating as string) || 4.5,
    description: params.description as string,
    coverUrl: params.coverUrl as string,
    genre: 'Science-Fiction',
    pages: 688,
    language: 'Français',
    publisher: 'Éditions Pocket',
    publishDate: '2021-03-15',
    isbn: '978-2-266-31847-2',
    fileSize: '4.2 MB',
    hasAudio: true,
    audioLength: '21h 2m',
    narrator: 'Jean-Claude Dreyfus',
    reviewCount: 1247,
    averageRating: 4.7,
  };

  const handlePurchase = () => {
    Alert.alert(
      'Acheter ce livre',
      `Voulez-vous acheter "${bookData.title}" pour ${bookData.price} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Acheter', 
          onPress: () => {
            Alert.alert('Achat confirmé', 'Le livre a été ajouté à votre bibliothèque !');
            // In real app, process payment and add to library
          }
        }
      ]
    );
  };

  const handleReadSample = () => {
    router.push({
      pathname: '/reader',
      params: { 
        bookId: bookData.id, 
        title: bookData.title, 
        author: bookData.author,
        isSample: 'true'
      }
    });
  };

  const handlePlayAudioSample = () => {
    router.push({
      pathname: '/audiobook-player',
      params: { 
        bookId: bookData.id, 
        title: bookData.title, 
        author: bookData.author,
        isSample: 'true'
      }
    });
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          size={16}
          color="#FFD700"
          fill={i <= rating ? "#FFD700" : "none"}
        />
      );
    }
    return stars;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.headerButton} 
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#000000" />
        </TouchableOpacity>
        
        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setIsFavorite(!isFavorite)}
          >
            <Heart 
              size={24} 
              color={isFavorite ? '#FF3B30' : '#000000'}
              fill={isFavorite ? '#FF3B30' : 'none'}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton}>
            <Share2 size={24} color="#000000" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Book Info Section */}
        <View style={styles.bookSection}>
          <View style={styles.bookHeader}>
            <Image source={{ uri: bookData.coverUrl }} style={styles.bookCover} />
            <View style={styles.bookInfo}>
              <Text style={styles.bookTitle}>{bookData.title}</Text>
              <Text style={styles.bookAuthor}>Par {bookData.author}</Text>
              <Text style={styles.bookGenre}>{bookData.genre}</Text>
              
              <View style={styles.ratingSection}>
                <View style={styles.starsContainer}>
                  {renderStars(Math.floor(bookData.averageRating))}
                </View>
                <Text style={styles.ratingText}>{bookData.averageRating}</Text>
                <Text style={styles.reviewCount}>({bookData.reviewCount} avis)</Text>
              </View>

              <Text style={styles.price}>{bookData.price}</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.primaryButton} onPress={handlePurchase}>
              <ShoppingCart size={20} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Acheter</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.secondaryButton} onPress={handleReadSample}>
              <BookOpen size={20} color="#007AFF" />
              <Text style={styles.secondaryButtonText}>Extrait</Text>
            </TouchableOpacity>
            
            {bookData.hasAudio && (
              <TouchableOpacity style={styles.secondaryButton} onPress={handlePlayAudioSample}>
                <Headphones size={20} color="#007AFF" />
                <Text style={styles.secondaryButtonText}>Audio</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'description' && styles.activeTab]}
            onPress={() => setActiveTab('description')}
          >
            <Text style={[styles.tabText, activeTab === 'description' && styles.activeTabText]}>
              Description
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'details' && styles.activeTab]}
            onPress={() => setActiveTab('details')}
          >
            <Text style={[styles.tabText, activeTab === 'details' && styles.activeTabText]}>
              Détails
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'reviews' && styles.activeTab]}
            onPress={() => setActiveTab('reviews')}
          >
            <Text style={[styles.tabText, activeTab === 'reviews' && styles.activeTabText]}>
              Avis
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {activeTab === 'description' && (
            <View style={styles.descriptionSection}>
              <Text style={styles.descriptionText}>{bookData.description}</Text>
              
              {bookData.hasAudio && (
                <View style={styles.audioInfo}>
                  <View style={styles.audioHeader}>
                    <Headphones size={20} color="#007AFF" />
                    <Text style={styles.audioTitle}>Version audio disponible</Text>
                  </View>
                  <Text style={styles.audioDetails}>
                    Durée: {bookData.audioLength} • Narrateur: {bookData.narrator}
                  </Text>
                </View>
              )}
            </View>
          )}

          {activeTab === 'details' && (
            <View style={styles.detailsSection}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Pages</Text>
                <Text style={styles.detailValue}>{bookData.pages}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Langue</Text>
                <Text style={styles.detailValue}>{bookData.language}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Éditeur</Text>
                <Text style={styles.detailValue}>{bookData.publisher}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Date de publication</Text>
                <Text style={styles.detailValue}>
                  {new Date(bookData.publishDate).toLocaleDateString('fr-FR')}
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>ISBN</Text>
                <Text style={styles.detailValue}>{bookData.isbn}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Taille du fichier</Text>
                <Text style={styles.detailValue}>{bookData.fileSize}</Text>
              </View>
            </View>
          )}

          {activeTab === 'reviews' && (
            <View style={styles.reviewsSection}>
              <View style={styles.reviewsHeader}>
                <Text style={styles.reviewsTitle}>Avis des lecteurs</Text>
                <TouchableOpacity style={styles.writeReviewButton}>
                  <Text style={styles.writeReviewText}>Écrire un avis</Text>
                </TouchableOpacity>
              </View>
              
              {sampleReviews.map((review) => (
                <View key={review.id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <Image source={{ uri: review.userAvatar }} style={styles.reviewerAvatar} />
                    <View style={styles.reviewerInfo}>
                      <Text style={styles.reviewerName}>{review.userName}</Text>
                      <View style={styles.reviewRating}>
                        {renderStars(review.rating)}
                        <Text style={styles.reviewDate}>
                          {new Date(review.date).toLocaleDateString('fr-FR')}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                </View>
              ))}
            </View>
          )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  headerButton: {
    padding: 8,
  },
  headerActions: {
    flexDirection: 'row',
  },
  content: {
    flex: 1,
  },
  
  // Book Section
  bookSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  bookHeader: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  bookCover: {
    width: 120,
    height: 180,
    borderRadius: 12,
    marginRight: 20,
  },
  bookInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  bookTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
    lineHeight: 28,
  },
  bookAuthor: {
    fontSize: 18,
    color: '#8E8E93',
    marginBottom: 4,
  },
  bookGenre: {
    fontSize: 14,
    color: '#007AFF',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: 8,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginRight: 4,
  },
  reviewCount: {
    fontSize: 14,
    color: '#8E8E93',
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  
  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 4,
  },
  
  // Tabs
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#007AFF',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#8E8E93',
  },
  activeTabText: {
    color: '#007AFF',
  },
  
  // Tab Content
  tabContent: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  
  // Description
  descriptionSection: {
    gap: 20,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333333',
  },
  audioInfo: {
    backgroundColor: '#F0F8FF',
    borderRadius: 12,
    padding: 16,
  },
  audioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  audioTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 8,
  },
  audioDetails: {
    fontSize: 14,
    color: '#666666',
  },
  
  // Details
  detailsSection: {
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F2F2F7',
  },
  detailLabel: {
    fontSize: 16,
    color: '#8E8E93',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
  },
  
  // Reviews
  reviewsSection: {
    gap: 20,
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
  },
  writeReviewButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  writeReviewText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  reviewCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  reviewHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  reviewerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  reviewerInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  reviewRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewDate: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 8,
  },
  reviewComment: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333333',
  },
});