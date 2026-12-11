
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export interface ActionItem {
  task: string;
  assignee: string | null;
  deadline: string | null;
}

export interface Meeting {
  id: number;
  title: string;
  transcript: string;
  summary: string | null;
  key_points: string[] | null;
  decisions: string[] | null;
  action_items: ActionItem[] | null;
  next_meeting: string | null;
  created_at: string | null;
}

export async function checkBackend() {
  const response = await fetch(`${API_URL}/api/health`);

  if (!response.ok) {
    throw new Error("Backend connection failed");
  }

  return response.json();
}

export async function getMeetings(): Promise<Meeting[]> {
  const response = await fetch(`${API_URL}/api/meetings/`);

  if (!response.ok) {
    throw new Error("Could not load meetings");
  }

  return response.json();
}

export async function createMeeting(
  title: string,
  transcript: string
): Promise<Meeting> {
  const response = await fetch(`${API_URL}/api/meetings/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title, transcript }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail || "Could not save meeting");
  }

  return response.json();
}

export async function summarizeMeeting(
  meetingId: number
): Promise<Meeting> {
  const response = await fetch(
    `${API_URL}/api/meetings/${meetingId}/summarize`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.detail || "Failed to summarize meeting");
  }

  return response.json();
}
