from app.model_loader import sentiment_model


def analyze_sentiment(text):

    result = sentiment_model(text)[0]

    label = result["label"]
    score = result["score"]

    mapping = {
        "LABEL_0": "negative",
        "LABEL_1": "neutral",
        "LABEL_2": "positive"
    }

    sentiment = mapping.get(
        label,
        label
    )

    return {
        "sentiment": sentiment,
        "confidence": round(score * 100, 2)
    }