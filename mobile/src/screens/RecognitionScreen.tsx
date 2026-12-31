import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import { useIsFocused } from '@react-navigation/native';
import Tts from 'react-native-tts';
import * as tf from '@tensorflow/tfjs';
import { bundleResourceIO } from '@tensorflow/tfjs-react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Import types
import { RecognitionResult } from '../types/recognition';

const RecognitionScreen: React.FC = () => {
  const isDarkMode = useColorScheme() === 'dark';
  const isFocused = useIsFocused();
  const camera = useRef<Camera>(null);
  const devices = useCameraDevices();
  const device = devices.back;

  const [hasPermission, setHasPermission] = useState(false);
  const [isModelReady, setIsModelReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTtsEnabled, setIsTtsEnabled] = useState(true);
  const [currentSign, setCurrentSign] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0);

  // Initialize TensorFlow.js and load model
  useEffect(() => {
    const initializeTf = async () => {
      try {
        await tf.ready();
        const model = await tf.loadLayersModel(
          bundleResourceIO('model/model.json', 'model/weights.bin')
        );
        setIsModelReady(true);
      } catch (error) {
        console.error('Failed to load model:', error);
        Alert.alert(
          'Error',
          'Failed to load the sign language recognition model. Please try again later.'
        );
      }
    };

    initializeTf();
  }, []);

  // Request camera permission
  useEffect(() => {
    const requestPermission = async () => {
      const cameraPermission = await Camera.requestCameraPermission();
      setHasPermission(cameraPermission === 'authorized');
    };

    requestPermission();
  }, []);

  // Initialize TTS
  useEffect(() => {
    const initTts = async () => {
      try {
        await Tts.getInitStatus();
        await Tts.setDefaultLanguage('en-US');
      } catch (error) {
        console.error('TTS initialization failed:', error);
        setIsTtsEnabled(false);
      }
    };

    initTts();
  }, []);

  const processFrame = async (frame: any) => {
    if (!isModelReady || isProcessing) return;

    try {
      setIsProcessing(true);

      // Convert frame to tensor
      const imageTensor = tf.browser.fromPixels(frame);
      const resized = tf.image.resizeBilinear(imageTensor, [64, 64]);
      const normalized = resized.div(255.0);
      const batched = normalized.expandDims(0);

      // Perform inference
      const predictions = await model.predict(batched);
      const scores = await predictions.data();
      const maxScore = Math.max(...scores);
      const predictedClass = scores.indexOf(maxScore);

      // Update state with recognition result
      if (maxScore > 0.7) {
        const sign = classNames[predictedClass];
        setCurrentSign(sign);
        setConfidence(maxScore);

        // Speak the recognized sign
        if (isTtsEnabled) {
          Tts.speak(sign);
        }
      }

      // Cleanup tensors
      tf.dispose([imageTensor, resized, normalized, batched, predictions]);
    } catch (error) {
      console.error('Frame processing error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleTts = () => {
    setIsTtsEnabled(!isTtsEnabled);
  };

  if (!hasPermission) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={[styles.text, { color: isDarkMode ? '#FFFFFF' : '#000000' }]}>
          Camera permission is required
        </Text>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isFocused}
        format={device.formats[0]}
        fps={30}
        onFrameProcessed={processFrame}
      />

      <View style={styles.overlay}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.ttsButton}
            onPress={toggleTts}
          >
            <Icon
              name={isTtsEnabled ? 'volume-high' : 'volume-off'}
              size={24}
              color={isDarkMode ? '#FFFFFF' : '#000000'}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.resultContainer}>
          {currentSign && (
            <>
              <Text
                style={[
                  styles.signText,
                  { color: isDarkMode ? '#FFFFFF' : '#000000' },
                ]}
              >
                {currentSign}
              </Text>
              <Text
                style={[
                  styles.confidenceText,
                  { color: isDarkMode ? '#CCCCCC' : '#666666' },
                ]}
              >
                Confidence: {(confidence * 100).toFixed(1)}%
              </Text>
            </>
          )}
        </View>

        {isProcessing && (
          <View style={styles.processingOverlay}>
            <ActivityIndicator size="large" color="#007AFF" />
          </View>
        )}
      </View>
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
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 20,
  },
  ttsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  signText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  confidenceText: {
    fontSize: 16,
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 16,
  },
});

export default RecognitionScreen; 