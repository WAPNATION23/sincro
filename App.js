import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, ActivityIndicator, StyleSheet } from 'react-native';

import { AppProvider, useApp } from './src/context/AppContext';
import ChatBubble from './src/components/ChatBubble';
import OnboardingScreen from './src/screens/OnboardingScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import CalendarioScreen from './src/screens/CalendarioScreen';
import FinanzasScreen from './src/screens/FinanzasScreen';
import ConfigScreen from './src/screens/ConfigScreen';
import ChatScreen from './src/screens/ChatScreen';
import VinculacionScreen from './src/screens/VinculacionScreen';
import MetasScreen from './src/screens/MetasScreen';
import RuletaScreen from './src/screens/RuletaScreen';
import FechasScreen from './src/screens/FechasScreen';
import MasScreen from './src/screens/MasScreen';
import EscuchaJuntosScreen from './src/screens/EscuchaJuntosScreen';
import AlbumScreen from './src/screens/AlbumScreen';
import UbicacionScreen from './src/screens/UbicacionScreen';
import MiniJuegosScreen from './src/screens/MiniJuegosScreen';
import GusanoBattleScreen from './src/screens/GusanoBattleScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({ emoji, focused }) => (
  <View style={[styles.tabIconContainer, focused && styles.tabIconContainerActive]}>
    <Text style={[styles.tabIcon, focused && styles.tabIconActive]}>{emoji}</Text>
  </View>
);

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <View style={styles.loadingContent}>
        <Text style={styles.loadingEmoji}>💕</Text>
        <Text style={styles.loadingTitle}>Sincro</Text>
        <Text style={styles.loadingSubtitle}>Tu agenda de pareja</Text>
        <ActivityIndicator size="large" color="#FFFFFF" style={{ marginTop: 30 }} />
      </View>
    </View>
  );
}

// Stack para la sección "Más"
function MasStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#6366F1',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen 
        name="MasMenu" 
        component={MasScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Metas" 
        component={MetasScreen}
        options={{ 
          title: '🎯 Metas',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Fechas" 
        component={FechasScreen}
        options={{ 
          title: '💕 Fechas',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Ruleta" 
        component={RuletaScreen}
        options={{ 
          title: '🎲 Ruleta',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="EscuchaJuntos" 
        component={EscuchaJuntosScreen}
        options={{ 
          title: '🎵 Escucha Juntos',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Album" 
        component={AlbumScreen}
        options={{ 
          title: '📸 Álbum',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Ubicacion" 
        component={UbicacionScreen}
        options={{ 
          title: '📍 Ubicación',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Config" 
        component={ConfigScreen}
        options={{ 
          title: '⚙️ Config',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="MiniJuegos" 
        component={MiniJuegosScreen}
        options={{ 
          title: '🎮 Mini Juegos',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="GusanoBattle" 
        component={GusanoBattleScreen}
        options={{ 
          title: '🐍 Gusano Battle',
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#6366F1',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          elevation: 25,
          shadowColor: '#6366F1',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.15,
          shadowRadius: 16,
          height: 88,
          paddingTop: 8,
          paddingBottom: 28,
          paddingHorizontal: 8,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginTop: 4,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Inicio',
          tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} />
        }}
      />
      <Tab.Screen
        name="Calendario" 
        component={CalendarioScreen}
        options={{
          tabBarLabel: 'Agenda',
          tabBarIcon: ({ focused }) => <TabIcon emoji="📅" focused={focused} />
        }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          tabBarLabel: 'Chat',
          tabBarIcon: ({ focused }) => <TabIcon emoji="💬" focused={focused} />
        }}
      />
      <Tab.Screen
        name="Finanzas"
        component={FinanzasScreen}
        options={{
          tabBarLabel: 'Dinero',
          tabBarIcon: ({ focused }) => <TabIcon emoji="💰" focused={focused} />
        }}
      />
      <Tab.Screen
        name="Mas"
        component={MasStack}
        options={{
          tabBarLabel: 'Más',
          tabBarIcon: ({ focused }) => <TabIcon emoji="✨" focused={focused} />
        }}
      />
    </Tab.Navigator>
  );
}

function MainApp() {
  const { isLoading, vinculado, hasSeenOnboarding, setHasSeenOnboarding } = useApp();

  if (isLoading) {
    return <LoadingScreen />;
  }

  // Mostrar onboarding solo la primera vez
  if (!hasSeenOnboarding) {
    return <OnboardingScreen onComplete={() => setHasSeenOnboarding(true)} />;
  }

  if (!vinculado) {
    return <VinculacionScreen />;
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <MainTabs />
      <ChatBubble />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AppProvider>
      <StatusBar style="light" />
      <MainApp />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#6366F1',
  },
  loadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingEmoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  loadingTitle: {
    fontSize: 42,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  loadingSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
    fontWeight: '500',
  },
  tabIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  tabIconContainerActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    transform: [{ scale: 1.1 }],
  },
  tabIcon: {
    fontSize: 24,
  },
  tabIconActive: {
    fontSize: 26,
  },
});
