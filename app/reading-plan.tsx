import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Target, Clock, BookOpen, Trophy, Plus, Calendar, TrendingUp, CircleCheck as CheckCircle, Circle, ArrowLeft } from 'lucide-react-native';

interface ReadingGoal {
  id: string;
  type: 'daily_time' | 'book_completion' | 'pages_per_day';
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  deadline?: string;
  bookId?: string;
  bookTitle?: string;
  bookCover?: string;
  isCompleted: boolean;
  streak: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
  isUnlocked: boolean;
}

const currentGoals: ReadingGoal[] = [
  {
    id: '1',
    type: 'daily_time',
    title: 'Lecture quotidienne',
    description: 'Lire 30 minutes par jour',
    target: 30,
    current: 22,
    unit: 'minutes',
    isCompleted: false,
    streak: 5,
  },
  {
    id: '2',
    type: 'book_completion',
    title: 'Terminer "Dune"',
    description: 'Finir ce livre dans 10 jours',
    target: 100,
    current: 65,
    unit: '%',
    deadline: '2024-02-15',
    bookId: '1',
    bookTitle: 'Dune',
    bookCover: 'https://images.pexels.com/photos/1666779/pexels-photo-1666779.jpeg?auto=compress&cs=tinysrgb&w=200&h=300',
    isCompleted: false,
    streak: 0,
  },
  {
    id: '3',
    type: 'pages_per_day',
    title: 'Pages quotidiennes',
    description: 'Lire 20 pages par jour',
    target: 20,
    current: 15,
    unit: 'pages',
    isCompleted: false,
    streak: 3,
  },
];

const achievements: Achievement[] = [
  {
    id: '1',
    title: 'Premier livre',
    description: 'Terminer votre premier livre',
    icon: '📚',
    unlockedAt: '2024-01-15',
    isUnlocked: true,
  },
  {
    id: '2',
    title: 'Lecteur assidu',
    description: 'Lire 7 jours consécutifs',
    icon: '🔥',
    unlockedAt: '2024-01-22',
    isUnlocked: true,
  },
  {
    id: '3',
    title: 'Explorateur',
    description: 'Lire 3 genres différents',
    icon: '🌟',
    unlockedAt: '',
    isUnlocked: false,
  },
  {
    id: '4',
    title: 'Marathon',
    description: 'Lire 5 livres en un mois',
    icon: '🏃‍♂️',
    unlockedAt: '',
    isUnlocked: false,
  },
];

