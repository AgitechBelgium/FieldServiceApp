# 🚀 Field Service App

> Application mobile pour techniciens terrain connectée à Odoo Enterprise

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![React Native](https://img.shields.io/badge/React%20Native-0.72-blue.svg)](https://reactnative.dev/)
[![Express](https://img.shields.io/badge/Express-4.18-lightgrey.svg)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12+-blue.svg)](https://postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 🎯 Objectif

Développer une solution complète pour les techniciens terrain qui permet de :
- Gérer les interventions depuis une app mobile optimisée
- Se connecter à Odoo Enterprise via un backend admin
- Éviter les coûts de licences Odoo pour les utilisateurs "light"
- Offrir une interface UX adaptée au terrain (gros boutons, mode offline)

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   App Mobile    │    │  Backend Admin  │    │   Odoo ERP      │
│   React Native  │◄──►│  Node.js+Express│◄──►│   JSON-RPC      │
│   (Techniciens) │    │   + PostgreSQL  │    │   (Données)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Stack Technique

- **Backend** : Node.js + Express + PostgreSQL + JWT
- **Mobile** : React Native + Navigation + AsyncStorage
- **Intégration** : API Odoo (JSON-RPC)
- **DevOps** : Docker + Docker Compose

## 📁 Structure du Projet

```
FieldServiceApp/
├── 📱 mobile/                 # App Mobile React Native
│   ├── src/
│   │   ├── screens/           # Écrans (Login, Tasks, Profile)
│   │   ├── services/          # Services API (auth, odoo)
│   │   ├── utils/             # Configuration et utilitaires
│   │   └── App.js             # Point d'entrée
│   ├── android/               # Configuration Android
│   └── package.json
├── 🔧 backend/                # Backend Admin
│   ├── src/
│   │   ├── config/            # Configuration DB, JWT
│   │   ├── models/            # Modèles (Technician, OdooInstance)
│   │   ├── routes/            # Routes API (auth, technicians, odoo)
│   │   ├── services/          # Services (OdooClient)
│   │   ├── middleware/        # Middlewares Express
│   │   └── app.js             # Point d'entrée
│   ├── migrations/            # Migrations DB + seed
│   └── package.json
├── 📚 docs/                   # Documentation
│   ├── INSTALLATION.md        # Guide d'installation
│   └── API.md                 # Documentation API
├── 🐳 docker-compose.yml      # Configuration Docker
├── 🚀 start-dev.sh           # Script de démarrage rapide
└── 📋 PROJECT_SUMMARY.md     # Résumé détaillé
```

## ✨ Fonctionnalités

### 🔧 Backend Admin
- ✅ **Authentification JWT** - Système sécurisé complet
- ✅ **Gestion instances Odoo** - CRUD avec test de connexion
- ✅ **Gestion techniciens** - CRUD avec mapping employés Odoo
- ✅ **API RESTful** - Endpoints complets et documentés
- ✅ **Service OdooClient** - Communication JSON-RPC
- ✅ **Base de données** - 6 tables PostgreSQL avec migrations
- ✅ **Logging & Monitoring** - Winston + health check

### 📱 App Mobile
- ✅ **Écran de connexion** - Interface optimisée terrain
- ✅ **Liste des tâches** - Avec filtres et recherche
- ✅ **Détails de tâche** - Interface complète avec actions
- ✅ **Profil technicien** - Gestion des informations
- ✅ **Navigation** - Stack + Tab navigation
- ✅ **Services API** - Communication avec le backend

### 🎨 Design UX Terrain
- **Gros boutons** (min 60x60px) - Utilisable avec gants
- **Contraste élevé** - Lisibilité au soleil
- **Maximum 2-3 clics** par action
- **Icônes claires** + labels
- **Mode offline** visible

## 🚀 Démarrage Rapide

### Option 1 : Script automatique (Recommandé)
```bash
# Cloner le repository
git clone https://github.com/votre-username/FieldServiceApp.git
cd FieldServiceApp

# Démarrer avec le script automatique
./start-dev.sh
```

### Option 2 : Installation manuelle

#### Backend
```bash
cd backend
npm install
npm run migrate    # Créer la base de données
npm run seed       # Insérer les données de test
npm run dev        # Démarrer le serveur
```

#### Mobile
```bash
cd mobile
npm install
npm start          # Démarrer Metro bundler
# Dans un autre terminal :
npm run android    # Pour Android
npm run ios        # Pour iOS
```

### Option 3 : Docker
```bash
docker-compose up -d
```

## 🔑 Identifiants de Test

Après l'installation, utilisez ces identifiants :
- `jean.dupont@example.com` / `password123`
- `marie.martin@example.com` / `password123`
- `pierre.durand@example.com` / `password123`

## 📊 Endpoints API Principaux

- **Health Check** : `GET /health`
- **Authentification** : `POST /api/auth/login`
- **Techniciens** : `GET /api/technicians`
- **Instances Odoo** : `GET /api/odoo-instances`
- **Tâches** : `GET /api/odoo/tasks`

> 📖 [Documentation API complète](docs/API.md)

## 🛠️ Développement

### Prérequis
- Node.js 18+
- PostgreSQL 12+ (ou SQLite pour les tests)
- React Native CLI
- Android Studio (Android) / Xcode (iOS)

### Scripts disponibles
```bash
# Backend
npm run dev        # Mode développement
npm run migrate    # Exécuter les migrations
npm run seed       # Insérer les données de test
npm test           # Tests unitaires

# Mobile
npm start          # Démarrer Metro
npm run android    # Lancer sur Android
npm run ios        # Lancer sur iOS
```

## 📈 Roadmap

### Phase 1 : MVP (3-6 semaines)
- [ ] Finaliser l'app mobile (GPS, photos, signatures)
- [ ] Implémenter le chronomètre et timesheets
- [ ] Tests unitaires et d'intégration

### Phase 2 : Features Avancées (3-4 semaines)
- [ ] Création de devis
- [ ] Gestion du matériel
- [ ] Dashboard admin
- [ ] Notifications push

### Phase 3 : Mode Offline (2-3 semaines)
- [ ] WatermelonDB pour l'offline
- [ ] Synchronisation bidirectionnelle
- [ ] Gestion des conflits

### Phase 4 : Production (2-3 semaines)
- [ ] Tests end-to-end
- [ ] Optimisation des performances
- [ ] Déploiement production

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 📞 Support

- **Documentation** : [docs/](docs/)
- **Issues** : [GitHub Issues](https://github.com/votre-username/FieldServiceApp/issues)
- **API** : `http://localhost:3000/api`
- **Health Check** : `http://localhost:3000/health`

---

**Status** : ✅ **MVP Backend + Mobile de base terminé**  
**Prochaine étape** : Développement des fonctionnalités avancées mobile

> 💡 **Astuce** : Consultez [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) pour un résumé détaillé du projet.
