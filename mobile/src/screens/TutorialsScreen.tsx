import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { TutorialScreenNavigationProp } from '../types/navigation';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface Tutorial {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  thumbnail: string;
  videoUrl: string;
}

const mockTutorials: Tutorial[] = [
  {
    id: '1',
    title: 'Basic Alphabet Signs',
    description: 'Learn the sign language alphabet and how to fingerspell words.',
    category: 'Basics',
    difficulty: 'beginner',
    thumbnail: 'https://example.com/alphabet.jpg',
    videoUrl: 'https://example.com/alphabet.mp4',
  },
  {
    id: '2',
    title: 'Common Greetings',
    description: 'Master essential greeting signs like hello, goodbye, and thank you.',
    category: 'Basics',
    difficulty: 'beginner',
    thumbnail: 'https://example.com/greetings.jpg',
    videoUrl: 'https://example.com/greetings.mp4',
  },
  {
    id: '3',
    title: 'Numbers 1-10',
    description: 'Learn how to sign numbers from one to ten.',
    category: 'Basics',
    difficulty: 'beginner',
    thumbnail: 'https://example.com/numbers.jpg',
    videoUrl: 'https://example.com/numbers.mp4',
  },
  // Add more tutorials as needed
];

const TutorialsScreen: React.FC = () => {
  const navigation = useNavigation<TutorialScreenNavigationProp>();
  const isDarkMode = useColorScheme() === 'dark';
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    // Simulate loading tutorials from an API
    const loadTutorials = async () => {
      try {
        // In a real app, this would be an API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setTutorials(mockTutorials);
      } catch (error) {
        console.error('Failed to load tutorials:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTutorials();
  }, []);

  const categories = ['All', ...new Set(tutorials.map(t => t.category))];

  const filteredTutorials = selectedCategory === 'All'
    ? tutorials
    : tutorials.filter(t => t.category === selectedCategory);

  const renderTutorialItem = ({ item }: { item: Tutorial }) => (
    <TouchableOpacity
      style={[
        styles.tutorialCard,
        { backgroundColor: isDarkMode ? '#1C1C1E' : '#FFFFFF' },
      ]}
      onPress={() => navigation.navigate('Tutorial', { id: item.id, title: item.title })}
    >
      <Image
        source={{ uri: item.thumbnail }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <View style={styles.tutorialInfo}>
        <Text
          style={[
            styles.tutorialTitle,
            { color: isDarkMode ? '#FFFFFF' : '#000000' },
          ]}
        >
          {item.title}
        </Text>
        <Text
          style={[
            styles.tutorialDescription,
            { color: isDarkMode ? '#CCCCCC' : '#666666' },
          ]}
        >
          {item.description}
        </Text>
        <View style={styles.tutorialMeta}>
          <View style={styles.categoryContainer}>
            <Icon
              name="tag"
              size={14}
              color={isDarkMode ? '#CCCCCC' : '#666666'}
            />
            <Text
              style={[
                styles.categoryText,
                { color: isDarkMode ? '#CCCCCC' : '#666666' },
              ]}
            >
              {item.category}
            </Text>
          </View>
          <View style={styles.difficultyContainer}>
            <Icon
              name="signal"
              size={14}
              color={getDifficultyColor(item.difficulty)}
            />
            <Text
              style={[
                styles.difficultyText,
                { color: getDifficultyColor(item.difficulty) },
              ]}
            >
              {item.difficulty}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return '#4CAF50';
      case 'intermediate':
        return '#FFC107';
      case 'advanced':
        return '#F44336';
      default:
        return isDarkMode ? '#CCCCCC' : '#666666';
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? '#000000' : '#F2F2F7' }]}>
      <FlatList
        data={categories}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesList}
        contentContainerStyle={styles.categoriesContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.categoryButton,
              selectedCategory === item && styles.selectedCategory,
              { backgroundColor: isDarkMode ? '#1C1C1E' : '#FFFFFF' },
            ]}
            onPress={() => setSelectedCategory(item)}
          >
            <Text
              style={[
                styles.categoryButtonText,
                selectedCategory === item && styles.selectedCategoryText,
                { color: isDarkMode ? '#FFFFFF' : '#000000' },
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        )}
        keyExtractor={item => item}
      />

      <FlatList
        data={filteredTutorials}
        renderItem={renderTutorialItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.tutorialsList}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesList: {
    maxHeight: 50,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  selectedCategory: {
    backgroundColor: '#007AFF',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },
  tutorialsList: {
    padding: 16,
  },
  tutorialCard: {
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  thumbnail: {
    width: '100%',
    height: 200,
  },
  tutorialInfo: {
    padding: 16,
  },
  tutorialTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tutorialDescription: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  tutorialMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 12,
    marginLeft: 4,
  },
  difficultyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  difficultyText: {
    fontSize: 12,
    marginLeft: 4,
    textTransform: 'capitalize',
  },
});

export default TutorialsScreen; 