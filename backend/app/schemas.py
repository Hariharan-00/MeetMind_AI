
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from pydantic import BaseModel, Field


class MeetingCreate(BaseModel):
    title: str
    transcript: str


class MeetingResponse(BaseModel):
    id: int
    title: str
    transcript: str
    summary: str | None = None
    key_points: list | None = None
    decisions: list | None = None
    action_items: list | None = None
    next_meeting: str | None = None
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)

class ActionItem(BaseModel):
    task: str = Field(description="The task that needs to be completed")
    assignee: str | None = Field(
        default=None,
        description="Person responsible, only if explicitly mentioned"
    )
    deadline: str | None = Field(
        default=None,
        description="Deadline, only if explicitly mentioned"
    )


class MeetingAnalysis(BaseModel):
    summary: str = Field(
        description="A concise summary of the meeting"
    )
    key_points: list[str] = Field(
        description="Important topics discussed"
    )
    decisions: list[str] = Field(
        description="Decisions explicitly agreed during the meeting"
    )
    action_items: list[ActionItem] = Field(
        description="Tasks and their explicitly stated owners and deadlines"
    )
    next_meeting: str | None = Field(
        default=None,
        description="Next meeting date or time, only if explicitly mentioned"
    )
