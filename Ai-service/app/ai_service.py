from app.category_predictor import predict_category
from app.priority_predictor import predict_priority
from app.sentiment_analyzer import analyze_sentiment
from app.duplicate_detector import check_duplicate
from app.priority_engine import calculate_final_priority
from app.complaint_repository import get_affected_users


def invalid_response(complaint_text, category_result):
    return {
        "success": True,
        "complaint": {
            "text": complaint_text,
            "is_valid": False
        },
        "category_analysis": category_result,
        "priority_analysis": None,
        "sentiment_analysis": None,
        "duplicate_analysis": {
            "duplicate_found": False,
            "matched_complaint_id": None,
            "similarity": 0
        },
        "affected_users": 0,
        "final_priority": {
            "score": 0,
            "level": "invalid",
            "breakdown": {}
        },
        "error": None
    }


def analyze_complaint(
    db,
    complaint_text: str,
    latitude: float,
    longitude: float,
    perform_duplicate_detection: bool = False
):
    # Category prediction
    category_result = predict_category(
        complaint_text
    )

    category = category_result["category"]

    # Stop pipeline for invalid complaints
    if category.lower() == "invalid":
        return invalid_response(
            complaint_text,
            category_result
        )

    # Priority prediction
    priority_result = predict_priority(
        complaint_text
    )

    priority_score_map = {
        "low": 25,
        "medium": 50,
        "high": 75,
        "critical": 95
    }

    base_priority_score = priority_score_map.get(
        priority_result["priority"].lower(),
        50
    )

    # Sentiment analysis
    sentiment_result = analyze_sentiment(
        complaint_text
    )

    duplicate_result = {
        "duplicate_found": False,
        "matched_complaint_id": None,
        "similarity": 0
    }

    if perform_duplicate_detection:
        duplicate_result = check_duplicate(
            db=db,
            complaint_text=complaint_text,
            category=category,
            latitude=latitude,
            longitude=longitude
        )

    affected_users = 1

    if duplicate_result["duplicate_found"]:

        affected_users = get_affected_users(
            db,
            duplicate_result["matched_complaint_id"]
        )

        if affected_users == 0:
            affected_users = 1

    # Final priority calculation
    final_priority = calculate_final_priority(
        base_priority_score=base_priority_score,
        affected_users=affected_users,
        sentiment_result=sentiment_result,
        category=category,
        complaint_text=complaint_text
    )

    return {
        "success": True,
        "complaint": {
            "text": complaint_text,
            "is_valid": True
        },
        "category_analysis": category_result,
        "priority_analysis": priority_result,
        "sentiment_analysis": sentiment_result,
        "duplicate_analysis": duplicate_result,
        "affected_users": affected_users,
        "final_priority": final_priority,
        "error": None
    }


def find_duplicate(db, complaint_text: str, latitude: float, longitude: float, category: str):
    return check_duplicate(
        db=db,
        complaint_text=complaint_text,
        category=category,
        latitude=latitude,
        longitude=longitude
    )
