import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
  Slider,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Play, Pause, SkipBack, SkipForward, Bookmark, MoveHorizontal as MoreHorizontal, Volume2, Moon, Sun, BookOpen } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface AudiobookData {
  id: string;
  title: string;
  author: string;
  narrator: string;
  coverUrl: string;
  duration: number;
  currentTime: number;
  chapters: Chapter[];
}

interface Chapter {
  id: string;
  title: string;
  startTime: number;
  duration: number;
}

const sampleAudiobook: AudiobookData = {
  id: '1',
  title: 'Dune',
  author: 'Frank Herbert',
  narrator: 'Jean-Claude Dreyfus',
  coverUrl: 'https://images.pexels.com/photos/1666779/pexels-photo-1666779.jpeg?auto=compress&cs=tinysrgb&w=400&h=600',
  duration: 32400, // 9 hours in seconds
  currentTime: 1800, // 30 minutes
  chapters: [
    { id: '1', title: 'Chapitre 1 - Arrakis', startTime: 0, duration: 2400 },
    { id: '2', title: 'Chapitre 2 - Le Duc Leto', startTime: 2400, duration: 2100 },
    { id: '3', title: 'Chapitre 3 - Paul Atréides', startTime: 4500, duration: 1950 },
    { id: '4', title: 'Chapitre 4 - Les Fremen', startTime: 6450, duration: 2250 },
  ],
};

