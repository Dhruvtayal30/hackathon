import os

BASE_DIR = os.path.dirname(os.path.dirname(__file__))

MODEL_DIR = os.path.join(
    BASE_DIR,
    "models"
)

CATEGORY_ENCODER_PATH = os.path.join(
    MODEL_DIR,
    "label_encoder.pkl"
)

CATEGORY_MODEL_PATH = os.path.join(
    MODEL_DIR,
    "category_model.json"
)

PRIORITY_MODEL_PATH = os.path.join(
    MODEL_DIR,
    "priority_model.json"
)

PRIORITY_ENCODER_PATH = os.path.join(
    MODEL_DIR,
    "priority_label_encoder.pkl"
)