import os
import cv2
import numpy as np
from PIL import Image
from app.config import settings

# Attempt YOLO import gracefully
try:
    from ultralytics import YOLO
except ImportError:
    YOLO = None


class ModelLoader:
    _instance = None
    _model = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = ModelLoader()
        return cls._instance

    def load_model(self):
        if self._model is not None:
            return self._model

        model_path = settings.MODEL_PATH
        if os.path.exists(model_path) and YOLO is not None:
            try:
                self._model = YOLO(model_path)
                print(f"Loaded YOLO model from {model_path}")
            except Exception as e:
                print(f"Failed to load YOLO model from {model_path}: {e}")
                self._model = None
        else:
            print(f"No model found at {model_path} or ultralytics not installed. Operating in mock/demo mode.")
            self._model = None
        return self._model


model_loader = ModelLoader.get_instance()
