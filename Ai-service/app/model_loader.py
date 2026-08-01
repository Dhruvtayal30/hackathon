import joblib
from xgboost import XGBClassifier
from sentence_transformers import SentenceTransformer
from transformers import pipeline

from app.config import (
    CATEGORY_MODEL_PATH,
    CATEGORY_ENCODER_PATH,
    PRIORITY_MODEL_PATH,
    PRIORITY_ENCODER_PATH
)


print("Loading AI models...")


embedding_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)


category_model = XGBClassifier()
category_model.load_model(
    CATEGORY_MODEL_PATH
)


priority_model = XGBClassifier()
priority_model.load_model(
    PRIORITY_MODEL_PATH
)


category_encoder = joblib.load(
    CATEGORY_ENCODER_PATH
)


priority_encoder = joblib.load(
    PRIORITY_ENCODER_PATH
)

print("Loading sentiment model...")


sentiment_model = pipeline(
    "sentiment-analysis",
    model="cardiffnlp/twitter-roberta-base-sentiment-latest"
)


print("Sentiment model loaded")


print("All models loaded successfully")