import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_BASE_URL } from '../utils/config';

class AuthService {
  constructor() {
    this.token = null;
    this.technician = null;
    this.baseURL = API_BASE_URL;
  }

  // Configuration d'axios avec intercepteurs
  setupAxios() {
    // Intercepteur pour ajouter le token aux requêtes
    axios.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Intercepteur pour gérer les réponses
    axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token expiré ou invalide
          await this.logout();
        }
        return Promise.reject(error);
      }
    );
  }

  // Connexion
  async login(email, password) {
    try {
      const response = await axios.post(`${this.baseURL}/api/auth/login`, {
        email,
        password
      });

      if (response.data.success) {
        const { token, technician } = response.data.data;
        
        // Sauvegarder le token et les données du technicien
        await this.saveAuthData(token, technician);
        
        return {
          success: true,
          technician,
          token
        };
      } else {
        return {
          success: false,
          message: response.data.message || 'Erreur de connexion'
        };
      }
    } catch (error) {
      console.error('Erreur de connexion:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur de connexion'
      };
    }
  }

  // Déconnexion
  async logout() {
    try {
      // Appeler l'API de déconnexion (optionnel)
      if (this.token) {
        await axios.post(`${this.baseURL}/api/auth/logout`);
      }
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      // Supprimer les données locales
      await this.clearAuthData();
    }
  }

  // Vérifier si l'utilisateur est connecté
  async isLoggedIn() {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const technicianData = await AsyncStorage.getItem('technician_data');
      
      if (token && technicianData) {
        this.token = token;
        this.technician = JSON.parse(technicianData);
        
        // Vérifier la validité du token
        const isValid = await this.verifyToken();
        if (isValid) {
          return true;
        } else {
          await this.logout();
          return false;
        }
      }
      
      return false;
    } catch (error) {
      console.error('Erreur lors de la vérification de connexion:', error);
      return false;
    }
  }

  // Vérifier la validité du token
  async verifyToken() {
    try {
      const response = await axios.get(`${this.baseURL}/api/auth/verify`);
      return response.data.success;
    } catch (error) {
      return false;
    }
  }

  // Sauvegarder les données d'authentification
  async saveAuthData(token, technician) {
    try {
      await AsyncStorage.setItem('auth_token', token);
      await AsyncStorage.setItem('technician_data', JSON.stringify(technician));
      
      this.token = token;
      this.technician = technician;
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des données:', error);
    }
  }

  // Supprimer les données d'authentification
  async clearAuthData() {
    try {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('technician_data');
      
      this.token = null;
      this.technician = null;
    } catch (error) {
      console.error('Erreur lors de la suppression des données:', error);
    }
  }

  // Obtenir le token actuel
  getToken() {
    return this.token;
  }

  // Obtenir les données du technicien actuel
  getCurrentTechnician() {
    return this.technician;
  }

  // Changer le mot de passe
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await axios.post(`${this.baseURL}/api/auth/change-password`, {
        currentPassword,
        newPassword
      });

      return {
        success: response.data.success,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors du changement de mot de passe'
      };
    }
  }

  // Rafraîchir les données du technicien
  async refreshTechnicianData() {
    try {
      const response = await axios.get(`${this.baseURL}/api/auth/verify`);
      
      if (response.data.success) {
        const technician = response.data.data.technician;
        await AsyncStorage.setItem('technician_data', JSON.stringify(technician));
        this.technician = technician;
        return technician;
      }
      
      return null;
    } catch (error) {
      console.error('Erreur lors du rafraîchissement des données:', error);
      return null;
    }
  }
}

// Instance singleton
const authService = new AuthService();
authService.setupAxios();

export default authService;
