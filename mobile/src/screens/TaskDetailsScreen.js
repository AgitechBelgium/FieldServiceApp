import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import odooClient from '../services/odooClient';
import { UI_CONFIG, TASK_STATUSES, ERROR_MESSAGES } from '../utils/config';
import moment from 'moment';

const { width } = Dimensions.get('window');

const TaskDetailsScreen = ({ route, navigation }) => {
  const { taskId, task: initialTask } = route.params;
  const [task, setTask] = useState(initialTask);
  const [isLoading, setIsLoading] = useState(!initialTask);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!initialTask) {
      loadTaskDetails();
    }
  }, [taskId]);

  const loadTaskDetails = async () => {
    try {
      setIsLoading(true);
      const taskData = await odooClient.getTaskDetails(taskId);
      setTask(taskData);
    } catch (error) {
      console.error('Erreur lors du chargement des détails:', error);
      Alert.alert('Erreur', ERROR_MESSAGES.NETWORK_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  const updateTaskStatus = async (newStatus) => {
    try {
      setIsUpdating(true);
      await odooClient.updateTaskStatus(taskId, newStatus);
      
      // Mettre à jour l'état local
      setTask(prev => ({ ...prev, state: newStatus }));
      
      Alert.alert('Succès', 'Statut de la tâche mis à jour');
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      Alert.alert('Erreur', 'Impossible de mettre à jour le statut');
    } finally {
      setIsUpdating(false);
    }
  };

  const showStatusOptions = () => {
    const statusOptions = [
      { key: TASK_STATUSES.IN_PROGRESS, label: 'Commencer', color: UI_CONFIG.colors.primary },
      { key: TASK_STATUSES.COMPLETED, label: 'Terminer', color: UI_CONFIG.colors.success },
      { key: TASK_STATUSES.CANCELLED, label: 'Annuler', color: UI_CONFIG.colors.error },
    ];

    Alert.alert(
      'Changer le statut',
      'Sélectionnez le nouveau statut de la tâche',
      statusOptions.map(option => ({
        text: option.label,
        onPress: () => updateTaskStatus(option.key),
        style: option.key === TASK_STATUSES.CANCELLED ? 'destructive' : 'default',
      })).concat([{ text: 'Annuler', style: 'cancel' }])
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case TASK_STATUSES.DRAFT:
        return UI_CONFIG.colors.info;
      case TASK_STATUSES.CONFIRMED:
        return UI_CONFIG.colors.warning;
      case TASK_STATUSES.IN_PROGRESS:
        return UI_CONFIG.colors.primary;
      case TASK_STATUSES.COMPLETED:
        return UI_CONFIG.colors.success;
      case TASK_STATUSES.CANCELLED:
        return UI_CONFIG.colors.error;
      default:
        return UI_CONFIG.colors.dark;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case TASK_STATUSES.DRAFT:
        return 'Brouillon';
      case TASK_STATUSES.CONFIRMED:
        return 'Confirmée';
      case TASK_STATUSES.IN_PROGRESS:
        return 'En cours';
      case TASK_STATUSES.COMPLETED:
        return 'Terminée';
      case TASK_STATUSES.CANCELLED:
        return 'Annulée';
      default:
        return status;
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case '0':
        return 'Faible';
      case '1':
        return 'Normale';
      case '2':
        return 'Élevée';
      case '3':
        return 'Urgente';
      default:
        return 'Normale';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case '0':
        return UI_CONFIG.colors.success;
      case '1':
        return UI_CONFIG.colors.info;
      case '2':
        return UI_CONFIG.colors.warning;
      case '3':
        return UI_CONFIG.colors.error;
      default:
        return UI_CONFIG.colors.info;
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={UI_CONFIG.colors.primary} />
          <Text style={styles.loadingText}>Chargement des détails...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!task) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>❌</Text>
          <Text style={styles.errorTitle}>Tâche non trouvée</Text>
          <Text style={styles.errorText}>
            Impossible de charger les détails de cette tâche.
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadTaskDetails}>
            <Text style={styles.retryButtonText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* En-tête de la tâche */}
        <View style={styles.header}>
          <Text style={styles.taskName}>{task.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(task.state) }]}>
            <Text style={styles.statusText}>{getStatusText(task.state)}</Text>
          </View>
        </View>

        {/* Informations du client */}
        {task.partner_id && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>👤 Client</Text>
            <Text style={styles.clientName}>{task.partner_id[1]}</Text>
          </View>
        )}

        {/* Détails de la tâche */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Détails</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date prévue</Text>
            <Text style={styles.detailValue}>
              {moment(task.date_planned).format('DD/MM/YYYY HH:mm')}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date limite</Text>
            <Text style={styles.detailValue}>
              {task.date_deadline 
                ? moment(task.date_deadline).format('DD/MM/YYYY HH:mm')
                : 'Non définie'
              }
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Durée prévue</Text>
            <Text style={styles.detailValue}>
              {task.planned_hours ? `${task.planned_hours}h` : 'Non définie'}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Durée effective</Text>
            <Text style={styles.detailValue}>
              {task.effective_hours ? `${task.effective_hours}h` : '0h'}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Priorité</Text>
            <Text style={[styles.detailValue, { color: getPriorityColor(task.priority) }]}>
              {getPriorityText(task.priority)}
            </Text>
          </View>
        </View>

        {/* Description */}
        {task.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📝 Description</Text>
            <Text style={styles.description}>{task.description}</Text>
          </View>
        )}

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ Actions</Text>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.primaryActionButton]} 
            onPress={showStatusOptions}
            disabled={isUpdating}
          >
            {isUpdating ? (
              <ActivityIndicator color={UI_CONFIG.colors.white} />
            ) : (
              <Text style={styles.actionButtonText}>Changer le statut</Text>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>📷 Prendre une photo</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>✍️ Signature client</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>⏱️ Enregistrer du temps</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>📄 Créer un devis</Text>
          </TouchableOpacity>
        </View>

        {/* Informations système */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ Informations</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Créée le</Text>
            <Text style={styles.detailValue}>
              {moment(task.create_date).format('DD/MM/YYYY HH:mm')}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>ID Tâche</Text>
            <Text style={styles.detailValue}>#{task.id}</Text>
          </View>
        </View>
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
    padding: UI_CONFIG.spacing.lg,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: UI_CONFIG.spacing.xl,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: UI_CONFIG.spacing.lg,
  },
  errorTitle: {
    fontSize: UI_CONFIG.fontSize.large,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.dark,
    marginBottom: UI_CONFIG.spacing.sm,
  },
  errorText: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark + '80',
    textAlign: 'center',
    marginBottom: UI_CONFIG.spacing.lg,
  },
  retryButton: {
    backgroundColor: UI_CONFIG.colors.primary,
    paddingHorizontal: UI_CONFIG.spacing.lg,
    paddingVertical: UI_CONFIG.spacing.md,
    borderRadius: 8,
  },
  retryButtonText: {
    color: UI_CONFIG.colors.white,
    fontSize: UI_CONFIG.fontSize.medium,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: UI_CONFIG.spacing.lg,
  },
  taskName: {
    fontSize: UI_CONFIG.fontSize.xlarge,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.dark,
    flex: 1,
    marginRight: UI_CONFIG.spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: UI_CONFIG.spacing.sm,
    paddingVertical: UI_CONFIG.spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    color: UI_CONFIG.colors.white,
    fontSize: UI_CONFIG.fontSize.small,
    fontWeight: 'bold',
  },
  section: {
    backgroundColor: UI_CONFIG.colors.white,
    borderRadius: 12,
    padding: UI_CONFIG.spacing.lg,
    marginBottom: UI_CONFIG.spacing.md,
    shadowColor: UI_CONFIG.colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: UI_CONFIG.fontSize.large,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.dark,
    marginBottom: UI_CONFIG.spacing.md,
  },
  clientName: {
    fontSize: UI_CONFIG.fontSize.large,
    color: UI_CONFIG.colors.dark,
    fontWeight: '500',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: UI_CONFIG.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: UI_CONFIG.colors.dark + '10',
  },
  detailLabel: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark + '80',
    flex: 1,
  },
  detailValue: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  description: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark,
    lineHeight: 24,
  },
  actionButton: {
    backgroundColor: UI_CONFIG.colors.light,
    borderRadius: 8,
    padding: UI_CONFIG.spacing.md,
    marginBottom: UI_CONFIG.spacing.sm,
    alignItems: 'center',
    minHeight: UI_CONFIG.buttonMinSize,
    justifyContent: 'center',
  },
  primaryActionButton: {
    backgroundColor: UI_CONFIG.colors.primary,
  },
  actionButtonText: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark,
    fontWeight: '500',
  },
});

export default TaskDetailsScreen;
