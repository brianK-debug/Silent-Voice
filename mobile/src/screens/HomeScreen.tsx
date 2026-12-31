import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { HomeScreenNavigationProp } from '../types/navigation';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const isDarkMode = useColorScheme() === 'dark';

  const menuItems = [
    {
      title: 'Start Recognition',
      description: 'Begin real-time sign language recognition',
      icon: 'camera',
      screen: 'Recognition',
    },
    {
      title: 'Learn Signs',
      description: 'Browse our sign language tutorial library',
      icon: 'book',
      screen: 'Tutorials',
    },
    {
      title: 'Settings',
      description: 'Customize app preferences and accessibility',
      icon: 'settings',
      screen: 'Settings',
    },
  ];

  const handleMenuPress = (screen: string) => {
    navigation.navigate('Main', {
      screen,
    });
  };

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: isDarkMode ? '#000000' : '#FFFFFF' },
      ]}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <Text
          style={[
            styles.title,
            { color: isDarkMode ? '#FFFFFF' : '#000000' },
          ]}
        >
          SilentVoice
        </Text>
        <Text
          style={[
            styles.subtitle,
            { color: isDarkMode ? '#CCCCCC' : '#666666' },
          ]}
        >
          Sign Language Recognition
        </Text>
      </View>

      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.menuItem,
              {
                backgroundColor: isDarkMode ? '#1C1C1E' : '#F2F2F7',
              },
            ]}
            onPress={() => handleMenuPress(item.screen)}
          >
            <View style={styles.menuIconContainer}>
              <Icon
                name={item.icon}
                size={24}
                color={isDarkMode ? '#FFFFFF' : '#007AFF'}
              />
            </View>
            <View style={styles.menuTextContainer}>
              <Text
                style={[
                  styles.menuTitle,
                  { color: isDarkMode ? '#FFFFFF' : '#000000' },
                ]}
              >
                {item.title}
              </Text>
              <Text
                style={[
                  styles.menuDescription,
                  { color: isDarkMode ? '#CCCCCC' : '#666666' },
                ]}
              >
                {item.description}
              </Text>
            </View>
            <Icon
              name="chevron-right"
              size={24}
              color={isDarkMode ? '#666666' : '#CCCCCC'}
            />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.infoContainer}>
        <Text
          style={[
            styles.infoTitle,
            { color: isDarkMode ? '#FFFFFF' : '#000000' },
          ]}
        >
          About SilentVoice
        </Text>
        <Text
          style={[
            styles.infoText,
            { color: isDarkMode ? '#CCCCCC' : '#666666' },
          ]}
        >
          SilentVoice is a powerful sign language recognition app that helps you
          communicate through sign language. Using advanced machine learning
          technology, it can recognize and translate sign language gestures in
          real-time.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
  },
  menuContainer: {
    marginBottom: 30,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },
  menuDescription: {
    fontSize: 14,
  },
  infoContainer: {
    marginTop: 20,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 15,
    lineHeight: 22,
  },
});

export default HomeScreen; 