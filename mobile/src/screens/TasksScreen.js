import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  ActivityIndicator,
  TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import odooClient from '../services/odooClient';
import authService from '../services/authService';
import { UI_CONFIG, TASK_STATUSES, ERROR_MESSAGES } from '../utils/config';
import moment from 'moment';

const TasksScreen = ({ navigation }) => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Charger les tâches au montage du composant
  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [])
  );

  // Filtrer les tâches quand la recherche ou le statut change
  useEffect(() => {
    filterTasks();
  }, [tasks, searchQuery, selectedStatus]);

  const loadTasks = async () => {
    try {
      setIsLoading(true);
      const today = moment().format('YYYY-MM-DD');
      const tasksData = await odooClient.getTasks(today);
      setTasks(tasksData);
    } catch (error) {
      console.error('Erreur lors du chargement des tâches:', error);
      Alert.alert('Erreur', ERROR_MESSAGES.NETWORK_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshTasks = async () => {
    try {
      setIsRefreshing(true);
      await loadTasks();
    } finally {
      setIsRefreshing(false);
    }
  };

  const filterTasks = () => {
    let filtered = tasks;

    // Filtrer par statut
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(task => task.state === selectedStatus);
    }

    // Filtrer par recherche
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(task => 
        task.name.toLowerCase().includes(query) ||
        (task.partner_id && task.partner_id[1] && task.partner_id[1].toLowerCase().includes(query))
      );
    }

    setFilteredTasks(filtered);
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

  const handleTaskPress = (task) => {
    navigation.navigate('TaskDetails', { taskId: task.id, task });
  };

  const renderTaskItem = ({ item: task }) => (
    <TouchableOpacity
      style={styles.taskCard}
      onPress={() => handleTaskPress(task)}
      activeOpacity={0.7}
    >
      <View style={styles.taskHeader}>
        <Text style={styles.taskName} numberOfLines={2}>
          {task.name}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(task.state) }]}>
          <Text style={styles.statusText}>
            {getStatusText(task.state)}
          </Text>
        </View>
      </View>

      {task.partner_id && (
        <Text style={styles.clientName} numberOfLines={1}>
          👤 {task.partner_id[1]}
        </Text>
      )}

      <View style={styles.taskDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📅 Date:</Text>
          <Text style={styles.detailValue}>
            {moment(task.date_planned).format('DD/MM/YYYY HH:mm')}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>⏱️ Durée:</Text>
          <Text style={styles.detailValue}>
            {task.planned_hours ? `${task.planned_hours}h` : 'Non définie'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>⚡ Priorité:</Text>
          <Text style={[styles.detailValue, { color: getPriorityColor(task.priority) }]}>
            {getPriorityText(task.priority)}
          </Text>
        </View>
      </View>

      {task.description && (
        <Text style={styles.taskDescription} numberOfLines={2}>
          {task.description}
        </Text>
      )}
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>📋</Text>
      <Text style={styles.emptyStateTitle}>Aucune tâche</Text>
      <Text style={styles.emptyStateText}>
        {selectedStatus === 'all' 
          ? 'Aucune tâche trouvée pour aujourd\'hui'
          : 'Aucune tâche trouvée avec ce statut'
        }
      </Text>
      <TouchableOpacity style={styles.refreshButton} onPress={loadTasks}>
        <Text style={styles.refreshButtonText}>Actualiser</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStatusFilter = () => (
    <View style={styles.statusFilter}>
      {[
        { key: 'all', label: 'Toutes' },
        { key: TASK_STATUSES.DRAFT, label: 'Brouillons' },
        { key: TASK_STATUSES.CONFIRMED, label: 'Confirmées' },
        { key: TASK_STATUSES.IN_PROGRESS, label: 'En cours' },
        { key: TASK_STATUSES.COMPLETED, label: 'Terminées' }
      ].map(({ key, label }) => (
        <TouchableOpacity
          key={key}
          style={[
            styles.statusFilterButton,
            selectedStatus === key && styles.statusFilterButtonActive
          ]}
          onPress={() => setSelectedStatus(key)}
        >
          <Text style={[
            styles.statusFilterButtonText,
            selectedStatus === key && styles.statusFilterButtonTextActive
          ]}>
            {label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={UI_CONFIG.colors.primary} />
          <Text style={styles.loadingText}>Chargement des tâches...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mes Tâches</Text>
        <Text style={styles.headerSubtitle}>
          {moment().format('dddd DD MMMM YYYY')}
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Rechercher une tâche..."
          placeholderTextColor={UI_CONFIG.colors.dark + '60'}
        />
      </View>

      {renderStatusFilter()}

      <FlatList
        data={filteredTasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshTasks}
            colors={[UI_CONFIG.colors.primary]}
            tintColor={UI_CONFIG.colors.primary}
          />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: UI_CONFIG.colors.light,
  },
  header: {
    padding: UI_CONFIG.spacing.lg,
    backgroundColor: UI_CONFIG.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: UI_CONFIG.colors.dark + '20',
  },
  headerTitle: {
    fontSize: UI_CONFIG.fontSize.xlarge,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.dark,
  },
  headerSubtitle: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark + '80',
    marginTop: UI_CONFIG.spacing.xs,
  },
  searchContainer: {
    padding: UI_CONFIG.spacing.lg,
    backgroundColor: UI_CONFIG.colors.white,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: UI_CONFIG.colors.dark + '30',
    borderRadius: 8,
    padding: UI_CONFIG.spacing.md,
    fontSize: UI_CONFIG.fontSize.medium,
    backgroundColor: UI_CONFIG.colors.light,
  },
  statusFilter: {
    flexDirection: 'row',
    paddingHorizontal: UI_CONFIG.spacing.lg,
    paddingVertical: UI_CONFIG.spacing.md,
    backgroundColor: UI_CONFIG.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: UI_CONFIG.colors.dark + '20',
  },
  statusFilterButton: {
    paddingHorizontal: UI_CONFIG.spacing.md,
    paddingVertical: UI_CONFIG.spacing.sm,
    marginRight: UI_CONFIG.spacing.sm,
    borderRadius: 20,
    backgroundColor: UI_CONFIG.colors.light,
  },
  statusFilterButtonActive: {
    backgroundColor: UI_CONFIG.colors.primary,
  },
  statusFilterButtonText: {
    fontSize: UI_CONFIG.fontSize.small,
    color: UI_CONFIG.colors.dark,
  },
  statusFilterButtonTextActive: {
    color: UI_CONFIG.colors.white,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: UI_CONFIG.spacing.lg,
    flexGrow: 1,
  },
  taskCard: {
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
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: UI_CONFIG.spacing.sm,
  },
  taskName: {
    fontSize: UI_CONFIG.fontSize.large,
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
  clientName: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark + '80',
    marginBottom: UI_CONFIG.spacing.sm,
  },
  taskDetails: {
    marginBottom: UI_CONFIG.spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: UI_CONFIG.spacing.xs,
  },
  detailLabel: {
    fontSize: UI_CONFIG.fontSize.small,
    color: UI_CONFIG.colors.dark + '60',
  },
  detailValue: {
    fontSize: UI_CONFIG.fontSize.small,
    color: UI_CONFIG.colors.dark,
    fontWeight: '500',
  },
  taskDescription: {
    fontSize: UI_CONFIG.fontSize.small,
    color: UI_CONFIG.colors.dark + '80',
    fontStyle: 'italic',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: UI_CONFIG.spacing.xl * 2,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: UI_CONFIG.spacing.lg,
  },
  emptyStateTitle: {
    fontSize: UI_CONFIG.fontSize.large,
    fontWeight: 'bold',
    color: UI_CONFIG.colors.dark,
    marginBottom: UI_CONFIG.spacing.sm,
  },
  emptyStateText: {
    fontSize: UI_CONFIG.fontSize.medium,
    color: UI_CONFIG.colors.dark + '80',
    textAlign: 'center',
    marginBottom: UI_CONFIG.spacing.lg,
  },
  refreshButton: {
    backgroundColor: UI_CONFIG.colors.primary,
    paddingHorizontal: UI_CONFIG.spacing.lg,
    paddingVertical: UI_CONFIG.spacing.md,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: UI_CONFIG.colors.white,
    fontSize: UI_CONFIG.fontSize.medium,
    fontWeight: 'bold',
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
});

export default TasksScreen;
