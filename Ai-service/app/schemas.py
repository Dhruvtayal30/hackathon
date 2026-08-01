from pydantic import BaseModel, Field


class ComplaintRequest(BaseModel):
    complaint: str = Field(..., min_length=1)
    latitude: float
    longitude: float
    category: str | None = None
