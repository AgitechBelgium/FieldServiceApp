#!/bin/bash

# Script de démarrage rapide pour le développement
# Field Service App

echo "🚀 Démarrage de Field Service App en mode développement"
echo "=================================================="

# Vérifier si Docker est installé
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

# Vérifier si Docker Compose est installé
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

# Vérifier si Node.js est installé
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

echo "✅ Prérequis vérifiés"

# Démarrer les services avec Docker Compose
echo "🐳 Démarrage des services Docker..."
docker-compose up -d postgres redis

# Attendre que PostgreSQL soit prêt
echo "⏳ Attente de PostgreSQL..."
sleep 10

# Installer les dépendances du backend
echo "📦 Installation des dépendances backend..."
cd backend
npm install

# Exécuter les migrations
echo "🗄️ Exécution des migrations..."
npm run migrate

# Insérer les données de test
echo "🌱 Insertion des données de test..."
npm run seed

# Démarrer le backend
echo "🔧 Démarrage du backend..."
npm run dev &
BACKEND_PID=$!

# Retourner au répertoire racine
cd ..

# Installer les dépendances du mobile
echo "📱 Installation des dépendances mobile..."
cd mobile
npm install

# Démarrer Metro bundler
echo "🚇 Démarrage de Metro bundler..."
npm start &
METRO_PID=$!

# Retourner au répertoire racine
cd ..

echo ""
echo "🎉 Field Service App démarré avec succès !"
echo ""
echo "📊 Services disponibles :"
echo "  - Backend API: http://localhost:3000"
echo "  - Health Check: http://localhost:3000/health"
echo "  - PostgreSQL: localhost:5432"
echo "  - Redis: localhost:6379"
echo ""
echo "📱 Application mobile :"
echo "  - Metro bundler: http://localhost:8081"
echo "  - Pour Android: npm run android (dans le dossier mobile/)"
echo "  - Pour iOS: npm run ios (dans le dossier mobile/)"
echo ""
echo "🔑 Identifiants de test :"
echo "  - jean.dupont@example.com / password123"
echo "  - marie.martin@example.com / password123"
echo "  - pierre.durand@example.com / password123"
echo ""
echo "Pour arrêter les services, appuyez sur Ctrl+C"

# Fonction de nettoyage
cleanup() {
    echo ""
    echo "🛑 Arrêt des services..."
    kill $BACKEND_PID 2>/dev/null
    kill $METRO_PID 2>/dev/null
    docker-compose down
    echo "✅ Services arrêtés"
    exit 0
}

# Capturer Ctrl+C
trap cleanup SIGINT

# Attendre indéfiniment
wait
