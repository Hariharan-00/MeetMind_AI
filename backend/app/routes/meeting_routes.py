
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import Meeting
from app.schemas import MeetingCreate, MeetingResponse

import logging

from app.config import settings
from app.services.gemini_service import analyze_meeting_transcript

router = APIRouter(
    prefix="/api/meetings",
    tags=["Meetings"]
)


@router.post("/", response_model=MeetingResponse)
def create_meeting(
    meeting_data: MeetingCreate,
    db: Session = Depends(get_db)
):
    title = meeting_data.title.strip()
    transcript = meeting_data.transcript.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Meeting title is required"
        )

    if not transcript:
        raise HTTPException(
            status_code=400,
            detail="Meeting transcript is required"
        )

    new_meeting = Meeting(
        title=title,
        transcript=transcript
    )

    db.add(new_meeting)
    db.commit()
    db.refresh(new_meeting)

    return new_meeting


@router.get("/", response_model=list[MeetingResponse])
def get_meetings(db: Session = Depends(get_db)):
    meetings = (
        db.query(Meeting)
        .order_by(Meeting.created_at.desc(), Meeting.id.desc())
        .all()
    )

    return meetings


@router.get("/{meeting_id}", response_model=MeetingResponse)
def get_meeting(
    meeting_id: int,
    db: Session = Depends(get_db)
):
    meeting = db.query(Meeting).filter(
        Meeting.id == meeting_id
    ).first()

    if meeting is None:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    return meeting


@router.post("/{meeting_id}/summarize", response_model=MeetingResponse)
def summarize_meeting(
    meeting_id: int,
    db: Session = Depends(get_db)
):
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured"
        )

    meeting = db.query(Meeting).filter(
        Meeting.id == meeting_id
    ).first()

    if meeting is None:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    try:
        analysis = analyze_meeting_transcript(
            meeting.transcript
        )

        meeting.summary = analysis["summary"]
        meeting.key_points = analysis["key_points"]
        meeting.decisions = analysis["decisions"]
        meeting.action_items = analysis["action_items"]
        meeting.next_meeting = analysis["next_meeting"]

        db.commit()
        db.refresh(meeting)

        return meeting

    # except Exception:
    #     logging.exception("Meeting summarization failed")
    #     db.rollback()

    #     raise HTTPException(
    #         status_code=502,
    #         detail="AI summarization failed. Check the backend terminal for details."
    #     )


    except Exception as e:
        logging.exception("Meeting summarization failed")
        db.rollback()

        raise HTTPException(
            status_code=502,
            detail=f"Summarization error: {str(e)}"
        )