export default function AudiobookPlayer() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(sampleAudiobook.currentTime);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(0.8);
  const [showControls, setShowControls] = useState(true);
  const [sleepTimer, setSleepTimer] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const audiobook = sampleAudiobook;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => Math.min(prev + 1, audiobook.duration));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, audiobook.duration]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
    
    // Animate play button
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const skipForward = () => {
    setCurrentTime(prev => Math.min(prev + 15, audiobook.duration));
  };

  const skipBackward = () => {
    setCurrentTime(prev => Math.max(prev - 15, 0));
  };

  const changePlaybackSpeed = () => {
    const speeds = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    setPlaybackSpeed(speeds[nextIndex]);
  };

  const getCurrentChapter = () => {
    return audiobook.chapters.find(chapter => 
      currentTime >= chapter.startTime && 
      currentTime < chapter.startTime + chapter.duration
    ) || audiobook.chapters[0];
  };

  const currentChapter = getCurrentChapter();
  const progress = currentTime / audiobook.duration;
  const remainingTime = audiobook.duration - currentTime;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1C1C1E" />
      
      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <TouchableOpacity 
          style={styles.headerButton} 
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {audiobook.title}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {audiobook.author}
          </Text>
        </View>

        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setIsBookmarked(!isBookmarked)}
          >
            <Bookmark 
              size={24} 
              color={isBookmarked ? '#007AFF' : '#FFFFFF'}
              fill={isBookmarked ? '#007AFF' : 'none'}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton}>
            <MoreHorizontal size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Cover Art */}
      <View style={styles.coverContainer}>
        <Animated.View style={[styles.coverWrapper, { transform: [{ scale: scaleAnim }] }]}>
          <Image source={{ uri: audiobook.coverUrl }} style={styles.coverImage} />
          <View style={styles.coverOverlay}>
            {isPlaying && (
              <View style={styles.playingIndicator}>
                <View style={[styles.soundWave, styles.wave1]} />
                <View style={[styles.soundWave, styles.wave2]} />
                <View style={[styles.soundWave, styles.wave3]} />
              </View>
            )}
          </View>
        </Animated.View>
      </View>

      {/* Book Info */}
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={2}>
          {audiobook.title}
        </Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>
          Par {audiobook.author}
        </Text>
        <Text style={styles.bookNarrator} numberOfLines={1}>
          Lu par {audiobook.narrator}
        </Text>
      </View>

      {/* Chapter Info */}
      <View style={styles.chapterInfo}>
        <BookOpen size={16} color="#8E8E93" />
        <Text style={styles.chapterText} numberOfLines={1}>
          {currentChapter.title}
        </Text>
      </View>

      {/* Progress */}
      <View style={styles.progressContainer}>
        <Slider
          style={styles.progressSlider}
          minimumValue={0}
          maximumValue={audiobook.duration}
          value={currentTime}
          onValueChange={setCurrentTime}
          minimumTrackTintColor="#007AFF"
          maximumTrackTintColor="#3A3A3C"
          thumbStyle={styles.sliderThumb}
        />
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
          <Text style={styles.timeText}>-{formatTime(remainingTime)}</Text>
        </View>
      </View>

      {/* Main Controls */}
      <View style={styles.mainControls}>
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={skipBackward}
        >
          <SkipBack size={32} color="#FFFFFF" />
          <Text style={styles.skipText}>15s</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.playButton}
          onPress={togglePlayPause}
        >
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            {isPlaying ? (
              <Pause size={40} color="#000000" />
            ) : (
              <Play size={40} color="#000000" />
            )}
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.controlButton}
          onPress={skipForward}
        >
          <SkipForward size={32} color="#FFFFFF" />
          <Text style={styles.skipText}>15s</Text>
        </TouchableOpacity>
      </View>

      {/* Secondary Controls */}
      <View style={styles.secondaryControls}>
        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={changePlaybackSpeed}
        >
          <Text style={styles.speedText}>{playbackSpeed}x</Text>
        </TouchableOpacity>

        <View style={styles.volumeContainer}>
          <Volume2 size={20} color="#8E8E93" />
          <Slider
            style={styles.volumeSlider}
            minimumValue={0}
            maximumValue={1}
            value={volume}
            onValueChange={setVolume}
            minimumTrackTintColor="#007AFF"
            maximumTrackTintColor="#3A3A3C"
          />
        </View>

        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={() => setSleepTimer(sleepTimer === 0 ? 30 : 0)}
        >
          <Moon size={20} color={sleepTimer > 0 ? '#007AFF' : '#8E8E93'} />
          {sleepTimer > 0 && (
            <Text style={styles.timerText}>{sleepTimer}m</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1C1E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    padding: 8,
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
  },
  
  // Cover art
  coverContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  coverWrapper: {
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 20,
  },
  coverImage: {
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: 16,
  },
  coverOverlay: {
    position: 'absolute',
    bottom: 16,
    right: 16,
  },
  playingIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  soundWave: {
    width: 3,
    backgroundColor: '#007AFF',
    marginHorizontal: 1,
    borderRadius: 1.5,
  },
  wave1: {
    height: 12,
    animationDuration: '0.8s',
  },
  wave2: {
    height: 16,
    animationDuration: '1.2s',
  },
  wave3: {
    height: 10,
    animationDuration: '1.0s',
  },
  
  // Book info
  bookInfo: {
    alignItems: 'center',
    paddingHorizontal: 32,
    marginBottom: 16,
  },
  bookTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 28,
  },
  bookAuthor: {
    fontSize: 18,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 4,
  },
  bookNarrator: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
  },
  
  // Chapter info
  chapterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    marginBottom: 32,
  },
  chapterText: {
    fontSize: 14,
    color: '#8E8E93',
    marginLeft: 6,
  },
  
  // Progress
  progressContainer: {
    paddingHorizontal: 32,
    marginBottom: 32,
  },
  progressSlider: {
    width: '100%',
    height: 40,
  },
  sliderThumb: {
    backgroundColor: '#007AFF',
    width: 20,
    height: 20,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timeText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  
  // Controls
  mainControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    marginBottom: 32,
  },
  controlButton: {
    alignItems: 'center',
    marginHorizontal: 32,
  },
  skipText: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 4,
    fontWeight: '500',
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  
  // Secondary controls
  secondaryControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2C2C2E',
  },
  speedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  timerText: {
    fontSize: 10,
    color: '#007AFF',
    marginTop: 2,
  },
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 20,
  },
  volumeSlider: {
    flex: 1,
    height: 40,
    marginLeft: 12,
  },
});