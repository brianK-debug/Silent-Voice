import os
import cv2
import numpy as np
import pandas as pd
from typing import Tuple, List, Dict, Optional
from pathlib import Path
from sklearn.model_selection import train_test_split
from .hand_detector import HandDetector

class SignLanguageDataProcessor:
    def __init__(
        self,
        data_dir: str,
        sequence_length: int = 30,
        image_size: Tuple[int, int] = (64, 64),
        test_size: float = 0.2,
        val_size: float = 0.1,
        random_state: int = 42
    ):
        """
        Initialize the data processor for sign language dataset.
        
        Args:
            data_dir: Directory containing the sign language dataset
            sequence_length: Number of frames in each sequence
            image_size: Target size for processed images (height, width)
            test_size: Proportion of data to use for testing
            val_size: Proportion of training data to use for validation
            random_state: Random seed for reproducibility
        """
        self.data_dir = Path(data_dir)
        self.sequence_length = sequence_length
        self.image_size = image_size
        self.test_size = test_size
        self.val_size = val_size
        self.random_state = random_state
        
        self.hand_detector = HandDetector(static_mode=True)
        self.classes = self._get_classes()
        self.class_to_idx = {cls: idx for idx, cls in enumerate(self.classes)}

    def _get_classes(self) -> List[str]:
        """Get list of sign language classes from data directory."""
        return sorted([d.name for d in self.data_dir.iterdir() if d.is_dir()])

    def _load_video(self, video_path: Path) -> List[np.ndarray]:
        """
        Load frames from a video file.
        
        Args:
            video_path: Path to the video file
            
        Returns:
            List of video frames as numpy arrays
        """
        frames = []
        cap = cv2.VideoCapture(str(video_path))
        
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break
            frames.append(frame)
            
        cap.release()
        return frames

    def _process_frame(
        self,
        frame: np.ndarray,
        draw_landmarks: bool = False
    ) -> Tuple[Optional[np.ndarray], Optional[np.ndarray]]:
        """
        Process a single frame to extract hand landmarks and ROI.
        
        Args:
            frame: Input frame
            draw_landmarks: Whether to draw landmarks on the frame
            
        Returns:
            Tuple containing:
            - Processed frame with landmarks (if draw_landmarks=True)
            - Normalized landmarks array
        """
        # Detect hands
        processed_frame, hands_data = self.hand_detector.detect_hands(
            frame,
            draw=draw_landmarks
        )
        
        if not hands_data:
            return None, None
            
        # Use the first detected hand
        landmarks = hands_data[0]['landmarks']
        
        # Get hand ROI
        roi = self.hand_detector.get_hand_roi(frame, landmarks)
        if roi is None:
            return None, None
            
        # Resize ROI to target size
        roi = cv2.resize(roi, self.image_size)
        
        # Normalize landmarks
        norm_landmarks = self.hand_detector.normalize_landmarks(
            landmarks,
            frame.shape[:2]
        )
        
        return roi, norm_landmarks

    def _create_sequence(
        self,
        frames: List[np.ndarray],
        label: str
    ) -> Optional[Dict]:
        """
        Create a sequence of processed frames for a sign.
        
        Args:
            frames: List of video frames
            label: Sign language class label
            
        Returns:
            Dictionary containing processed sequence data
        """
        processed_frames = []
        landmarks_sequence = []
        
        for frame in frames:
            roi, landmarks = self._process_frame(frame)
            if roi is not None and landmarks is not None:
                processed_frames.append(roi)
                landmarks_sequence.append(landmarks)
        
        if len(processed_frames) < self.sequence_length:
            return None
            
        # Sample frames to match sequence length
        indices = np.linspace(
            0,
            len(processed_frames) - 1,
            self.sequence_length,
            dtype=int
        )
        
        sequence = {
            'frames': np.array([processed_frames[i] for i in indices]),
            'landmarks': np.array([landmarks_sequence[i] for i in indices]),
            'label': label,
            'label_idx': self.class_to_idx[label]
        }
        
        return sequence

    def prepare_dataset(
        self,
        output_dir: str,
        draw_landmarks: bool = False
    ) -> Tuple[Dict[str, np.ndarray], Dict[str, List[int]]]:
        """
        Prepare the sign language dataset for training.
        
        Args:
            output_dir: Directory to save processed data
            draw_landmarks: Whether to draw landmarks on frames
            
        Returns:
            Tuple containing:
            - Dictionary of processed data arrays
            - Dictionary of data splits (train, val, test)
        """
        output_dir = Path(output_dir)
        output_dir.mkdir(parents=True, exist_ok=True)
        
        sequences = []
        labels = []
        
        # Process each class
        for class_name in self.classes:
            class_dir = self.data_dir / class_name
            print(f"Processing class: {class_name}")
            
            # Process each video in the class
            for video_path in class_dir.glob("*.mp4"):
                frames = self._load_video(video_path)
                sequence = self._create_sequence(frames, class_name)
                
                if sequence is not None:
                    sequences.append(sequence)
                    labels.append(sequence['label_idx'])
        
        # Convert to numpy arrays
        X = np.array([seq['frames'] for seq in sequences])
        y = np.array(labels)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y,
            test_size=self.test_size,
            random_state=self.random_state,
            stratify=y
        )
        
        X_train, X_val, y_train, y_val = train_test_split(
            X_train, y_train,
            test_size=self.val_size,
            random_state=self.random_state,
            stratify=y_train
        )
        
        # Save processed data
        np.save(output_dir / 'X_train.npy', X_train)
        np.save(output_dir / 'X_val.npy', X_val)
        np.save(output_dir / 'X_test.npy', X_test)
        np.save(output_dir / 'y_train.npy', y_train)
        np.save(output_dir / 'y_val.npy', y_val)
        np.save(output_dir / 'y_test.npy', y_test)
        
        # Save class mapping
        pd.DataFrame({
            'class': self.classes,
            'index': list(range(len(self.classes)))
        }).to_csv(output_dir / 'class_mapping.csv', index=False)
        
        # Create data splits dictionary
        splits = {
            'train': list(range(len(X_train))),
            'val': list(range(len(X_train), len(X_train) + len(X_val))),
            'test': list(range(len(X_train) + len(X_val), len(X)))
        }
        
        return {
            'X': X,
            'y': y,
            'landmarks': np.array([seq['landmarks'] for seq in sequences])
        }, splits

    def load_processed_data(
        self,
        data_dir: str
    ) -> Tuple[Dict[str, np.ndarray], Dict[str, List[int]]]:
        """
        Load preprocessed dataset.
        
        Args:
            data_dir: Directory containing processed data
            
        Returns:
            Tuple containing:
            - Dictionary of loaded data arrays
            - Dictionary of data splits
        """
        data_dir = Path(data_dir)
        
        # Load data arrays
        data = {
            'X_train': np.load(data_dir / 'X_train.npy'),
            'X_val': np.load(data_dir / 'X_val.npy'),
            'X_test': np.load(data_dir / 'X_test.npy'),
            'y_train': np.load(data_dir / 'y_train.npy'),
            'y_val': np.load(data_dir / 'y_val.npy'),
            'y_test': np.load(data_dir / 'y_test.npy')
        }
        
        # Load class mapping
        class_mapping = pd.read_csv(data_dir / 'class_mapping.csv')
        self.classes = class_mapping['class'].tolist()
        self.class_to_idx = dict(zip(class_mapping['class'], class_mapping['index']))
        
        # Create splits dictionary
        splits = {
            'train': list(range(len(data['X_train']))),
            'val': list(range(len(data['X_train']), len(data['X_train']) + len(data['X_val']))),
            'test': list(range(len(data['X_train']) + len(data['X_val']), len(data['X_train']) + len(data['X_val']) + len(data['X_test'])))
        }
        
        return data, splits 