from app.database import SessionLocal
from app.ai_service import analyze_complaint


db = SessionLocal()

result = analyze_complaint(
    db=db,
    complaint_text="There is a huge pothole on NH16 near the junction causing problems for vehicles",
    latitude=20.2962,
    longitude=85.8246
)

print(result)

db.close()