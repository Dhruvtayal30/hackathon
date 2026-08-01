from app.model_loader import (
    category_model,
    category_encoder,
    embedding_model
)

from app.preprocess import preprocess_text


def predict_category(complaint):

    clean_text = preprocess_text(complaint)

    embedding = embedding_model.encode(
        [clean_text],
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    prediction = category_model.predict(
        embedding
    )[0]

    probabilities = category_model.predict_proba(
        embedding
    )[0]

    category = category_encoder.inverse_transform(
        [prediction]
    )[0]

    confidence = max(probabilities) * 100

    return {
        "category": category,
        "confidence": float(round(confidence, 2))
    }