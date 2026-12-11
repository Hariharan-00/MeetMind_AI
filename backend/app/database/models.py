
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    JSON,
    DateTime,
    func
)

from app.database.connection import Base


class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(255), nullable=False)

    transcript = Column(Text, nullable=False)

    summary = Column(Text, nullable=True)

    key_points = Column(JSON, nullable=True)

    decisions = Column(JSON, nullable=True)

    action_items = Column(JSON, nullable=True)

    next_meeting = Column(Text, nullable=True)

    created_at = Column(
        DateTime,
        server_default=func.now()
    )
