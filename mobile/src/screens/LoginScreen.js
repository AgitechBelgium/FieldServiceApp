import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import authService from '../services/authService';
import { UI_CONFIG, ERROR_MESSAGES } from '../utils/config';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà connecté
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const isLoggedIn = await authService.isLoggedIn();
      if (isLoggedIn) {
        navigation.replace('MainTabs');
      }
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'authentification:', error);
    }
  };

  const handleLogin = async () => {
    // Validation des champs
    if (!email.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir votre email');
      return;
    }

    if (!password.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir votre mot de passe');
      return;
    }

    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Erreur', 'Format d\'email invalide');
      return;
    }

    setIsLoading(true);

    try {
      const result = await authService.login(email.trim(), password);
      
      if (result.success) {
        // Connexion réussie
        navigation.replace('MainTabs');
      } else {
        Alert.alert('Erreur de connexion', result.message || ERROR_MESSAGES.AUTH_ERROR);
      }
    } catch (error) {
      console.error('Erreur de connexion:', error);
      Alert.alert('Erreur', ERROR_MESSAGES.NETWORK_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoContainer}>
            <View style={styles.logoPlaceholder}>
              <Text style={styles.logoText}>FS</Text>
            </View>
            <Text style={styles.appTitle}>Field Service</Text>
            <Text style={styles.appSubtitle}>Application Techniciens</Text>
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>Connexion</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="votre.email@example.com"
                placeholderTextColor={UI_CONFIG.colors.dark + '80'}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Mot de passe</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Votre mot de passe"
                  placeholderTextColor={UI_CONFIG.colors.dark + '80'}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={togglePasswordVisibility}
                  disabled={isLoading}
                >
                  <Text style={styles.eyeButtonText}>
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={UI_CONFIG.colors.white} />
              ) : (
                <Text style={styles.loginButtonText}>Se connecter</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.forgotPasswordButton}>
              <Text style={styles.forgotPasswordText}>Mot de passe oublié ?</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Version 1.0.0</Text>
            <Text style={styles.footerText}>© 2024 Field Service App</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: UI_CONFIG.colors.light,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: UI_CONFIG.spacing.lg,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: UI_CONFIG.spacing.xl * 2,
  },
  logoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: UI_CONFIG.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: UI_CONFIG.spacing.md,
  },
  logoText: {
    fontSize: UI_CONFIG.fontSize.xlarge * 2,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.white,
  },
  appTitle: {
    fontSize: UI_CONFIG.fontSize.xlarge * 1.5,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.dark,
    marginBottom: UI_CONFIG.spacing.xs,
  },
  appSubtitle: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark + '80',
  },
  formContainer: {
    backgroundColor: UI_CONFIG.colors.white,
    borderRadius: 12,
    padding: UI_CONFIG.spacing.lg,
    shadowColor: UI_CONFIG.colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formTitle: {
    fontSize: UI_CONFIG.fontSize.large,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.dark,
    textAlign: 'center',
    marginBottom: UI_CONFIG.spacing.lg,
  },
  inputContainer: {
    marginBottom: UI_CONFIG.spacing.lg,
  },
  inputLabel: {
    fontSize: UI_CONFIG.fontSize.medium,
    fontWeight: '600',
    color: UI_CONFIG.colors.dark,
    marginBottom: UI_CONFIG.spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: UI_CONFIG.colors.dark + '30',
    borderRadius: 8,
    padding: UI_CONFIG.spacing.md,
    fontSize: UI_CONFIG.fontSize.medium,
    backgroundColor: UI_CONFIG.colors.white,
    minHeight: UI_CONFIG.buttonMinSize,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: UI_CONFIG.colors.dark + '30',
    borderRadius: 8,
    backgroundColor: UI_CONFIG.colors.white,
    minHeight: UI_CONFIG.buttonMinSize,
  },
  passwordInput: {
    flex: 1,
    padding: UI_CONFIG.spacing.md,
    fontSize: UI_CONFIG.fontSize.medium,
  },
  eyeButton: {
    padding: UI_CONFIG.spacing.md,
  },
  eyeButtonText: {
    fontSize: UI_CONFIG.fontSize.large,
  },
  loginButton: {
    backgroundColor: UI_CONFIG.colors.primary,
    borderRadius: 8,
    padding: UI_CONFIG.spacing.md,
    alignItems: 'center',
    marginTop: UI_CONFIG.spacing.md,
    minHeight: UI_CONFIG.buttonMinSize,
    justifyContent: 'center',
  },
  loginButtonDisabled: {
    backgroundColor: UI_CONFIG.colors.dark + '50',
  },
  loginButtonText: {
    color: UI_CONFIG.colors.white,
    fontSize: UI_CONFIG.fontSize.large,
    fontWeight: 'bold',
  },
  forgotPasswordButton: {
    alignItems: 'center',
    marginTop: UI_CONFIG.spacing.lg,
  },
  forgotPasswordText: {
    color: UI_CONFIG.colors.primary,
    fontSize: UI_CONFIG.fontSize.medium,
  },
  footer: {
    alignItems: 'center',
    marginTop: UI_CONFIG.spacing.xl * 2,
  },
  footerText: {
    color: UI_CONFIG.colors.dark + '60',
    fontSize: UI_CONFIG.fontSize.small,
    marginBottom: UI_CONFIG.spacing.xs,
  },
});

export default LoginScreen;
