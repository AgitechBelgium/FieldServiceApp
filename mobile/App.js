import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'react-native';
import authService from './src/services/authService';
import { UI_CONFIG } from './src/utils/config';

// Import des écrans
import LoginScreen from './src/screens/LoginScreen';
import TasksScreen from './src/screens/TasksScreen';
import TaskDetailsScreen from './src/screens/TaskDetailsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Navigation principale avec onglets
const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: UI_CONFIG.colors.white,
          borderTopColor: UI_CONFIG.colors.dark + '20',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: UI_CONFIG.fontSize.small,
          fontWeight: '600',
        },
        tabBarActiveTintColor: UI_CONFIG.colors.primary,
        tabBarInactiveTintColor: UI_CONFIG.colors.dark + '60',
        headerStyle: {
          backgroundColor: UI_CONFIG.colors.primary,
        },
        headerTintColor: UI_CONFIG.colors.white,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Tab.Screen
        name="Tasks"
        component={TasksScreen}
        options={{
          title: 'Mes Tâches',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>📋</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>👤</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Navigation principale de l'application
const AppNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen
        name="TaskDetails"
        component={TaskDetailsScreen}
        options={{
          headerShown: true,
          title: 'Détails de la tâche',
          headerStyle: {
            backgroundColor: UI_CONFIG.colors.primary,
          },
          headerTintColor: UI_CONFIG.colors.white,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      />
    </Stack.Navigator>
  );
};

// Composant principal de l'application
const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const isLoggedIn = await authService.isLoggedIn();
      setIsAuthenticated(isLoggedIn);
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'authentification:', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: UI_CONFIG.colors.light,
      }}>
        <Text style={{
          fontSize: UI_CONFIG.fontSize.large,
          color: UI_CONFIG.colors.dark,
        }}>
          Chargement...
        </Text>
      </View>
    );
  }

  return (
    <PaperProvider>
      <StatusBar
        barStyle="light-content"
        backgroundColor={UI_CONFIG.colors.primary}
      />
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </PaperProvider>
  );
};

export default App;