export default function ReadingPlan() {
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [selectedGoalType, setSelectedGoalType] = useState<'daily_time' | 'book_completion' | 'pages_per_day'>('daily_time');
  const [goalTarget, setGoalTarget] = useState('');
  const router = useRouter();

  const handleCreateGoal = () => {
    if (!goalTarget) {
      Alert.alert('Erreur', 'Veuillez définir un objectif');
      return;
    }
    
    // In real app, save goal to backend
    Alert.alert('Succès', 'Objectif créé avec succès !');
    setShowGoalModal(false);
    setGoalTarget('');
  };

  const getProgressColor = (current: number, target: number) => {
    const percentage = (current / target) * 100;
    if (percentage >= 100) return '#32D74B';
    if (percentage >= 75) return '#FF9500';
    return '#007AFF';
  };

  const renderGoalCard = (goal: ReadingGoal) => (
    <View key={goal.id} style={styles.goalCard}>
      <View style={styles.goalHeader}>
        <View style={styles.goalTitleContainer}>
          <Text style={styles.goalTitle}>{goal.title}</Text>
          <Text style={styles.goalDescription}>{goal.description}</Text>
        </View>
        {goal.streak > 0 && (
          <View style={styles.streakContainer}>
            <Text style={styles.streakEmoji}>🔥</Text>
            <Text style={styles.streakText}>{goal.streak}</Text>
          </View>
        )}
      </View>

      {goal.bookCover && (
        <View style={styles.goalBookInfo}>
          <Image source={{ uri: goal.bookCover }} style={styles.goalBookCover} />
          <Text style={styles.goalBookTitle}>{goal.bookTitle}</Text>
        </View>
      )}

      <View style={styles.progressSection}>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${Math.min((goal.current / goal.target) * 100, 100)}%`,
                backgroundColor: getProgressColor(goal.current, goal.target)
              }
            ]} 
          />
        </View>
        <View style={styles.progressInfo}>
          <Text style={styles.progressText}>
            {goal.current} / {goal.target} {goal.unit}
          </Text>
          <Text style={styles.progressPercentage}>
            {Math.round((goal.current / goal.target) * 100)}%
          </Text>
        </View>
      </View>

      {goal.deadline && (
        <View style={styles.deadlineContainer}>
          <Calendar size={16} color="#8E8E93" />
          <Text style={styles.deadlineText}>
            Échéance: {new Date(goal.deadline).toLocaleDateString('fr-FR')}
          </Text>
        </View>
      )}

      <View style={styles.goalActions}>
        <TouchableOpacity style={styles.updateButton}>
          <Text style={styles.updateButtonText}>Mettre à jour</Text>
        </TouchableOpacity>
        {goal.isCompleted && (
          <View style={styles.completedBadge}>
            <CheckCircle size={16} color="#32D74B" />
            <Text style={styles.completedText}>Terminé</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#000000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Plan de Lecture</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowGoalModal(true)}
        >
          <Plus size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Stats Overview */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Aperçu de la semaine</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Clock size={24} color="#007AFF" />
              <Text style={styles.statNumber}>2h 45m</Text>
              <Text style={styles.statLabel}>Temps de lecture</Text>
            </View>
            <View style={styles.statCard}>
              <BookOpen size={24} color="#32D74B" />
              <Text style={styles.statNumber}>127</Text>
              <Text style={styles.statLabel}>Pages lues</Text>
            </View>
            <View style={styles.statCard}>
              <TrendingUp size={24} color="#FF9500" />
              <Text style={styles.statNumber}>5</Text>
              <Text style={styles.statLabel}>Jours consécutifs</Text>
            </View>
          </View>
        </View>

        {/* Active Goals */}
        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>Objectifs actifs</Text>
          {currentGoals.map(renderGoalCard)}
        </View>

        {/* Achievements */}
        <View style={styles.achievementsSection}>
          <Text style={styles.sectionTitle}>Réalisations</Text>
          <View style={styles.achievementsGrid}>
            {achievements.map((achievement) => (
              <View 
                key={achievement.id} 
                style={[
                  styles.achievementCard,
                  !achievement.isUnlocked && styles.lockedAchievement
                ]}
              >
                <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                <Text style={[
                  styles.achievementTitle,
                  !achievement.isUnlocked && styles.lockedText
                ]}>
                  {achievement.title}
                </Text>
                <Text style={[
                  styles.achievementDescription,
                  !achievement.isUnlocked && styles.lockedText
                ]}>
                  {achievement.description}
                </Text>
                {achievement.isUnlocked && (
                  <Text style={styles.unlockedDate}>
                    Débloqué le {new Date(achievement.unlockedAt).toLocaleDateString('fr-FR')}
                  </Text>
                )}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Create Goal Modal */}
      <Modal
        visible={showGoalModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowGoalModal(false)}>
              <Text style={styles.cancelButton}>Annuler</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Nouvel objectif</Text>
            <TouchableOpacity onPress={handleCreateGoal}>
              <Text style={styles.saveButton}>Créer</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.goalTypeSection}>
              <Text style={styles.inputLabel}>Type d'objectif</Text>
              <View style={styles.goalTypeButtons}>
                <TouchableOpacity
                  style={[
                    styles.goalTypeButton,
                    selectedGoalType === 'daily_time' && styles.selectedGoalType
                  ]}
                  onPress={() => setSelectedGoalType('daily_time')}
                >
                  <Clock size={20} color={selectedGoalType === 'daily_time' ? '#FFFFFF' : '#007AFF'} />
                  <Text style={[
                    styles.goalTypeText,
                    selectedGoalType === 'daily_time' && styles.selectedGoalTypeText
                  ]}>
                    Temps quotidien
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.goalTypeButton,
                    selectedGoalType === 'pages_per_day' && styles.selectedGoalType
                  ]}
                  onPress={() => setSelectedGoalType('pages_per_day')}
                >
                  <BookOpen size={20} color={selectedGoalType === 'pages_per_day' ? '#FFFFFF' : '#007AFF'} />
                  <Text style={[
                    styles.goalTypeText,
                    selectedGoalType === 'pages_per_day' && styles.selectedGoalTypeText
                  ]}>
                    Pages par jour
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.goalTypeButton,
                    selectedGoalType === 'book_completion' && styles.selectedGoalType
                  ]}
                  onPress={() => setSelectedGoalType('book_completion')}
                >
                  <Target size={20} color={selectedGoalType === 'book_completion' ? '#FFFFFF' : '#007AFF'} />
                  <Text style={[
                    styles.goalTypeText,
                    selectedGoalType === 'book_completion' && styles.selectedGoalTypeText
                  ]}>
                    Terminer un livre
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>
                Objectif ({selectedGoalType === 'daily_time' ? 'minutes' : 
                          selectedGoalType === 'pages_per_day' ? 'pages' : 'jours'})
              </Text>
              <TextInput
                style={styles.input}
                value={goalTarget}
                onChangeText={setGoalTarget}
                placeholder="Ex: 30"
                keyboardType="numeric"
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  addButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  
  // Stats section
  statsSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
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
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  
  // Goals section
  goalsSection: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  goalCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  goalTitleContainer: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  goalDescription: {
    fontSize: 14,
    color: '#8E8E93',
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  streakEmoji: {
    fontSize: 16,
    marginRight: 4,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF9500',
  },
  goalBookInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  goalBookCover: {
    width: 40,
    height: 60,
    borderRadius: 6,
    marginRight: 12,
  },
  goalBookTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#007AFF',
  },
  progressSection: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  deadlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  deadlineText: {
    fontSize: 14,
    color: '#8E8E93',
    marginLeft: 6,
  },
  goalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  updateButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  updateButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  completedText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#32D74B',
    marginLeft: 4,
  },
  
  // Achievements section
  achievementsSection: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  achievementCard: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  lockedAchievement: {
    opacity: 0.5,
  },
  achievementIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 8,
  },
  lockedText: {
    color: '#C7C7CC',
  },
  unlockedDate: {
    fontSize: 10,
    color: '#32D74B',
    fontWeight: '500',
  },
  
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  cancelButton: {
    fontSize: 16,
    color: '#8E8E93',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  goalTypeSection: {
    marginBottom: 32,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 12,
  },
  goalTypeButtons: {
    gap: 12,
  },
  goalTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedGoalType: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  goalTypeText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#007AFF',
    marginLeft: 12,
  },
  selectedGoalTypeText: {
    color: '#FFFFFF',
  },
  inputSection: {
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000000',
  },
});