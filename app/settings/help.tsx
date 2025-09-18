import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  TextInput,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, CircleHelp as HelpCircle, MessageCircle, Mail, Phone, ChevronRight, ChevronDown, Search } from 'lucide-react-native';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  {
    id: '1',
    question: 'Comment télécharger un livre pour la lecture hors ligne ?',
    answer: 'Appuyez sur l\'icône de téléchargement à côté du livre dans votre bibliothèque. Le livre sera téléchargé et disponible hors ligne.',
    category: 'Téléchargements',
  },
  {
    id: '2',
    question: 'Comment synchroniser mes données entre appareils ?',
    answer: 'Vos données se synchronisent automatiquement quand vous êtes connecté. Vous pouvez forcer la synchronisation dans Paramètres > Synchronisation.',
    category: 'Synchronisation',
  },
  {
    id: '3',
    question: 'Comment annuler mon abonnement ?',
    answer: 'Allez dans Profil > Abonnement et facturation, puis appuyez sur "Annuler l\'abonnement". Vous garderez l\'accès jusqu\'à la fin de la période.',
    category: 'Abonnement',
  },
  {
    id: '4',
    question: 'Puis-je lire mes livres sur plusieurs appareils ?',
    answer: 'Oui, vous pouvez accéder à vos livres sur tous vos appareils connectés au même compte Sombabuku.',
    category: 'Compte',
  },
  {
    id: '5',
    question: 'Comment ajuster la taille de police ?',
    answer: 'Pendant la lecture, appuyez sur l\'écran puis sur l\'icône des paramètres. Vous pourrez ajuster la taille de police et d\'autres options.',
    category: 'Lecture',
  },
];

const categories = ['Tous', 'Téléchargements', 'Synchronisation', 'Abonnement', 'Compte', 'Lecture'];

