
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from fastapi import HTTPException

from app.config import settings


class Base(DeclarativeBase):
    pass


engine = None
SessionLocal = None

if settings.DATABASE_URL:
    engine = create_engine(
        settings.DATABASE_URL,
        pool_pre_ping=True,
        pool_recycle=1800
    )

    SessionLocal = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False
    )


def get_db():
    if SessionLocal is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not configured"
        )

    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


def init_db():
    if engine is not None:
        from app.database import models

        Base.metadata.create_all(bind=engine)
        print("Database connected and tables initialized")
    else:
        print("Database URL not configured")
