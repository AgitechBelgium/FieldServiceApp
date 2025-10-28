import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import authService from '../services/authService';
import { UI_CONFIG } from '../utils/config';

const ProfileScreen = ({ navigation }) => {
  const [technician, setTechnician] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTechnicianData();
  }, []);

  const loadTechnicianData = async () => {
    try {
      setIsLoading(true);
      const currentTechnician = authService.getCurrentTechnician();
      if (currentTechnician) {
        setTechnician(currentTechnician);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            await authService.logout();
            navigation.replace('Login');
          },
        },
      ]
    );
  };

  const handleChangePassword = () => {
    // TODO: Implémenter le changement de mot de passe
    Alert.alert('Info', 'Fonctionnalité en cours de développement');
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={UI_CONFIG.colors.primary} />
          <Text style={styles.loadingText}>Chargement du profil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {technician ? `${technician.first_name[0]}${technician.last_name[0]}` : '??'}
            </Text>
          </View>
          <Text style={styles.name}>
            {technician ? `${technician.first_name} ${technician.last_name}` : 'Utilisateur'}
          </Text>
          <Text style={styles.email}>
            {technician ? technician.email : 'email@example.com'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations personnelles</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Prénom</Text>
            <Text style={styles.infoValue}>{technician?.first_name || '-'}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nom</Text>
            <Text style={styles.infoValue}>{technician?.last_name || '-'}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{technician?.email || '-'}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Téléphone</Text>
            <Text style={styles.infoValue}>{technician?.phone || '-'}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ID Employé</Text>
            <Text style={styles.infoValue}>{technician?.employee_id || '-'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleChangePassword}>
            <Text style={styles.actionButtonIcon}>🔒</Text>
            <Text style={styles.actionButtonText}>Changer le mot de passe</Text>
            <Text style={styles.actionButtonArrow}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={loadTechnicianData}>
            <Text style={styles.actionButtonIcon}>🔄</Text>
            <Text style={styles.actionButtonText}>Actualiser les données</Text>
            <Text style={styles.actionButtonArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Application</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Dernière connexion</Text>
            <Text style={styles.infoValue}>
              {technician?.last_login 
                ? new Date(technician.last_login).toLocaleDateString('fr-FR')
                : 'Jamais'
              }
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Se déconnecter</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: UI_CONFIG.colors.light,
  },
  scrollContent: {
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: UI_CONFIG.spacing.md,
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark + '80',
  },
  header: {
    alignItems: 'center',
    padding: UI_CONFIG.spacing.xl,
    backgroundColor: UI_CONFIG.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: UI_CONFIG.colors.dark + '20',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: UI_CONFIG.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: UI_CONFIG.spacing.md,
  },
  avatarText: {
    fontSize: UI_CONFIG.fontSize.xlarge * 1.5,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.white,
  },
  name: {
    fontSize: UI_CONFIG.fontSize.xlarge,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.dark,
    marginBottom: UI_CONFIG.spacing.xs,
  },
  email: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark + '80',
  },
  section: {
    backgroundColor: UI_CONFIG.colors.white,
    marginTop: UI_CONFIG.spacing.md,
    padding: UI_CONFIG.spacing.lg,
  },
  sectionTitle: {
    fontSize: UI_CONFIG.fontSize.large,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.dark,
    marginBottom: UI_CONFIG.spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: UI_CONFIG.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: UI_CONFIG.colors.dark + '10',
  },
  infoLabel: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark + '80',
    flex: 1,
  },
  infoValue: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: UI_CONFIG.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: UI_CONFIG.colors.dark + '10',
  },
  actionButtonIcon: {
    fontSize: UI_CONFIG.fontSize.large,
    marginRight: UI_CONFIG.spacing.md,
  },
  actionButtonText: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark,
    flex: 1,
  },
  actionButtonArrow: {
    fontSize: UI_CONFIG.fontSize.large,
    color: UI_CONFIG.colors.dark + '60',
  },
  logoutButton: {
    backgroundColor: UI_CONFIG.colors.error,
    margin: UI_CONFIG.spacing.lg,
    padding: UI_CONFIG.spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: UI_CONFIG.colors.white,
    fontSize: UI_CONFIG.fontSize.large,
    fontWeight: 'bold',
  },
});

export default ProfileScreen;
