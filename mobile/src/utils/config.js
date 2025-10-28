// Configuration de l'application mobile

// URL de base de l'API backend
export const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000'  // Développement
  : 'https://your-production-api.com';  // Production

// Configuration des timeouts
export const API_TIMEOUT = 30000; // 30 secondes

// Configuration des photos
export const PHOTO_CONFIG = {
  maxSize: 5 * 1024 * 1024, // 5MB
  maxCount: 10,
  quality: 0.8,
  allowsEditing: true,
  aspect: [4, 3]
};

// Configuration GPS
export const GPS_CONFIG = {
  accuracyThreshold: 10, // mètres
  timeout: 10000, // 10 secondes
  maximumAge: 60000 // 1 minute
};

// Configuration de la signature
export const SIGNATURE_CONFIG = {
  backgroundColor: '#FFFFFF',
  penColor: '#000000',
  penWidth: 3,
  minWidth: 2,
  maxWidth: 5
};

// Configuration offline
export const OFFLINE_CONFIG = {
  syncInterval: 5 * 60 * 1000, // 5 minutes
  maxRetries: 3,
  retryDelay: 1000 // 1 seconde
};

// Configuration de l'interface utilisateur
export const UI_CONFIG = {
  buttonMinSize: 60, // pixels
  fontSize: {
    small: 12,
    medium: 16,
    large: 20,
    xlarge: 24
  },
  colors: {
    primary: '#2196F3',
    secondary: '#FFC107',
    success: '#4CAF50',
    error: '#F44336',
    warning: '#FF9800',
    info: '#2196F3',
    light: '#F5F5F5',
    dark: '#212121',
    white: '#FFFFFF',
    black: '#000000'
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32
  }
};

// Configuration des statuts de tâches
export const TASK_STATUSES = {
  DRAFT: 'draft',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

// Configuration des priorités
export const TASK_PRIORITIES = {
  LOW: '0',
  NORMAL: '1',
  HIGH: '2',
  URGENT: '3'
};

// Messages d'erreur
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Erreur de connexion réseau',
  AUTH_ERROR: 'Erreur d\'authentification',
  SERVER_ERROR: 'Erreur du serveur',
  UNKNOWN_ERROR: 'Erreur inconnue',
  OFFLINE_ERROR: 'Mode hors ligne - synchronisation en attente',
  GPS_ERROR: 'Erreur de géolocalisation',
  CAMERA_ERROR: 'Erreur d\'accès à la caméra',
  STORAGE_ERROR: 'Erreur de stockage local'
};

// Configuration des logs
export const LOG_CONFIG = {
  level: __DEV__ ? 'debug' : 'error',
  maxLogs: 1000,
  logToConsole: __DEV__
};

export default {
  API_BASE_URL,
  API_TIMEOUT,
  PHOTO_CONFIG,
  GPS_CONFIG,
  SIGNATURE_CONFIG,
  OFFLINE_CONFIG,
  UI_CONFIG,
  TASK_STATUSES,
  TASK_PRIORITIES,
  ERROR_MESSAGES,
  LOG_CONFIG
};
