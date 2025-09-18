import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  TextInput,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageCircle, Users, Heart, Share2, Plus, Search, TrendingUp, Clock } from 'lucide-react-native';

interface Discussion {
  id: string;
  bookTitle: string;
  bookAuthor: string;
  bookCover: string;
  topic: string;
  lastMessage: string;
  lastMessageTime: string;
  participantCount: number;
  messageCount: number;
  isActive: boolean;
  category: 'public' | 'private';
}

interface UserActivity {
  id: string;
  userName: string;
  userAvatar: string;
  action: 'finished' | 'highlighted' | 'recommended';
  bookTitle: string;
  bookCover: string;
  content?: string;
  timeAgo: string;
}

const activeDiscussions: Discussion[] = [
  {
    id: '1',
    bookTitle: 'Dune',
    bookAuthor: 'Frank Herbert',
    bookCover: 'https://images.pexels.com/photos/1666779/pexels-photo-1666779.jpeg?auto=compress&cs=tinysrgb&w=200&h=300',
    topic: 'Analyse des personnages principaux',
    lastMessage: 'Paul Atréides représente-t-il vraiment un héros ?',
    lastMessageTime: 'Il y a 15 min',
    participantCount: 24,
    messageCount: 156,
    isActive: true,
    category: 'public',
  },
  {
    id: '2',
    bookTitle: 'Sapiens',
    bookAuthor: 'Yuval Noah Harari',
    bookCover: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=200&h=300',
    topic: 'Impact de la révolution cognitive',
    lastMessage: 'Fascinant chapitre sur le langage et les mythes...',
    lastMessageTime: 'Il y a 1h',
    participantCount: 18,
    messageCount: 89,
    isActive: true,
    category: 'public',
  },
  {
    id: '3',
    bookTitle: 'L\'Art de la guerre',
    bookAuthor: 'Sun Tzu',
    bookCover: 'https://images.pexels.com/photos/1261728/pexels-photo-1261728.jpeg?auto=compress&cs=tinysrgb&w=200&h=300',
    topic: 'Applications modernes des stratégies',
    lastMessage: 'Ces principes s\'appliquent-ils au business ?',
    lastMessageTime: 'Il y a 3h',
    participantCount: 12,
    messageCount: 67,
    isActive: false,
    category: 'private',
  },
];

const communityActivity: UserActivity[] = [
  {
    id: '1',
    userName: 'Marie Dubois',
    userAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100',
    action: 'highlighted',
    bookTitle: 'Le Petit Prince',
    bookCover: 'https://images.pexels.com/photos/1261427/pexels-photo-1261427.jpeg?auto=compress&cs=tinysrgb&w=100&h=150',
    content: '"On ne voit bien qu\'avec le cœur. L\'essentiel est invisible pour les yeux."',
    timeAgo: 'Il y a 30 min',
  },
  {
    id: '2',
    userName: 'Pierre Martin',
    userAvatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=100',
    action: 'finished',
    bookTitle: 'L\'Étranger',
    bookCover: 'https://images.pexels.com/photos/1130980/pexels-photo-1130980.jpeg?auto=compress&cs=tinysrgb&w=100&h=150',
    timeAgo: 'Il y a 2h',
  },
  {
    id: '3',
    userName: 'Sophie Laurent',
    userAvatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100',
    action: 'recommended',
    bookTitle: 'Sapiens',
    bookCover: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=100&h=150',
    content: 'Un livre qui change la perspective sur l\'humanité !',
    timeAgo: 'Il y a 4h',
  },
];

