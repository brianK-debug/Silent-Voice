import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as tf from '@tensorflow/tfjs';
import { bundleResourceIO } from '@tensorflow/tfjs-react-native';

// Import screens
import HomeScreen from './src/screens/HomeScreen';
import RecognitionScreen from './src/screens/RecognitionScreen';
import TutorialsScreen from './src/screens/TutorialsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Import components
import TabBarIcon from './src/components/TabBarIcon';

// Import contexts
import { SettingsProvider, useSettings } from './src/contexts/SettingsContext';

// Import types
import { RootStackParamList, TabParamList } from './src/types/navigation';

// Initialize TensorFlow.js
const initTensorFlow = async () => {
  try {
    await tf.ready();
    console.log('TensorFlow.js is ready');
  } catch (error) {
    console.error('Failed to initialize TensorFlow.js:', error);
  }
};

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const TabNavigator = () => {
  const { settings } = useSettings();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: settings.isDarkMode ? '#1C1C1E' : '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: settings.isDarkMode ? '#38383A' : '#E5E5EA',
        },
        headerStyle: {
          backgroundColor: settings.isDarkMode ? '#000000' : '#FFFFFF',
        },
        headerTintColor: settings.isDarkMode ? '#FFFFFF' : '#000000',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="home" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Recognition"
        component={RecognitionScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="camera" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Tutorials"
        component={TutorialsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="book" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="settings" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const AppContent = () => {
  const { settings } = useSettings();

  useEffect(() => {
    initTensorFlow();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <StatusBar
            barStyle={settings.isDarkMode ? 'light-content' : 'dark-content'}
            backgroundColor={settings.isDarkMode ? '#000000' : '#FFFFFF'}
          />
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
            }}
          >
            <Stack.Screen name="Main" component={TabNavigator} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

const App = () => {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
};

export default App; 