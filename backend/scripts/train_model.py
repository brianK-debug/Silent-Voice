import os
import argparse
import numpy as np
import tensorflow as tf
from datetime import datetime
from pathlib import Path
from typing import Dict, Tuple

from models.model import SignLanguageModel
from utils.data_processor import SignLanguageDataProcessor

def parse_args():
    parser = argparse.ArgumentParser(description='Train sign language recognition model')
    parser.add_argument('--data_dir', type=str, required=True,
                      help='Directory containing processed dataset')
    parser.add_argument('--output_dir', type=str, required=True,
                      help='Directory to save model and training artifacts')
    parser.add_argument('--batch_size', type=int, default=32,
                      help='Batch size for training')
    parser.add_argument('--epochs', type=int, default=50,
                      help='Number of training epochs')
    parser.add_argument('--learning_rate', type=float, default=0.001,
                      help='Initial learning rate')
    parser.add_argument('--sequence_length', type=int, default=30,
                      help='Number of frames in each sequence')
    parser.add_argument('--image_size', type=int, nargs=2, default=[64, 64],
                      help='Target size for processed images (height width)')
    parser.add_argument('--lstm_units', type=int, default=128,
                      help='Number of units in LSTM layers')
    parser.add_argument('--dropout_rate', type=float, default=0.3,
                      help='Dropout rate for regularization')
    return parser.parse_args()

def create_callbacks(output_dir: str) -> list:
    """Create training callbacks."""
    callbacks = []
    
    # Model checkpoint
    checkpoint_dir = Path(output_dir) / 'checkpoints'
    checkpoint_dir.mkdir(parents=True, exist_ok=True)
    checkpoint_path = checkpoint_dir / 'model_{epoch:02d}_{val_accuracy:.4f}.h5'
    
    callbacks.append(tf.keras.callbacks.ModelCheckpoint(
        str(checkpoint_path),
        monitor='val_accuracy',
        save_best_only=True,
        mode='max',
        verbose=1
    ))
    
    # TensorBoard
    log_dir = Path(output_dir) / 'logs' / datetime.now().strftime('%Y%m%d-%H%M%S')
    callbacks.append(tf.keras.callbacks.TensorBoard(
        log_dir=str(log_dir),
        histogram_freq=1
    ))
    
    # Early stopping
    callbacks.append(tf.keras.callbacks.EarlyStopping(
        monitor='val_loss',
        patience=10,
        restore_best_weights=True,
        verbose=1
    ))
    
    # Learning rate reduction
    callbacks.append(tf.keras.callbacks.ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=5,
        min_lr=1e-6,
        verbose=1
    ))
    
    return callbacks

def create_data_generators(
    data: Dict[str, np.ndarray],
    batch_size: int
) -> Tuple[tf.keras.utils.Sequence, tf.keras.utils.Sequence, tf.keras.utils.Sequence]:
    """Create data generators for training, validation, and testing."""
    
    class SignLanguageDataGenerator(tf.keras.utils.Sequence):
        def __init__(self, X, y, batch_size):
            self.X = X
            self.y = y
            self.batch_size = batch_size
            self.num_classes = len(np.unique(y))
            
        def __len__(self):
            return int(np.ceil(len(self.X) / self.batch_size))
            
        def __getitem__(self, idx):
            batch_X = self.X[idx * self.batch_size:(idx + 1) * self.batch_size]
            batch_y = self.y[idx * self.batch_size:(idx + 1) * self.batch_size]
            
            # Convert labels to one-hot encoding
            batch_y = tf.keras.utils.to_categorical(batch_y, self.num_classes)
            
            return batch_X, batch_y
            
        def on_epoch_end(self):
            # Shuffle data at the end of each epoch
            indices = np.arange(len(self.X))
            np.random.shuffle(indices)
            self.X = self.X[indices]
            self.y = self.y[indices]
    
    train_generator = SignLanguageDataGenerator(
        data['X_train'],
        data['y_train'],
        batch_size
    )
    
    val_generator = SignLanguageDataGenerator(
        data['X_val'],
        data['y_val'],
        batch_size
    )
    
    test_generator = SignLanguageDataGenerator(
        data['X_test'],
        data['y_test'],
        batch_size
    )
    
    return train_generator, val_generator, test_generator

def train_model(args):
    """Train the sign language recognition model."""
    # Create output directory
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Load processed data
    data_processor = SignLanguageDataProcessor(
        data_dir=args.data_dir,
        sequence_length=args.sequence_length,
        image_size=tuple(args.image_size)
    )
    data, splits = data_processor.load_processed_data(args.data_dir)
    
    # Create data generators
    train_generator, val_generator, test_generator = create_data_generators(
        data,
        args.batch_size
    )
    
    # Create and compile model
    model = SignLanguageModel(
        num_classes=len(data_processor.classes),
        input_shape=tuple(args.image_size) + (3,),
        sequence_length=args.sequence_length,
        lstm_units=args.lstm_units,
        dropout_rate=args.dropout_rate
    )
    
    model.compile_model(learning_rate=args.learning_rate)
    model.summary()
    
    # Create callbacks
    callbacks = create_callbacks(output_dir)
    
    # Train model
    history = model.model.fit(
        train_generator,
        validation_data=val_generator,
        epochs=args.epochs,
        callbacks=callbacks,
        workers=4,
        use_multiprocessing=True
    )
    
    # Evaluate model
    test_loss, test_accuracy = model.model.evaluate(test_generator)
    print(f"\nTest accuracy: {test_accuracy:.4f}")
    
    # Save final model
    model_path = output_dir / 'final_model.h5'
    model.save_model(str(model_path))
    
    # Convert to TFLite
    tflite_path = output_dir / 'model.tflite'
    model.convert_to_tflite(str(tflite_path))
    
    # Save training history
    np.save(output_dir / 'training_history.npy', history.history)
    
    # Save model configuration
    config = {
        'num_classes': len(data_processor.classes),
        'input_shape': tuple(args.image_size) + (3,),
        'sequence_length': args.sequence_length,
        'lstm_units': args.lstm_units,
        'dropout_rate': args.dropout_rate,
        'classes': data_processor.classes,
        'test_accuracy': float(test_accuracy)
    }
    
    import json
    with open(output_dir / 'model_config.json', 'w') as f:
        json.dump(config, f, indent=4)

if __name__ == '__main__':
    args = parse_args()
    train_model(args) 