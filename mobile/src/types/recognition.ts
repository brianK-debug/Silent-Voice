export interface RecognitionResult {
  sign: string;
  confidence: number;
  timestamp: number;
}

export interface RecognitionSettings {
  isTtsEnabled: boolean;
  confidenceThreshold: number;
  language: string;
  modelPath: string;
}

export interface RecognitionState {
  isModelReady: boolean;
  isProcessing: boolean;
  currentResult: RecognitionResult | null;
  settings: RecognitionSettings;
  error: string | null;
} 