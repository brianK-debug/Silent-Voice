import cv2
import mediapipe as mp
import numpy as np
from typing import Tuple, List, Optional, Dict

class HandDetector:
    def __init__(
        self,
        static_mode: bool = False,
        max_hands: int = 2,
        min_detection_confidence: float = 0.5,
        min_tracking_confidence: float = 0.5
    ):
        """
        Initialize the hand detector using MediaPipe.
        
        Args:
            static_mode: Whether to treat the input images as a batch of static images
            max_hands: Maximum number of hands to detect
            min_detection_confidence: Minimum confidence value for hand detection
            min_tracking_confidence: Minimum confidence value for hand tracking
        """
        self.mp_hands = mp.solutions.hands
        self.mp_drawing = mp.solutions.drawing_utils
        self.mp_drawing_styles = mp.solutions.drawing_styles
        
        self.hands = self.mp_hands.Hands(
            static_image_mode=static_mode,
            max_num_hands=max_hands,
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence
        )

    def detect_hands(
        self,
        image: np.ndarray,
        draw: bool = True
    ) -> Tuple[np.ndarray, List[Dict]]:
        """
        Detect hands in the input image.
        
        Args:
            image: Input image in BGR format
            draw: Whether to draw hand landmarks on the image
            
        Returns:
            Tuple containing:
            - Processed image with optional hand landmarks drawn
            - List of dictionaries containing hand landmarks and handedness
        """
        # Convert BGR to RGB
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Process the image
        results = self.hands.process(image_rgb)
        
        # Convert back to BGR for drawing
        image_bgr = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2BGR)
        
        hands_data = []
        
        if results.multi_hand_landmarks:
            for hand_landmarks, handedness in zip(
                results.multi_hand_landmarks,
                results.multi_handedness
            ):
                if draw:
                    self.mp_drawing.draw_landmarks(
                        image_bgr,
                        hand_landmarks,
                        self.mp_hands.HAND_CONNECTIONS,
                        self.mp_drawing_styles.get_default_hand_landmarks_style(),
                        self.mp_drawing_styles.get_default_hand_connections_style()
                    )
                
                # Extract landmarks
                landmarks = []
                for landmark in hand_landmarks.landmark:
                    landmarks.append({
                        'x': landmark.x,
                        'y': landmark.y,
                        'z': landmark.z,
                        'visibility': landmark.visibility
                    })
                
                hands_data.append({
                    'landmarks': landmarks,
                    'handedness': handedness.classification[0].label,
                    'confidence': handedness.classification[0].score
                })
        
        return image_bgr, hands_data

    def get_hand_roi(
        self,
        image: np.ndarray,
        landmarks: List[Dict],
        padding: int = 20
    ) -> Optional[np.ndarray]:
        """
        Extract the region of interest (ROI) containing the hand.
        
        Args:
            image: Input image
            landmarks: List of hand landmarks
            padding: Padding around the hand ROI
            
        Returns:
            Cropped image containing the hand, or None if no valid ROI
        """
        if not landmarks:
            return None
            
        # Get image dimensions
        height, width = image.shape[:2]
        
        # Find bounding box
        x_coords = [lm['x'] for lm in landmarks]
        y_coords = [lm['y'] for lm in landmarks]
        
        x_min = int(min(x_coords) * width) - padding
        x_max = int(max(x_coords) * width) + padding
        y_min = int(min(y_coords) * height) - padding
        y_max = int(max(y_coords) * height) + padding
        
        # Ensure coordinates are within image bounds
        x_min = max(0, x_min)
        x_max = min(width, x_max)
        y_min = max(0, y_min)
        y_max = min(height, y_max)
        
        # Extract ROI
        roi = image[y_min:y_max, x_min:x_max]
        
        if roi.size == 0:
            return None
            
        return roi

    def normalize_landmarks(
        self,
        landmarks: List[Dict],
        image_shape: Tuple[int, int]
    ) -> np.ndarray:
        """
        Normalize hand landmarks to a fixed scale and position.
        
        Args:
            landmarks: List of hand landmarks
            image_shape: Shape of the input image (height, width)
            
        Returns:
            Normalized landmarks as a numpy array
        """
        if not landmarks:
            return np.array([])
            
        # Convert landmarks to numpy array
        points = np.array([[lm['x'], lm['y'], lm['z']] for lm in landmarks])
        
        # Center the landmarks
        center = np.mean(points, axis=0)
        points = points - center
        
        # Scale to unit size
        scale = np.max(np.abs(points))
        if scale > 0:
            points = points / scale
            
        return points

    def __del__(self):
        """Clean up MediaPipe resources."""
        self.hands.close() 