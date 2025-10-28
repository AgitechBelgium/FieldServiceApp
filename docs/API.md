# Documentation API - Field Service Backend

## Base URL
```
http://localhost:3000/api
```

## Authentification

L'API utilise JWT (JSON Web Tokens) pour l'authentification. Incluez le token dans l'en-tête `Authorization` :

```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### Authentification

#### POST /auth/login
Connexion d'un technicien

**Body:**
```json
{
  "email": "jean.dupont@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "technician": {
      "id": 1,
      "first_name": "Jean",
      "last_name": "Dupont",
      "email": "jean.dupont@example.com",
      "phone": "+33123456789",
      "employee_id": 1,
      "odoo_instance_id": 1,
      "is_active": true,
      "last_login": "2024-01-15T10:30:00Z",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  }
}
```

#### GET /auth/verify
Vérifier la validité du token

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "technician": { ... }
  }
}
```

#### POST /auth/logout
Déconnexion (suppression du token côté client)

#### POST /auth/change-password
Changer le mot de passe

**Headers:**
```
Authorization: Bearer <token>
```

**Body:**
```json
{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

### Techniciens

#### GET /technicians
Récupérer tous les techniciens

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "first_name": "Jean",
      "last_name": "Dupont",
      "email": "jean.dupont@example.com",
      "phone": "+33123456789",
      "employee_id": 1,
      "odoo_instance_id": 1,
      "odoo_instance_name": "Instance Odoo Test",
      "is_active": true,
      "last_login": "2024-01-15T10:30:00Z",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ],
  "count": 1
}
```

#### GET /technicians/:id
Récupérer un technicien par ID

#### POST /technicians
Créer un nouveau technicien

**Body:**
```json
{
  "first_name": "Marie",
  "last_name": "Martin",
  "email": "marie.martin@example.com",
  "phone": "+33987654321",
  "password": "password123",
  "employee_id": 2,
  "odoo_instance_id": 1
}
```

#### PUT /technicians/:id
Mettre à jour un technicien

#### DELETE /technicians/:id
Supprimer un technicien

#### PUT /technicians/:id/status
Activer/désactiver un technicien

**Body:**
```json
{
  "is_active": true
}
```

#### GET /technicians/search/employee/:employee_id/:odoo_instance_id
Rechercher un technicien par employee_id

### Instances Odoo

#### GET /odoo-instances
Récupérer toutes les instances Odoo

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Instance Odoo Test",
      "url": "https://demo.odoo.com",
      "database": "demo",
      "username": "admin",
      "is_active": true,
      "is_default": true,
      "last_sync": "2024-01-15T10:30:00Z",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ],
  "count": 1
}
```

#### GET /odoo-instances/:id
Récupérer une instance par ID

#### GET /odoo-instances/default
Récupérer l'instance par défaut

#### POST /odoo-instances
Créer une nouvelle instance Odoo

**Body:**
```json
{
  "name": "Mon Instance Odoo",
  "url": "https://your-odoo-instance.com",
  "database": "your_database",
  "username": "admin",
  "password": "admin"
}
```

#### PUT /odoo-instances/:id
Mettre à jour une instance Odoo

#### DELETE /odoo-instances/:id
Supprimer une instance Odoo

#### POST /odoo-instances/:id/test
Tester la connexion à une instance Odoo

**Response:**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "is_connected": true,
    "last_sync": "2024-01-15T10:30:00Z"
  }
}
```

#### PUT /odoo-instances/:id/set-default
Définir une instance comme par défaut

### Santé du système

#### GET /health
Vérifier l'état du système

**Response:**
```json
{
  "success": true,
  "message": "Service opérationnel",
  "data": {
    "timestamp": "2024-01-15T10:30:00Z",
    "database": "connected",
    "version": "1.0.0"
  }
}
```

## Codes de statut HTTP

- `200` - Succès
- `201` - Créé avec succès
- `400` - Requête invalide
- `401` - Non autorisé
- `403` - Accès interdit
- `404` - Ressource non trouvée
- `409` - Conflit (ex: email déjà utilisé)
- `500` - Erreur serveur interne

## Gestion des erreurs

Toutes les réponses d'erreur suivent ce format :

```json
{
  "success": false,
  "message": "Description de l'erreur"
}
```

## Limitation du taux de requêtes

L'API implémente une limitation du taux de requêtes :
- 100 requêtes par 15 minutes par IP
- Headers de réponse incluent les limites :
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`

## Exemples d'utilisation

### Connexion et récupération des tâches

```bash
# 1. Se connecter
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jean.dupont@example.com","password":"password123"}' \
  | jq -r '.data.token')

# 2. Récupérer les tâches
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/odoo/tasks
```

### Créer un technicien

```bash
curl -X POST http://localhost:3000/api/technicians \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Pierre",
    "last_name": "Durand",
    "email": "pierre.durand@example.com",
    "phone": "+33555666777",
    "password": "password123",
    "employee_id": 3,
    "odoo_instance_id": 1
  }'
```

### Tester une instance Odoo

```bash
curl -X POST http://localhost:3000/api/odoo-instances/1/test
```
