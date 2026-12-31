# SilentVoice - Sign Language Recognition System

SilentVoice is a full-stack sign language recognition system that uses deep learning to translate sign language gestures into text and speech in real-time. The system consists of a React Native mobile application and a Python-based deep learning model.

## Features

- Real-time sign language gesture recognition
- Support for multiple sign languages (ASL, BSL, etc.)
- Camera-based gesture capture and processing
- Text-to-speech conversion of recognized signs
- Educational tutorials and gesture library
- Customizable settings and accessibility options
- Offline-first architecture with optional cloud sync

## Project Structure

```
SilentVoice/
├── mobile/                 # React Native mobile app
│   ├── src/               # Source code
│   ├── __tests__/        # Test files
│   └── App.tsx           # Root component
└── backend/               # Python backend
    ├── data/             # Dataset and preprocessing
    ├── models/           # Model architecture and training
    └── utils/            # Helper functions
```

## Prerequisites

### Mobile App Development
- Node.js (v16 or higher)
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)
- CocoaPods (for iOS dependencies)

### Backend Development
- Python 3.8+
- TensorFlow 2.x
- MediaPipe
- CUDA-compatible GPU (recommended for training)

## Installation

### Mobile App Setup

1. Install dependencies:
```bash
cd mobile
npm install
```

2. iOS setup (macOS only):
```bash
cd ios
pod install
```

3. Start the development server:
```bash
npm start
```

4. Run on Android:
```bash
npm run android
```

5. Run on iOS (macOS only):
```bash
npm run ios
```

### Backend Setup

1. Create a virtual environment:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Download and prepare the dataset:
```bash
python scripts/prepare_dataset.py
```

4. Train the model:
```bash
python scripts/train_model.py
```

## Development

### Mobile App Development
- The app is built using React Native with TypeScript
- Uses React Navigation for screen management
- Implements TensorFlow Lite for on-device inference
- Uses React Native Vision Camera for camera access
- Implements React Native TTS for text-to-speech

### Backend Development
- Model training uses TensorFlow and MediaPipe
- Implements CNN-LSTM architecture for gesture recognition
- Uses data augmentation for improved model robustness
- Exports trained model to TensorFlow Lite format

## Testing

### Mobile App Testing
```bash
cd mobile
npm test
```

### Backend Testing
```bash
cd backend
pytest
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- MediaPipe for hand landmark detection
- TensorFlow team for the machine learning framework
- React Native community for the mobile development framework

## Contact

For questions and support, please open an issue in the repository. 