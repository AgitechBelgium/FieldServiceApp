const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Route de santé
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Field Service App - Serveur opérationnel',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    status: 'running'
  });
});

// Route de test d'authentification
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // Vérification simple pour les tests
  if (email === 'jean.dupont@example.com' && password === 'password123') {
    res.json({
      success: true,
      message: 'Connexion réussie',
      data: {
        token: 'test-jwt-token-123',
        technician: {
          id: 1,
          first_name: 'Jean',
          last_name: 'Dupont',
          email: 'jean.dupont@example.com',
          phone: '+33123456789',
          employee_id: 1,
          odoo_instance_id: 1,
          is_active: true
        }
      }
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Identifiants invalides'
    });
  }
});

// Route de test des techniciens
app.get('/api/technicians', (req, res) => {
  res.json({
    success: true,
    data: [
      {
        id: 1,
        first_name: 'Jean',
        last_name: 'Dupont',
        email: 'jean.dupont@example.com',
        phone: '+33123456789',
        employee_id: 1,
        odoo_instance_id: 1,
        is_active: true
      },
      {
        id: 2,
        first_name: 'Marie',
        last_name: 'Martin',
        email: 'marie.martin@example.com',
        phone: '+33987654321',
        employee_id: 2,
        odoo_instance_id: 1,
        is_active: true
      }
    ],
    count: 2
  });
});

// Route de test des tâches
app.get('/api/odoo/tasks', (req, res) => {
  res.json({
    success: true,
    data: [
      {
        id: 1,
        name: 'Maintenance serveur principal',
        description: 'Vérification et maintenance du serveur principal du client',
        date_planned: '2024-01-15 09:00:00',
        partner_id: [1, 'Client ABC'],
        state: 'confirmed',
        priority: '1',
        planned_hours: 2.0
      },
      {
        id: 2,
        name: 'Installation nouveau logiciel',
        description: 'Installation et configuration du nouveau logiciel',
        date_planned: '2024-01-15 14:00:00',
        partner_id: [2, 'Client XYZ'],
        state: 'draft',
        priority: '2',
        planned_hours: 4.0
      }
    ],
    count: 2
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log('🚀 Field Service App - Serveur de test démarré !');
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 API: http://localhost:${PORT}/api`);
  console.log('');
  console.log('🔑 Test de connexion:');
  console.log('curl -X POST http://localhost:3000/api/auth/login \\');
  console.log('  -H "Content-Type: application/json" \\');
  console.log('  -d \'{"email":"jean.dupont@example.com","password":"password123"}\'');
  console.log('');
  console.log('📋 Test des techniciens:');
  console.log('curl http://localhost:3000/api/technicians');
  console.log('');
  console.log('📋 Test des tâches:');
  console.log('curl http://localhost:3000/api/odoo/tasks');
});

module.exports = app;


