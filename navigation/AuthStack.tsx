import React from 'react';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import { AuthStackParamList } from './types';
import { View } from 'react-native';

// Temporary placeholder components - these will be replaced with actual screens
const LoginScreen = () => <View />;
const RegisterScreen = () => <View />;
const ForgotPasswordScreen = () => <View />;
const ResetPasswordScreen = () => <View />;

const Stack = createStackNavigator<AuthStackParamList>();

const AuthStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#fff' },
        gestureEnabled: true,
        cardShadowEnabled: false,
        ...TransitionPresets.SlideFromRightIOS,
      }}
    >
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={{
          title: 'Connexion',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Register" 
        component={RegisterScreen} 
        options={{
          title: 'Créer un compte',
          headerShown: true,
          headerBackTitle: 'Retour',
          ...TransitionPresets.ModalSlideFromBottomIOS,
        }}
      />
      <Stack.Screen 
        name="ForgotPassword" 
        component={ForgotPasswordScreen} 
        options={{
          title: 'Mot de passe oublié',
          headerShown: true,
          headerBackTitle: 'Retour',
        }}
      />
      <Stack.Screen 
        name="ResetPassword" 
        component={ResetPasswordScreen} 
        options={{
          title: 'Réinitialiser le mot de passe',
          headerShown: true,
          headerBackTitle: 'Retour',
        }}
      />
    </Stack.Navigator>
  );
};

export default AuthStack;
