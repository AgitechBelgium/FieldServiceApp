const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Configuration de la base de données
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'field_service_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
};

const pool = new Pool(dbConfig);

// Fonction pour exécuter une requête
const query = async (text, params) => {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
};

// Fonction pour hasher un mot de passe
const hashPassword = async (password) => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// Fonction principale de seed
const seedDatabase = async () => {
  try {
    console.log('🌱 Début du seeding de la base de données...');

    // 1. Créer une instance Odoo de test
    console.log('📊 Création d\'une instance Odoo de test...');
    const odooInstanceResult = await query(`
      INSERT INTO odoo_instances (name, url, database, username, password, is_default, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id
    `, [
      'Instance Odoo Test',
      'https://demo.odoo.com',
      'demo',
      'admin',
      'admin',
      true,
      true
    ]);

    const odooInstanceId = odooInstanceResult.rows[0].id;
    console.log(`✅ Instance Odoo créée avec l'ID: ${odooInstanceId}`);

    // 2. Créer des techniciens de test
    console.log('👥 Création des techniciens de test...');
    
    const technicians = [
      {
        first_name: 'Jean',
        last_name: 'Dupont',
        email: 'jean.dupont@example.com',
        phone: '+33123456789',
        password: 'password123',
        employee_id: 1
      },
      {
        first_name: 'Marie',
        last_name: 'Martin',
        email: 'marie.martin@example.com',
        phone: '+33987654321',
        password: 'password123',
        employee_id: 2
      },
      {
        first_name: 'Pierre',
        last_name: 'Durand',
        email: 'pierre.durand@example.com',
        phone: '+33555666777',
        password: 'password123',
        employee_id: 3
      }
    ];

    for (const tech of technicians) {
      const hashedPassword = await hashPassword(tech.password);
      
      await query(`
        INSERT INTO technicians (first_name, last_name, email, phone, password_hash, employee_id, odoo_instance_id, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        tech.first_name,
        tech.last_name,
        tech.email,
        tech.phone,
        hashedPassword,
        tech.employee_id,
        odooInstanceId,
        true
      ]);
      
      console.log(`✅ Technicien créé: ${tech.first_name} ${tech.last_name}`);
    }

    // 3. Créer des logs de synchronisation de test
    console.log('📝 Création des logs de synchronisation de test...');
    
    const syncLogs = [
      {
        sync_type: 'employees',
        status: 'success',
        records_processed: 15,
        records_success: 15,
        records_error: 0
      },
      {
        sync_type: 'tasks',
        status: 'success',
        records_processed: 8,
        records_success: 8,
        records_error: 0
      },
      {
        sync_type: 'timesheets',
        status: 'partial',
        records_processed: 12,
        records_success: 10,
        records_error: 2,
        error_message: '2 timesheets en erreur: données manquantes'
      }
    ];

    for (const log of syncLogs) {
      await query(`
        INSERT INTO sync_logs (odoo_instance_id, sync_type, status, records_processed, records_success, records_error, error_message, completed_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
      `, [
        odooInstanceId,
        log.sync_type,
        log.status,
        log.records_processed,
        log.records_success,
        log.records_error,
        log.error_message
      ]);
      
      console.log(`✅ Log de sync créé: ${log.sync_type} - ${log.status}`);
    }

    // 4. Créer des logs d'activité de test
    console.log('📊 Création des logs d\'activité de test...');
    
    const techniciansResult = await query('SELECT id FROM technicians LIMIT 2');
    const technicianIds = techniciansResult.rows.map(row => row.id);

    const activities = [
      { action: 'login', description: 'Connexion à l\'application' },
      { action: 'task_view', description: 'Consultation d\'une tâche' },
      { action: 'task_update', description: 'Mise à jour du statut d\'une tâche' },
      { action: 'photo_taken', description: 'Prise de photo' },
      { action: 'signature_captured', description: 'Capture de signature' },
      { action: 'timesheet_created', description: 'Création d\'un timesheet' }
    ];

    for (let i = 0; i < 20; i++) {
      const technicianId = technicianIds[Math.floor(Math.random() * technicianIds.length)];
      const activity = activities[Math.floor(Math.random() * activities.length)];
      
      await query(`
        INSERT INTO activity_logs (technician_id, action, description, ip_address, created_at)
        VALUES ($1, $2, $3, $4, NOW() - INTERVAL '${i} hours')
      `, [
        technicianId,
        activity.action,
        activity.description,
        '192.168.1.' + (100 + Math.floor(Math.random() * 100))
      ]);
    }
    
    console.log('✅ 20 logs d\'activité créés');

    // 5. Mettre à jour les mappings de statut
    console.log('🔄 Mise à jour des mappings de statut...');
    
    await query(`
      UPDATE status_mapping 
      SET odoo_status = 'draft' 
      WHERE app_status = 'draft' AND entity_type = 'task'
    `);
    
    await query(`
      UPDATE status_mapping 
      SET odoo_status = 'in_progress' 
      WHERE app_status = 'in_progress' AND entity_type = 'task'
    `);
    
    await query(`
      UPDATE status_mapping 
      SET odoo_status = 'done' 
      WHERE app_status = 'completed' AND entity_type = 'task'
    `);
    
    console.log('✅ Mappings de statut mis à jour');

    console.log('🎉 Seeding terminé avec succès !');
    console.log('\n📋 Données créées:');
    console.log('- 1 instance Odoo de test');
    console.log('- 3 techniciens de test');
    console.log('- 3 logs de synchronisation');
    console.log('- 20 logs d\'activité');
    console.log('- Mappings de statut configurés');
    
    console.log('\n🔑 Identifiants de test:');
    console.log('- jean.dupont@example.com / password123');
    console.log('- marie.martin@example.com / password123');
    console.log('- pierre.durand@example.com / password123');

  } catch (error) {
    console.error('💥 Erreur lors du seeding:', error);
    throw error;
  } finally {
    await pool.end();
  }
};

// Exécuter le seeding si ce script est appelé directement
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