export default function Help() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [contactMessage, setContactMessage] = useState('');

  const filteredFAQ = faqData.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Tous' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleContactEmail = () => {
    Linking.openURL('mailto:support@sombabuku.com?subject=Support Tanga Buku');
  };

  const handleContactPhone = () => {
    Linking.openURL('tel:+33123456789');
  };

  const handleSendMessage = () => {
    if (!contactMessage.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir votre message');
      return;
    }
    
    Alert.alert(
      'Message envoyé',
      'Votre message a été envoyé à notre équipe support. Nous vous répondrons dans les 24 heures.',
      [{ text: 'OK', onPress: () => setContactMessage('') }]
    );
  };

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
        <Text style={styles.headerTitle}>Aide et support</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Quick Contact */}
        <View style={styles.quickContactSection}>
          <Text style={styles.sectionTitle}>Contact rapide</Text>
          <View style={styles.contactButtons}>
            <TouchableOpacity style={styles.contactButton} onPress={handleContactEmail}>
              <Mail size={20} color="#007AFF" />
              <Text style={styles.contactButtonText}>Email</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.contactButton} onPress={handleContactPhone}>
              <Phone size={20} color="#007AFF" />
              <Text style={styles.contactButtonText}>Téléphone</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.contactButton}>
              <MessageCircle size={20} color="#007AFF" />
              <Text style={styles.contactButtonText}>Chat</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* FAQ Search */}
        <View style={styles.searchSection}>
          <Text style={styles.sectionTitle}>Questions fréquentes</Text>
          <View style={styles.searchBar}>
            <Search size={20} color="#8E8E93" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher dans l'aide..."
              placeholderTextColor="#8E8E93"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* FAQ Categories */}
        <View style={styles.categoriesSection}>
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

        {/* FAQ List */}
        <View style={styles.faqSection}>
          {filteredFAQ.map((item) => (
            <View key={item.id} style={styles.faqItem}>
              <TouchableOpacity
                style={styles.faqQuestion}
                onPress={() => setExpandedFAQ(expandedFAQ === item.id ? null : item.id)}
              >
                <HelpCircle size={20} color="#007AFF" />
                <Text style={styles.faqQuestionText}>{item.question}</Text>
                <ChevronDown 
                  size={20} 
                  color="#8E8E93" 
                  style={[
                    styles.chevron,
                    expandedFAQ === item.id && styles.chevronExpanded
                  ]}
                />
              </TouchableOpacity>
              
              {expandedFAQ === item.id && (
                <View style={styles.faqAnswer}>
                  <Text style={styles.faqAnswerText}>{item.answer}</Text>
                  <View style={styles.faqCategory}>
                    <Text style={styles.faqCategoryText}>{item.category}</Text>
                  </View>
                </View>
              )}
            </View>
          ))}
          
          {filteredFAQ.length === 0 && (
            <View style={styles.noResults}>
              <HelpCircle size={48} color="#C7C7CC" />
              <Text style={styles.noResultsTitle}>Aucun résultat trouvé</Text>
              <Text style={styles.noResultsText}>
                Essayez de modifier votre recherche ou contactez notre support
              </Text>
            </View>
          )}
        </View>

        {/* Contact Form */}
        <View style={styles.contactSection}>
          <Text style={styles.sectionTitle}>Nous contacter</Text>
          <Text style={styles.contactDescription}>
            Vous n'avez pas trouvé la réponse à votre question ? Envoyez-nous un message.
          </Text>
          
          <View style={styles.messageContainer}>
            <TextInput
              style={styles.messageInput}
              placeholder="Décrivez votre problème ou votre question..."
              placeholderTextColor="#8E8E93"
              value={contactMessage}
              onChangeText={setContactMessage}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            
            <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
              <MessageCircle size={16} color="#FFFFFF" />
              <Text style={styles.sendButtonText}>Envoyer le message</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Additional Resources */}
        <View style={styles.resourcesSection}>
          <Text style={styles.sectionTitle}>Ressources utiles</Text>
          
          <TouchableOpacity style={styles.resourceItem}>
            <Text style={styles.resourceTitle}>Guide de démarrage</Text>
            <Text style={styles.resourceSubtitle}>Apprenez les bases de Tanga Buku</Text>
            <ChevronRight size={20} color="#C7C7CC" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.resourceItem}>
            <Text style={styles.resourceTitle}>Tutoriels vidéo</Text>
            <Text style={styles.resourceSubtitle}>Regardez nos tutoriels pas à pas</Text>
            <ChevronRight size={20} color="#C7C7CC" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.resourceItem}>
            <Text style={styles.resourceTitle}>Communauté</Text>
            <Text style={styles.resourceSubtitle}>Rejoignez notre forum d'utilisateurs</Text>
            <ChevronRight size={20} color="#C7C7CC" />
          </TouchableOpacity>
        </View>

        {/* Support Info */}
        <View style={styles.supportInfo}>
          <Text style={styles.supportTitle}>📞 Support client</Text>
          <Text style={styles.supportText}>
            Notre équipe support est disponible du lundi au vendredi de 9h à 18h (heure de Paris).
          </Text>
          <Text style={styles.supportText}>
            Temps de réponse moyen : 2 heures par email, immédiat par chat.
          </Text>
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
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  
  // Quick contact
  quickContactSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  contactButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  contactButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginHorizontal: 4,
  },
  contactButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#007AFF',
    marginTop: 8,
  },
  
  // Search
  searchSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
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
  
  // Categories
  categoriesSection: {
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  categoriesScroll: {
    paddingLeft: 20,
  },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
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
  
  // FAQ
  faqSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  faqItem: {
    marginBottom: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    overflow: 'hidden',
  },
  faqQuestion: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  faqQuestionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginLeft: 12,
  },
  chevron: {
    transform: [{ rotate: '0deg' }],
  },
  chevronExpanded: {
    transform: [{ rotate: '180deg' }],
  },
  faqAnswer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 0.5,
    borderTopColor: '#E5E5EA',
  },
  faqAnswerText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 12,
  },
  faqCategory: {
    alignSelf: 'flex-start',
  },
  faqCategoryText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#007AFF',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  
  // No results
  noResults: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noResultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsText: {
    fontSize: 14,
    color: '#C7C7CC',
    textAlign: 'center',
    lineHeight: 20,
  },
  
  // Contact form
  contactSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  contactDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 16,
    lineHeight: 20,
  },
  messageContainer: {
    gap: 16,
  },
  messageInput: {
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000000',
    minHeight: 100,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
  },
  sendButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  
  // Resources
  resourcesSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F2F2F7',
  },
  resourceTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 2,
  },
  resourceSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    flex: 1,
  },
  
  // Support info
  supportInfo: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#F8F9FA',
  },
  supportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  supportText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 8,
  },
});