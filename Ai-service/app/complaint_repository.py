from sqlalchemy.orm import Session
from sqlalchemy import text


def get_candidate_complaints(
    db: Session,
    category: str,
    latitude: float,
    longitude: float
):

    query = text("""
        SELECT
            id,
            description,
            category,
            priority,
            latitude,
            longitude,
            created_at

        FROM complaints

        WHERE
            category = :category
        AND
            status != 'rejected'
        AND
            ABS(latitude - :latitude) <= 0.01
        AND
            ABS(longitude - :longitude) <= 0.01
        AND
            created_at >= NOW() - INTERVAL '30 days'
    """)


    result = db.execute(
        query,
        {
            "category": category,
            "latitude": latitude,
            "longitude": longitude
        }
    )


    complaints = []

    for row in result:
        complaints.append(
            dict(row._mapping)
        )


    return complaints


def get_affected_users(
    db,
    complaint_id
):

    query = text("""
        SELECT COUNT(*) 
        FROM user_complaints
        WHERE complaint_id = :complaint_id
    """)


    result = db.execute(
        query,
        {
            "complaint_id": complaint_id
        }
    )


    count = result.scalar()

    return count
