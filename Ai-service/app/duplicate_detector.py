from sklearn.metrics.pairwise import cosine_similarity

from app.model_loader import embedding_model
from app.complaint_repository import get_candidate_complaints


SIMILARITY_THRESHOLD = 0.80


def check_duplicate(
    db,
    complaint_text: str,
    category: str,
    latitude: float,
    longitude: float
):

    candidates = get_candidate_complaints(
        db,
        category,
        latitude,
        longitude
    )

    if not candidates:
        return {
            "duplicate_found": False,
            "matched_complaint_id": None,
            "similarity": 0
        }


    new_embedding = embedding_model.encode(
        [complaint_text],
        convert_to_numpy=True,
        normalize_embeddings=True
    )


    candidate_texts = [
        complaint["description"]
        for complaint in candidates
    ]


    candidate_embeddings = embedding_model.encode(
        candidate_texts,
        convert_to_numpy=True,
        normalize_embeddings=True
    )


    similarities = cosine_similarity(
        new_embedding,
        candidate_embeddings
    )[0]


    matches = []

    for index, score in enumerate(similarities):

        if score >= SIMILARITY_THRESHOLD:

            matches.append(
                {
                    "complaint_id": str(
                        candidates[index]["id"]
                    ),
                    "description": candidates[index]["description"],
                    "similarity": round(float(score), 3)
                }
            )


    matches.sort(
        key=lambda x: x["similarity"],
        reverse=True
    )


    return {

    "duplicate_found": len(matches) > 0,

    "matched_complaint_id":
        matches[0]["complaint_id"]
        if matches else None,

    "similarity":
        matches[0]["similarity"]
        if matches else 0
    }