export default function Community() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('discussions');

  const renderDiscussion = ({ item }: { item: Discussion }) => (
    <TouchableOpacity style={styles.discussionCard}>
      <View style={styles.discussionHeader}>
        <Image source={{ uri: item.bookCover }} style={styles.discussionBookCover} />
        <View style={styles.discussionInfo}>
          <View style={styles.discussionTitleRow}>
            <Text style={styles.discussionBookTitle} numberOfLines={1}>
              {item.bookTitle}
            </Text>
            <View style={[
              styles.categoryBadge,
              item.category === 'private' && styles.privateBadge
            ]}>
              <Text style={[
                styles.categoryText,
                item.category === 'private' && styles.privateCategoryText
              ]}>
                {item.category === 'public' ? 'Public' : 'Privé'}
              </Text>
            </View>
          </View>
          <Text style={styles.discussionAuthor} numberOfLines={1}>
            {item.bookAuthor}
          </Text>
          <Text style={styles.discussionTopic} numberOfLines={1}>
            {item.topic}
          </Text>
        </View>
      </View>
      
      <Text style={styles.lastMessage} numberOfLines={2}>
        {item.lastMessage}
      </Text>
      
      <View style={styles.discussionFooter}>
        <View style={styles.discussionStats}>
          <View style={styles.statItem}>
            <Users size={14} color="#8E8E93" />
            <Text style={styles.statText}>{item.participantCount}</Text>
          </View>
          <View style={styles.statItem}>
            <MessageCircle size={14} color="#8E8E93" />
            <Text style={styles.statText}>{item.messageCount}</Text>
          </View>
        </View>
        <View style={styles.timeContainer}>
          {item.isActive && <View style={styles.activeIndicator} />}
          <Text style={styles.timeText}>{item.lastMessageTime}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderActivity = ({ item }: { item: UserActivity }) => (
    <View style={styles.activityCard}>
      <Image source={{ uri: item.userAvatar }} style={styles.userAvatar} />
      <View style={styles.activityContent}>
        <View style={styles.activityHeader}>
          <Text style={styles.userName}>{item.userName}</Text>
          <Text style={styles.activityTime}>{item.timeAgo}</Text>
        </View>
        
        <View style={styles.activityBody}>
          <Text style={styles.activityText}>
            {item.action === 'finished' && 'a terminé'}
            {item.action === 'highlighted' && 'a surligné dans'}
            {item.action === 'recommended' && 'recommande'}
          </Text>
          <Text style={styles.activityBookTitle}>{item.bookTitle}</Text>
        </View>
        
        {item.content && (
          <View style={styles.activityQuote}>
            <Text style={styles.quoteText}>{item.content}</Text>
          </View>
        )}
        
        <View style={styles.activityFooter}>
          <Image source={{ uri: item.bookCover }} style={styles.activityBookCover} />
          <View style={styles.activityActions}>
            <TouchableOpacity style={styles.actionButton}>
              <Heart size={16} color="#8E8E93" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Share2 size={16} color="#8E8E93" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Communauté</Text>
        <TouchableOpacity style={styles.createButton}>
          <Plus size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#8E8E93" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher discussions, livres..."
            placeholderTextColor="#8E8E93"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'discussions' && styles.activeTab]}
          onPress={() => setActiveTab('discussions')}
        >
          <MessageCircle size={18} color={activeTab === 'discussions' ? '#007AFF' : '#8E8E93'} />
          <Text style={[styles.tabText, activeTab === 'discussions' && styles.activeTabText]}>
            Discussions
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'activity' && styles.activeTab]}
          onPress={() => setActiveTab('activity')}
        >
          <TrendingUp size={18} color={activeTab === 'activity' ? '#007AFF' : '#8E8E93'} />
          <Text style={[styles.tabText, activeTab === 'activity' && styles.activeTabText]}>
            Activité
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {activeTab === 'discussions' ? (
          <FlatList
            data={activeDiscussions}
            renderItem={renderDiscussion}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
          />
        ) : (
          <FlatList
            data={communityActivity}
            renderItem={renderActivity}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
          />
        )}
      </View>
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
  createButton: {
    padding: 8,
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
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 16,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
  },
  activeTab: {
    backgroundColor: '#E3F2FD',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
    marginLeft: 6,
  },
  activeTabText: {
    color: '#007AFF',
  },
  content: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  
  // Discussion styles
  discussionCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  discussionHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  discussionBookCover: {
    width: 50,
    height: 70,
    borderRadius: 6,
    marginRight: 12,
  },
  discussionInfo: {
    flex: 1,
  },
  discussionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  discussionBookTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
    marginRight: 8,
  },
  categoryBadge: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  privateBadge: {
    backgroundColor: '#FFF3E0',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#007AFF',
  },
  privateCategoryText: {
    color: '#FF9500',
  },
  discussionAuthor: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 4,
  },
  discussionTopic: {
    fontSize: 14,
    fontWeight: '500',
    color: '#007AFF',
  },
  lastMessage: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 18,
    marginBottom: 12,
  },
  discussionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  discussionStats: {
    flexDirection: 'row',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
    fontWeight: '500',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#32D74B',
    marginRight: 6,
  },
  timeText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  
  // Activity styles
  activityCard: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  activityTime: {
    fontSize: 12,
    color: '#8E8E93',
  },
  activityBody: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityText: {
    fontSize: 14,
    color: '#666666',
    marginRight: 4,
  },
  activityBookTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  activityQuote: {
    backgroundColor: '#F0F8FF',
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
    borderRadius: 6,
  },
  quoteText: {
    fontSize: 14,
    color: '#333333',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  activityFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityBookCover: {
    width: 30,
    height: 40,
    borderRadius: 4,
  },
  activityActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
});