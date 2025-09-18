import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Download, Star, Headphones, Play } from 'lucide-react-native';

interface BookCardProps {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  price?: string;
  rating?: number;
  progress?: number;
  isDownloaded?: boolean;
  hasAudio?: boolean;
  isAudiobook?: boolean;
  onPress: () => void;
  onAudioPress?: () => void;
  variant?: 'grid' | 'list' | 'featured';
}

export function BookCard({
  title,
  author,
  coverUrl,
  price,
  rating,
  progress,
  isDownloaded,
  hasAudio,
  isAudiobook,
  onPress,
  onAudioPress,
  variant = 'grid',
}: BookCardProps) {
  if (variant === 'featured') {
    return (
      <TouchableOpacity style={styles.featuredCard} onPress={onPress}>
        <Image source={{ uri: coverUrl }} style={styles.featuredCover} />
        {(hasAudio || isAudiobook) && (
          <TouchableOpacity 
            style={styles.audioButton}
            onPress={onAudioPress}
          >
            <Headphones size={16} color="#FFFFFF" />
          </TouchableOpacity>
        )}
        <View style={styles.featuredInfo}>
          <Text style={styles.featuredTitle} numberOfLines={2}>
            {title}
          </Text>
          <Text style={styles.featuredAuthor} numberOfLines={1}>
            {author}
          </Text>
          {isAudiobook && (
            <View style={styles.audiobookBadge}>
              <Headphones size={12} color="#007AFF" />
              <Text style={styles.audiobookText}>Livre audio</Text>
            </View>
          )}
          {rating && (
            <View style={styles.ratingContainer}>
              <Star size={14} color="#FFD700" fill="#FFD700" />
              <Text style={styles.ratingText}>{rating}</Text>
            </View>
          )}
          {price && <Text style={styles.price}>{price}</Text>}
        </View>
        {isDownloaded && (
          <Download size={16} color="#32D74B" style={styles.downloadIcon} />
        )}
      </TouchableOpacity>
    );
  }

  if (variant === 'list') {
    return (
      <TouchableOpacity style={styles.listCard} onPress={onPress}>
        <Image source={{ uri: coverUrl }} style={styles.listCover} />
        {(hasAudio || isAudiobook) && (
          <TouchableOpacity 
            style={styles.listAudioButton}
            onPress={onAudioPress}
          >
            <Play size={12} color="#FFFFFF" />
          </TouchableOpacity>
        )}
        <View style={styles.listInfo}>
          <Text style={styles.listTitle} numberOfLines={2}>
            {title}
          </Text>
          <Text style={styles.listAuthor} numberOfLines={1}>
            {author}
          </Text>
          {isAudiobook && (
            <View style={styles.miniAudiobookBadge}>
              <Headphones size={10} color="#007AFF" />
              <Text style={styles.miniAudiobookText}>Audio</Text>
            </View>
          )}
          {progress !== undefined && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.progressText}>{progress}%</Text>
            </View>
          )}
        </View>
        {isDownloaded && (
          <Download size={16} color="#32D74B" style={styles.listDownloadIcon} />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.gridCard} onPress={onPress}>
      <Image source={{ uri: coverUrl }} style={styles.gridCover} />
      {(hasAudio || isAudiobook) && (
        <TouchableOpacity 
          style={styles.gridAudioButton}
          onPress={onAudioPress}
        >
          <Headphones size={12} color="#FFFFFF" />
        </TouchableOpacity>
      )}
      <View style={styles.gridInfo}>
        <Text style={styles.gridTitle} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.gridAuthor} numberOfLines={1}>
          {author}
        </Text>
        {isAudiobook && (
          <View style={styles.miniAudiobookBadge}>
            <Headphones size={8} color="#007AFF" />
            <Text style={styles.tinyAudiobookText}>Audio</Text>
          </View>
        )}
        {progress !== undefined && progress > 0 && (
          <View style={styles.miniProgressContainer}>
            <View style={styles.miniProgressBar}>
              <View style={[styles.miniProgressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.miniProgressText}>{progress}%</Text>
          </View>
        )}
      </View>
      {isDownloaded && (
        <Download size={14} color="#32D74B" style={styles.gridDownloadIcon} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // Featured variant
  featuredCard: {
    width: 280,
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 20,
    marginRight: 16,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  featuredCover: {
    width: 80,
    height: 120,
    borderRadius: 8,
    marginBottom: 16,
  },
  audioButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0, 122, 255, 0.9)',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredInfo: {
    flex: 1,
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
    lineHeight: 22,
  },
  featuredAuthor: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  audiobookBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  audiobookText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 4,
  },
  
  // List variant
  listCard: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listCover: {
    width: 60,
    height: 80,
    borderRadius: 6,
    marginRight: 16,
  },
  listAudioButton: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0, 122, 255, 0.9)',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listInfo: {
    flex: 1,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
    lineHeight: 20,
  },
  listAuthor: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  miniAudiobookBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 1,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  miniAudiobookText: {
    fontSize: 8,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 2,
  },
  listDownloadIcon: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },

  // Grid variant
  gridCard: {
    width: '48%',
    marginBottom: 24,
    position: 'relative',
  },
  gridCover: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 8,
  },
  gridAudioButton: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0, 122, 255, 0.9)',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridInfo: {
    paddingHorizontal: 4,
  },
  gridTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
    lineHeight: 18,
  },
  gridAuthor: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 6,
  },
  tinyAudiobookText: {
    fontSize: 6,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 2,
  },
  gridDownloadIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 4,
  },

  // Common styles
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
    marginLeft: 4,
  },
  price: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
  },
  downloadIcon: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#E5E5EA',
    borderRadius: 2,
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
  },
  miniProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniProgressBar: {
    flex: 1,
    height: 2,
    backgroundColor: '#E5E5EA',
    borderRadius: 1,
    marginRight: 6,
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 1,
  },
  miniProgressText: {
    fontSize: 10,
    color: '#8E8E93',
    fontWeight: '500',
  },
});