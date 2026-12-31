import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSettings } from '../contexts/SettingsContext';

const SettingsScreen: React.FC = () => {
  const { settings, updateSettings } = useSettings();

  const handleToggle = async (key: keyof typeof settings) => {
    try {
      await updateSettings({ [key]: !settings[key] });
    } catch (error) {
      Alert.alert('Error', 'Failed to update setting.');
    }
  };

  const handleModelQualityChange = async (quality: typeof settings.modelQuality) => {
    try {
      await updateSettings({ modelQuality: quality });
    } catch (error) {
      Alert.alert('Error', 'Failed to update model quality.');
    }
  };

  const handleLanguageChange = async (language: string) => {
    try {
      await updateSettings({ language });
    } catch (error) {
      Alert.alert('Error', 'Failed to update language.');
    }
  };

  const renderSettingItem = (
    title: string,
    description: string,
    icon: string,
    action: React.ReactNode
  ) => (
    <View
      style={[
        styles.settingItem,
        { backgroundColor: settings.isDarkMode ? '#1C1C1E' : '#FFFFFF' },
      ]}
    >
      <View style={styles.settingIcon}>
        <Icon
          name={icon}
          size={24}
          color={settings.isDarkMode ? '#FFFFFF' : '#007AFF'}
        />
      </View>
      <View style={styles.settingInfo}>
        <Text
          style={[
            styles.settingTitle,
            { color: settings.isDarkMode ? '#FFFFFF' : '#000000' },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.settingDescription,
            { color: settings.isDarkMode ? '#CCCCCC' : '#666666' },
          ]}
        >
          {description}
        </Text>
      </View>
      {action}
    </View>
  );

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: settings.isDarkMode ? '#000000' : '#F2F2F7' },
      ]}
    >
      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: settings.isDarkMode ? '#FFFFFF' : '#000000' },
          ]}
        >
          Recognition Settings
        </Text>
        {renderSettingItem(
          'Model Quality',
          'Adjust model accuracy and performance',
          'tune',
          <View style={styles.qualityButtons}>
            {(['low', 'medium', 'high'] as const).map((quality) => (
              <TouchableOpacity
                key={quality}
                style={[
                  styles.qualityButton,
                  settings.modelQuality === quality && styles.selectedQuality,
                ]}
                onPress={() => handleModelQualityChange(quality)}
              >
                <Text
                  style={[
                    styles.qualityButtonText,
                    settings.modelQuality === quality && styles.selectedQualityText,
                  ]}
                >
                  {quality.charAt(0).toUpperCase() + quality.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        {renderSettingItem(
          'Confidence Threshold',
          'Minimum confidence for sign recognition',
          'chart-line',
          <Text style={styles.confidenceText}>
            {(settings.confidenceThreshold * 100).toFixed(0)}%
          </Text>
        )}
      </View>

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: settings.isDarkMode ? '#FFFFFF' : '#000000' },
          ]}
        >
          Accessibility
        </Text>
        {renderSettingItem(
          'Text-to-Speech',
          'Enable voice output for recognized signs',
          'volume-high',
          <Switch
            value={settings.isTtsEnabled}
            onValueChange={() => handleToggle('isTtsEnabled')}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={settings.isTtsEnabled ? '#007AFF' : '#f4f3f4'}
          />
        )}
        {renderSettingItem(
          'Dark Mode',
          'Use dark theme throughout the app',
          'theme-light-dark',
          <Switch
            value={settings.isDarkMode}
            onValueChange={() => handleToggle('isDarkMode')}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={settings.isDarkMode ? '#007AFF' : '#f4f3f4'}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: settings.isDarkMode ? '#FFFFFF' : '#000000' },
          ]}
        >
          Language
        </Text>
        {renderSettingItem(
          'Sign Language',
          'Select your preferred sign language',
          'translate',
          <TouchableOpacity
            style={styles.languageButton}
            onPress={() => {
              Alert.alert(
                'Select Language',
                'Choose your preferred sign language',
                [
                  { text: 'American Sign Language (ASL)', onPress: () => handleLanguageChange('en-US') },
                  { text: 'British Sign Language (BSL)', onPress: () => handleLanguageChange('en-GB') },
                  { text: 'Cancel', style: 'cancel' },
                ]
              );
            }}
          >
            <Text style={styles.languageButtonText}>
              {settings.language === 'en-US' ? 'ASL' : 'BSL'}
            </Text>
            <Icon name="chevron-right" size={20} color="#007AFF" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: settings.isDarkMode ? '#FFFFFF' : '#000000' },
          ]}
        >
          General
        </Text>
        {renderSettingItem(
          'Auto-save',
          'Automatically save recognition history',
          'content-save',
          <Switch
            value={settings.autoSave}
            onValueChange={() => handleToggle('autoSave')}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={settings.autoSave ? '#007AFF' : '#f4f3f4'}
          />
        )}
        {renderSettingItem(
          'Notifications',
          'Enable push notifications',
          'bell',
          <Switch
            value={settings.notifications}
            onValueChange={() => handleToggle('notifications')}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={settings.notifications ? '#007AFF' : '#f4f3f4'}
          />
        )}
      </View>
    </ScrollView>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginHorizontal: 16,
    marginVertical: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#C6C6C8',
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
  },
  qualityButtons: {
    flexDirection: 'row',
    backgroundColor: '#E5E5EA',
    borderRadius: 8,
    padding: 2,
  },
  qualityButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  selectedQuality: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  qualityButtonText: {
    fontSize: 12,
    color: '#666666',
  },
  selectedQualityText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  confidenceText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5E5EA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  languageButtonText: {
    fontSize: 14,
    color: '#007AFF',
    marginRight: 4,
  },
});

export default SettingsScreen; 