import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { Button, TextInput, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { authService } from '../../services/authService';
import { AuthStackParamList } from '../../navigation/types';

type ResetPasswordScreenNavigationProp = StackNavigationProp<
  AuthStackParamList,
  'ResetPassword'
>;

type ResetPasswordRouteProp = RouteProp<AuthStackParamList, 'ResetPassword'>;

const ResetPasswordScreen = () => {
  const navigation = useNavigation<ResetPasswordScreenNavigationProp>();
  const route = useRoute<ResetPasswordRouteProp>();
  const theme = useTheme();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Extract token from route params or from URL if app was opened from a link
  useEffect(() => {
    // If token is passed as a route param, use it
    if (route.params?.token) {
      setToken(route.params.token);
      return;
    }

    // Otherwise, try to extract from URL (for deep linking)
    const extractTokenFromUrl = () => {
      // This would be implemented based on your deep linking setup
      // For example, if your reset link is: yourapp://reset-password?token=abc123
      // You would extract the token here
    };

    extractTokenFromUrl();
  }, [route.params]);

  const validatePassword = (pwd: string): boolean => {
    if (pwd.length < 8) {
      setPasswordError('Le mot de passe doit contenir au moins 8 caractères');
      return false;
    }
    if (!/[A-Z]/.test(pwd)) {
      setPasswordError('Le mot de passe doit contenir au moins une majuscule');
      return false;
    }
    if (!/[0-9]/.test(pwd)) {
      setPasswordError('Le mot de passe doit contenir au moins un chiffre');
      return false;
    }
    if (!/[^A-Za-z0-9]/.test(pwd)) {
      setPasswordError('Le mot de passe doit contenir au moins un caractère spécial');
      return false;
    }
    setPasswordError(null);
    return true;
  };

  const handleResetPassword = async () => {
    if (!token) {
      Alert.alert('Erreur', 'Lien de réinitialisation invalide ou expiré');
      return;
    }

    if (!password || !confirmPassword) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    if (!validatePassword(password)) {
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.resetPassword(token, password);
      
      if (result.success) {
        setIsSuccess(true);
      } else {
        Alert.alert('Erreur', result.error || 'Une erreur est survenue lors de la réinitialisation du mot de passe');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      Alert.alert('Erreur', 'Une erreur est survenue lors de la réinitialisation du mot de passe');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <MaterialIcons 
              name="check-circle" 
              size={64} 
              color={theme.colors.primary} 
            />
          </View>
          <Text style={styles.title}>Mot de passe réinitialisé</Text>
          <Text style={styles.subtitle}>
            Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
          </Text>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Login')}
            style={styles.button}
            labelStyle={styles.buttonLabel}
          >
            Se connecter
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  if (!token) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <MaterialIcons 
              name="error-outline" 
              size={64} 
              color={theme.colors.error} 
            />
          </View>
          <Text style={styles.title}>Lien invalide</Text>
          <Text style={styles.subtitle}>
            Le lien de réinitialisation est invalide ou a expiré. Veuillez demander un nouveau lien.
          </Text>
          <Button
            mode="outlined"
            onPress={() => navigation.navigate('ForgotPassword')}
            style={styles.button}
            labelStyle={styles.buttonLabel}
          >
            Nouveau lien de réinitialisation
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <SafeAreaView style={styles.container}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Text style={styles.title}>Nouveau mot de passe</Text>
            <Text style={styles.subtitle}>
              Veuillez entrer votre nouveau mot de passe ci-dessous.
            </Text>
            
            <TextInput
              label="Nouveau mot de passe"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) validatePassword(text);
              }}
              style={styles.input}
              secureTextEntry={!passwordVisible}
              autoCapitalize="none"
              autoComplete="password-new"
              textContentType="newPassword"
              left={<TextInput.Icon icon="lock-outline" />}
              right={
                <TextInput.Icon 
                  icon={passwordVisible ? "eye-off" : "eye"} 
                  onPress={() => setPasswordVisible(!passwordVisible)}
                />
              }
              mode="outlined"
              disabled={isLoading}
              error={!!passwordError}
            />
            
            <TextInput
              label="Confirmer le mot de passe"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              style={styles.input}
              secureTextEntry={!confirmPasswordVisible}
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
              left={<TextInput.Icon icon="lock-outline" />}
              right={
                <TextInput.Icon 
                  icon={confirmPasswordVisible ? "eye-off" : "eye"} 
                  onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
                />
              }
              mode="outlined"
              disabled={isLoading}
              onSubmitEditing={handleResetPassword}
            />
            
            {passwordError && (
              <Text style={styles.errorText}>
                {passwordError}
              </Text>
            )}
            
            <Text style={styles.passwordHint}>
              Le mot de passe doit contenir au moins 8 caractères, une majuscule, un chiffre et un caractère spécial.
            </Text>
            
            <Button
              mode="contained"
              onPress={handleResetPassword}
              loading={isLoading}
              disabled={isLoading}
              style={styles.button}
              labelStyle={styles.buttonLabel}
              icon="lock-reset"
            >
              Réinitialiser le mot de passe
            </Button>
            
            <Button
              onPress={() => navigation.goBack()}
              style={styles.secondaryButton}
              labelStyle={styles.secondaryButtonLabel}
              disabled={isLoading}
            >
              Annuler
            </Button>
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    color: '#666',
    lineHeight: 24,
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
  button: {
    marginTop: 8,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buttonLabel: {
    fontSize: 16,
    paddingVertical: 4,
  },
  secondaryButton: {
    marginTop: 16,
  },
  secondaryButtonLabel: {
    fontSize: 14,
  },
  errorText: {
    color: '#d32f2f',
    marginBottom: 16,
    textAlign: 'center',
  },
  passwordHint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 24,
    fontStyle: 'italic',
  },
});

export default ResetPasswordScreen;
