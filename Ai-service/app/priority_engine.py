CRITICAL_KEYWORDS = [
    "gas",
    "gas leak",
    "gas leakage",
    "fire",
    "electric shock",
    "electric wire",
    "live wire",
    "transformer",
    "explosion",
    "flood",
    "flooding",
    "sewage overflow",
    "accident",
    "injury",
    "danger",
    "emergency"
]


def calculate_duplicate_score(
    affected_users: int
):
    """
    Calculates public impact score
    based on number of citizens reporting same issue.
    """

    if affected_users <= 1:
        return 0

    elif affected_users <= 5:
        return 30

    elif affected_users <= 20:
        return 60

    else:
        return 90



def calculate_distress_score(
    sentiment_result: dict
):
    """
    Converts sentiment confidence into distress score.
    Negative sentiment confidence is used because
    most civic complaints are naturally negative.
    """

    sentiment = sentiment_result.get(
        "sentiment",
        "neutral"
    )

    confidence = sentiment_result.get(
        "confidence",
        0
    )


    if sentiment == "negative":
        return confidence

    elif sentiment == "neutral":
        return 20

    else:
        return 0



def detect_critical_case(
    complaint_text: str,
    category: str
):

    text = (
        complaint_text
        +
        " "
        +
        category
    ).lower()


    for keyword in CRITICAL_KEYWORDS:

        if keyword in text:
            return True


    return False



def calculate_final_priority(
    base_priority_score: float,
    affected_users: int,
    sentiment_result: dict,
    category: str,
    complaint_text: str
):


    # Duplicate/public impact

    duplicate_score = calculate_duplicate_score(
        affected_users
    )


    # Sentiment distress

    distress_score = calculate_distress_score(
        sentiment_result
    )


    # Weighted contribution

    base_contribution = (
        base_priority_score * 0.70
    )


    duplicate_contribution = (
        duplicate_score * 0.20
    )


    distress_contribution = (
        distress_score * 0.10
    )


    # Critical safety boost

    critical_boost = 0


    if detect_critical_case(
        complaint_text,
        category
    ):

        critical_boost = 10



    final_score = round(

        base_contribution
        +
        duplicate_contribution
        +
        distress_contribution
        +
        critical_boost

    )


    final_score = min(
        final_score,
        100
    )


    # Priority level

    if final_score >= 85:

        priority_level = "critical"


    elif final_score >= 60:

        priority_level = "high"


    elif final_score >= 30:

        priority_level = "medium"


    else:

        priority_level = "low"



    return {


        "score": final_score,


        "level": priority_level,


        "breakdown": {


            "base_priority": {

                "score": base_priority_score,

                "weight": 0.70,

                "contribution": round(
                    base_contribution,
                    2
                )

            },


            "duplicate_impact": {

                "affected_users": affected_users,

                "score": duplicate_score,

                "weight": 0.20,

                "contribution": round(
                    duplicate_contribution,
                    2
                )

            },


            "sentiment_distress": {

                "sentiment": sentiment_result.get(
                    "sentiment"
                ),

                "confidence": sentiment_result.get(
                    "confidence"
                ),

                "score": distress_score,

                "weight": 0.10,

                "contribution": round(
                    distress_contribution,
                    2
                )

            },


            "critical_category_boost": critical_boost

        }

    }