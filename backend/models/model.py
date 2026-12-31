import tensorflow as tf
from tensorflow.keras import layers, Model
from typing import Tuple, Optional

class SignLanguageModel:
    def __init__(
        self,
        num_classes: int,
        input_shape: Tuple[int, int, int] = (64, 64, 3),
        sequence_length: int = 30,
        lstm_units: int = 128,
        dropout_rate: float = 0.3
    ):
        """
        Initialize the Sign Language Recognition model.
        
        Args:
            num_classes: Number of sign language classes to predict
            input_shape: Shape of input frames (height, width, channels)
            sequence_length: Number of frames in each sequence
            lstm_units: Number of units in LSTM layers
            dropout_rate: Dropout rate for regularization
        """
        self.num_classes = num_classes
        self.input_shape = input_shape
        self.sequence_length = sequence_length
        self.lstm_units = lstm_units
        self.dropout_rate = dropout_rate
        self.model = self._build_model()

    def _build_model(self) -> Model:
        """Build the CNN-LSTM model architecture."""
        # Input layers
        frame_input = layers.Input(shape=self.input_shape, name='frame_input')
        sequence_input = layers.Input(shape=(self.sequence_length,) + self.input_shape, name='sequence_input')

        # CNN feature extractor
        cnn = tf.keras.Sequential([
            layers.Conv2D(32, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            
            layers.Conv2D(64, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            
            layers.Conv2D(128, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            
            layers.Conv2D(256, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.GlobalAveragePooling2D(),
            
            layers.Dense(512, activation='relu'),
            layers.Dropout(self.dropout_rate)
        ], name='cnn_feature_extractor')

        # Process single frame
        frame_features = cnn(frame_input)
        
        # Process sequence of frames
        sequence_features = layers.TimeDistributed(cnn)(sequence_input)
        
        # LSTM layers for temporal modeling
        lstm = layers.LSTM(self.lstm_units, return_sequences=True)(sequence_features)
        lstm = layers.LSTM(self.lstm_units)(lstm)
        
        # Classification head
        x = layers.Dense(256, activation='relu')(lstm)
        x = layers.Dropout(self.dropout_rate)(x)
        x = layers.Dense(128, activation='relu')(x)
        x = layers.Dropout(self.dropout_rate)(x)
        output = layers.Dense(self.num_classes, activation='softmax')(x)

        # Create model
        model = Model(
            inputs=[frame_input, sequence_input],
            outputs=output,
            name='sign_language_model'
        )

        return model

    def compile_model(
        self,
        learning_rate: float = 0.001,
        optimizer: Optional[tf.keras.optimizers.Optimizer] = None
    ) -> None:
        """
        Compile the model with specified optimizer and loss function.
        
        Args:
            learning_rate: Learning rate for the optimizer
            optimizer: Custom optimizer (if None, Adam will be used)
        """
        if optimizer is None:
            optimizer = tf.keras.optimizers.Adam(learning_rate=learning_rate)

        self.model.compile(
            optimizer=optimizer,
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )

    def summary(self) -> None:
        """Print model summary."""
        self.model.summary()

    def save_model(self, filepath: str) -> None:
        """
        Save the model to disk.
        
        Args:
            filepath: Path where the model should be saved
        """
        self.model.save(filepath)

    @classmethod
    def load_model(cls, filepath: str) -> 'SignLanguageModel':
        """
        Load a saved model from disk.
        
        Args:
            filepath: Path to the saved model
            
        Returns:
            SignLanguageModel instance with loaded weights
        """
        model = tf.keras.models.load_model(filepath)
        instance = cls(num_classes=model.output_shape[-1])
        instance.model = model
        return instance

    def convert_to_tflite(self, output_path: str) -> None:
        """
        Convert the model to TensorFlow Lite format.
        
        Args:
            output_path: Path where the TFLite model should be saved
        """
        converter = tf.lite.TFLiteConverter.from_keras_model(self.model)
        converter.optimizations = [tf.lite.Optimize.DEFAULT]
        converter.target_spec.supported_types = [tf.float16]
        tflite_model = converter.convert()
        
        with open(output_path, 'wb') as f:
            f.write(tflite_model) 