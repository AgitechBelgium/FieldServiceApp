# Guide d'installation - Field Service App

## Prérequis

### Backend
- Node.js 18+ 
- PostgreSQL 12+
- npm ou yarn

### Mobile
- Node.js 18+
- React Native CLI
- Android Studio (pour Android)
- Xcode (pour iOS - macOS uniquement)

## Installation du Backend

### 1. Configuration de la base de données

```bash
# Créer la base de données PostgreSQL
sudo -u postgres psql
CREATE DATABASE field_service_db;
CREATE USER field_service_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE field_service_db TO field_service_user;
\q
```

### 2. Installation des dépendances

```bash
cd backend
npm install
```

### 3. Configuration des variables d'environnement

```bash
# Copier le fichier d'exemple
cp env.example .env

# Éditer le fichier .env avec vos paramètres
nano .env
```

Exemple de configuration `.env` :
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=field_service_db
DB_USER=field_service_user
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h

# Odoo Configuration
ODOO_DEFAULT_URL=https://your-odoo-instance.com
ODOO_DEFAULT_DATABASE=your_database
ODOO_DEFAULT_USERNAME=admin
ODOO_DEFAULT_PASSWORD=admin

# CORS Configuration
CORS_ORIGIN=http://localhost:3001
```

### 4. Exécution des migrations

```bash
# Créer les tables de la base de données
npm run migrate

# Insérer des données de test (optionnel)
npm run seed
```

### 5. Démarrage du serveur

```bash
# Mode développement
npm run dev

# Mode production
npm start
```

Le serveur sera accessible sur `http://localhost:3000`

## Installation de l'application mobile

### 1. Installation des dépendances

```bash
cd mobile
npm install
```

### 2. Configuration iOS (macOS uniquement)

```bash
# Installation des pods iOS
cd ios && pod install && cd ..
```

### 3. Configuration Android

Assurez-vous que :
- Android Studio est installé
- Les variables d'environnement Android sont configurées
- Un émulateur Android est disponible ou un appareil connecté

### 4. Démarrage de l'application

```bash
# Démarrer Metro bundler
npm start

# Dans un autre terminal, lancer l'app
npm run android  # Pour Android
npm run ios      # Pour iOS
```

## Configuration Odoo

### 1. Créer une instance Odoo

Utilisez l'API backend pour créer une instance Odoo :

```bash
curl -X POST http://localhost:3000/api/odoo-instances \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mon Instance Odoo",
    "url": "https://your-odoo-instance.com",
    "database": "your_database",
    "username": "admin",
    "password": "admin"
  }'
```

### 2. Tester la connexion

```bash
curl -X POST http://localhost:3000/api/odoo-instances/1/test
```

### 3. Créer des techniciens

```bash
curl -X POST http://localhost:3000/api/technicians \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Jean",
    "last_name": "Dupont",
    "email": "jean.dupont@example.com",
    "phone": "+33123456789",
    "password": "password123",
    "employee_id": 1,
    "odoo_instance_id": 1
  }'
```

## Vérification de l'installation

### Backend
1. Vérifiez que le serveur répond : `http://localhost:3000/health`
2. Testez l'API avec les endpoints de documentation

### Mobile
1. L'application se lance sans erreur
2. L'écran de connexion s'affiche
3. Vous pouvez vous connecter avec les identifiants de test

## Dépannage

### Erreurs de base de données
- Vérifiez que PostgreSQL est démarré
- Vérifiez les paramètres de connexion dans `.env`
- Vérifiez que l'utilisateur a les bonnes permissions

### Erreurs de connexion Odoo
- Vérifiez l'URL et les credentials
- Vérifiez que l'instance Odoo est accessible
- Vérifiez les permissions de l'utilisateur Odoo

### Erreurs React Native
- Vérifiez que Metro bundler est démarré
- Nettoyez le cache : `npm run reset-cache`
- Vérifiez la configuration Android/iOS

## Support

Pour toute question ou problème :
1. Consultez les logs du serveur backend
2. Vérifiez la console React Native
3. Consultez la documentation de l'API
