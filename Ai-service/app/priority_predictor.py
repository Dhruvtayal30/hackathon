from app.model_loader import (
    priority_model,
    priority_encoder,
    embedding_model
)

from app.preprocess import preprocess_text


def predict_priority(complaint):

    clean_text = preprocess_text(complaint)

    embedding = embedding_model.encode(
        [clean_text],
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    prediction = priority_model.predict(
        embedding
    )[0]

    probabilities = priority_model.predict_proba(
        embedding
    )[0]


    priority = priority_encoder.inverse_transform(
        [prediction]
    )[0]


    confidence = max(probabilities)*100


    return {
        "priority": priority,
        "confidence": float(round(confidence, 2))
    }