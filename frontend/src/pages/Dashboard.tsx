
import { useEffect, useState } from "react";
import {
  Clock,
  FileText,
  Sparkles,
  Save,
  RefreshCw,
  CheckCircle2,
  ListChecks,
  CalendarDays,
  Brain,
  Search,
  History,
} from "lucide-react";

import StatCard from "../components/StatCard";
import {
  createMeeting,
  getMeetings,
  summarizeMeeting,
  type Meeting,
} from "../services/api";

export type DashboardView = "dashboard" | "meetings" | "history";
type MeetingFilter = "all" | "summarized" | "pending";

type DashboardProps = {
  activeView: DashboardView;
  searchQuery: string;
  onNewMeeting: () => void;
};

export default function Dashboard({
  activeView,
  searchQuery,
  onNewMeeting,
}: DashboardProps) {
  const [title, setTitle] = useState("");
  const [transcript, setTranscript] = useState("");
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [summarizingId, setSummarizingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<MeetingFilter>("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadMeetings() {
    try {
      setError("");
      const data = await getMeetings();
      setMeetings(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load meetings"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMeetings();
  }, []);

  async function handleSaveMeeting() {
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Please enter a meeting title.");
      return;
    }

    if (!transcript.trim()) {
      setError("Please enter a meeting transcript.");
      return;
    }

    try {
      setSaving(true);

      // Step 1: Save the meeting in the database.
      const savedMeeting = await createMeeting(
        title.trim(),
        transcript.trim()
      );

      // Add the saved meeting immediately to the list.
      setMeetings((previous) => [
        savedMeeting,
        ...previous.filter((meeting) => meeting.id !== savedMeeting.id),
      ]);

      setTitle("");
      setTranscript("");

      // Step 2: Automatically ask Gemini to analyze it.
      setSummarizingId(savedMeeting.id);
      setSuccess("Meeting saved. Gemini is generating your AI summary...");

      try {
        const analyzedMeeting = await summarizeMeeting(savedMeeting.id);

        setMeetings((previous) =>
          previous.map((meeting) =>
            meeting.id === analyzedMeeting.id
              ? analyzedMeeting
              : meeting
          )
        );

        setSuccess("Meeting saved and AI summary generated successfully!");
      } catch (aiError) {
        setError(
          aiError instanceof Error
            ? `Meeting saved, but AI summarization failed: ${aiError.message}. You can retry from the meeting list.`
            : "Meeting saved, but AI summarization failed. You can retry from the meeting list."
        );
        setSuccess("");
      } finally {
        setSummarizingId(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save meeting"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSummarize(meetingId: number) {
    setError("");
    setSuccess("");

    try {
      setSummarizingId(meetingId);

      const updatedMeeting = await summarizeMeeting(meetingId);

      setMeetings((previous) =>
        previous.map((meeting) =>
          meeting.id === meetingId ? updatedMeeting : meeting
        )
      );

      setSuccess("Meeting analyzed successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate meeting summary"
      );
    } finally {
      setSummarizingId(null);
    }
  }

  const totalActionItems = meetings.reduce(
    (total, meeting) => total + (meeting.action_items?.length ?? 0),
    0
  );

  const totalSummaries = meetings.filter(
    (meeting) => Boolean(meeting.summary)
  ).length;

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const searchedMeetings = meetings.filter((meeting) => {
    const searchableText = [
      meeting.title,
      meeting.transcript,
      meeting.summary || "",
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalizedSearch);
  });

  const filteredMeetings = searchedMeetings.filter((meeting) => {
    if (activeView === "history") {
      return Boolean(meeting.summary);
    }

    if (filter === "summarized") {
      return Boolean(meeting.summary);
    }

    if (filter === "pending") {
      return !meeting.summary;
    }

    return true;
  });

  const isMeetingPage = activeView === "meetings";
  const isHistoryPage = activeView === "history";
  const showDashboardSections = activeView === "dashboard";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:space-y-8 sm:p-6 lg:p-8">
      {showDashboardSections && (
        <>
          {/* Dashboard heading and statistics */}
          <section>
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Welcome to MeetMind AI
              </h2>
              <p className="mt-2 text-sm text-slate-500 sm:text-base">
                Turn your meeting conversations into clear summaries and
                action plans.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Meetings"
                value={String(meetings.length)}
                description="Meetings saved"
              />
              <StatCard
                title="Summaries"
                value={String(totalSummaries)}
                description="AI summaries generated"
              />
              <StatCard
                title="Action Items"
                value={String(totalActionItems)}
                description="Tasks identified"
              />
              <StatCard
                title="Pending Analysis"
                value={String(meetings.length - totalSummaries)}
                description="Meetings waiting for AI"
              />
            </div>
          </section>

          {/* AI banner */}
          <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-5 text-white sm:p-8">
            <div className="flex items-center gap-2">
              <Sparkles size={22} />
              <span className="font-semibold">AI Meeting Assistant</span>
            </div>

            <h2 className="mt-4 text-xl font-bold sm:text-2xl">
              Ready to organize your next meeting?
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
              Save your meeting transcript and let MeetMind AI generate summaries,
              key points, decisions and action plans automatically.
            </p>

            <button
              type="button"
              onClick={onNewMeeting}
              className="mt-5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Create a meeting
            </button>
          </section>

          {/* New meeting form */}
          <section
            id="new-meeting"
            className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <FileText size={20} />
              </div>

              <div>
                <h3 className="font-semibold text-slate-900">
                  New Meeting
                </h3>
                <p className="text-sm text-slate-500">
                  Add your transcript. AI will summarize it after saving.
                </p>
              </div>
            </div>

            <label
              htmlFor="meeting-title"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Meeting title
            </label>

            <input
              id="meeting-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Weekly project discussion"
              className="mb-5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <label
              htmlFor="meeting-transcript"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Meeting transcript
            </label>

            <textarea
              id="meeting-transcript"
              value={transcript}
              onChange={(event) => setTranscript(event.target.value)}
              rows={8}
              placeholder="Paste your meeting transcript here..."
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            {error && (
              <p className="mt-4 break-words rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {success && (
              <p className="mt-4 break-words rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {success}
              </p>
            )}

            <button
              type="button"
              onClick={handleSaveMeeting}
              disabled={saving || summarizingId !== null}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {saving || summarizingId !== null ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving
                ? "Saving & analyzing..."
                : "Save & Generate AI Summary"}
            </button>
          </section>
        </>
      )}

      {/* Meeting list and AI summary history */}
      {(isMeetingPage || isHistoryPage || showDashboardSections) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                {isHistoryPage ? (
                  <History size={20} className="text-indigo-600" />
                ) : (
                  <FileText size={20} className="text-indigo-600" />
                )}

                <h3 className="font-semibold text-slate-900">
                  {isHistoryPage
                    ? "AI Summary History"
                    : isMeetingPage
                      ? "My Meetings"
                      : "Recent Meetings"}
                </h3>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {isHistoryPage
                  ? "View all meetings that have been analyzed by AI."
                  : "Search, filter and manage your saved meetings."}
              </p>
            </div>

            <button
              type="button"
              onClick={loadMeetings}
              disabled={loading}
              className="flex items-center justify-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50 disabled:opacity-50 sm:self-auto"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Filters */}
          {!isHistoryPage && (
            <div className="mb-5 flex flex-wrap gap-2">
              {(
                [
                  ["all", "All Meetings"],
                  ["summarized", "Summarized"],
                  ["pending", "Pending AI"],
                ] as [MeetingFilter, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                    filter === value
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {/* Search information */}
          {searchQuery.trim() && (
            <p className="mb-4 text-sm text-slate-500">
              <Search size={14} className="mr-1 inline" />
              {filteredMeetings.length} result(s) for "{searchQuery}"
            </p>
          )}

          {loading ? (
            <div className="py-12 text-center">
              <RefreshCw
                size={25}
                className="mx-auto animate-spin text-indigo-600"
              />
              <p className="mt-3 text-sm text-slate-500">
                Loading meetings...
              </p>
            </div>
          ) : meetings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-slate-100 p-4 text-slate-400">
                <Clock size={25} />
              </div>
              <p className="mt-4 font-medium text-slate-700">
                No meetings saved yet
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Create your first meeting to get started.
              </p>
            </div>
          ) : filteredMeetings.length === 0 ? (
            <div className="py-12 text-center">
              <Search size={25} className="mx-auto text-slate-300" />
              <p className="mt-3 font-medium text-slate-700">
                No matching meetings found
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Try another search term or filter.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredMeetings.map((meeting) => (
                <article
                  key={meeting.id}
                  className="min-w-0 rounded-xl border border-slate-200 p-4 sm:p-5"
                >
                  {/* Meeting information */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="shrink-0 rounded-lg bg-indigo-50 p-2 text-indigo-600">
                        <FileText size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="break-words font-semibold text-slate-800">
                          {meeting.title}
                        </h4>

                        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500">
                          {meeting.transcript.slice(0, 180)}
                          {meeting.transcript.length > 180 ? "..." : ""}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          {meeting.created_at
                            ? new Date(meeting.created_at).toLocaleString()
                            : "Date unavailable"}
                        </p>
                      </div>
                    </div>

                    {!isHistoryPage && (
                      <button
                        type="button"
                        onClick={() => handleSummarize(meeting.id)}
                        disabled={summarizingId !== null}
                        className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {summarizingId === meeting.id ? (
                          <RefreshCw
                            size={16}
                            className="animate-spin"
                          />
                        ) : (
                          <Sparkles size={16} />
                        )}

                        {summarizingId === meeting.id
                          ? "Analyzing..."
                          : meeting.summary
                            ? "Regenerate Summary"
                            : "Summarize with AI"}
                      </button>
                    )}
                  </div>

                  {/* AI analysis */}
                  {meeting.summary ? (
                    <div className="mt-6 space-y-5 border-t border-slate-100 pt-5">
                      <div>
                        <div className="mb-2 flex items-center gap-2 text-indigo-700">
                          <Brain size={18} />
                          <h4 className="font-semibold">
                            AI Meeting Summary
                          </h4>
                        </div>

                        <p className="whitespace-pre-wrap break-words rounded-xl bg-indigo-50 p-4 text-sm leading-7 text-slate-700">
                          {meeting.summary}
                        </p>
                      </div>

                      <div>
                        <div className="mb-3 flex items-center gap-2 text-slate-800">
                          <ListChecks size={18} />
                          <h4 className="font-semibold">
                            Key Discussion Points
                          </h4>
                        </div>

                        {meeting.key_points?.length ? (
                          <ul className="space-y-2">
                            {meeting.key_points.map((point, index) => (
                              <li
                                key={index}
                                className="flex gap-2 break-words text-sm text-slate-600"
                              >
                                <CheckCircle2
                                  size={16}
                                  className="mt-0.5 shrink-0 text-indigo-500"
                                />
                                {point}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-400">
                            No key points identified.
                          </p>
                        )}
                      </div>

                      <div>
                        <h4 className="mb-3 font-semibold text-slate-800">
                          Decisions
                        </h4>

                        {meeting.decisions?.length ? (
                          <ul className="space-y-2">
                            {meeting.decisions.map((decision, index) => (
                              <li
                                key={index}
                                className="break-words rounded-lg border border-green-100 bg-green-50 p-3 text-sm text-slate-700"
                              >
                                {decision}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-400">
                            No decisions identified.
                          </p>
                        )}
                      </div>

                      <div>
                        <h4 className="mb-3 font-semibold text-slate-800">
                          Action Items
                        </h4>

                        {meeting.action_items?.length ? (
                          <div className="grid gap-3 sm:grid-cols-2">
                            {meeting.action_items.map((item, index) => (
                              <div
                                key={index}
                                className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-4"
                              >
                                <p className="break-words text-sm font-medium text-slate-800">
                                  {item.task}
                                </p>

                                <p className="mt-2 text-xs text-slate-500">
                                  Assignee: {item.assignee || "Not specified"}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  Deadline: {item.deadline || "Not specified"}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-slate-400">
                            No action items identified.
                          </p>
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-200 p-4">
                        <div className="flex items-center gap-2 text-slate-800">
                          <CalendarDays size={18} />
                          <h4 className="font-semibold">Next Meeting</h4>
                        </div>

                        <p className="mt-2 break-words text-sm text-slate-600">
                          {meeting.next_meeting || "Not specified"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                      {summarizingId === meeting.id
                        ? "Gemini is analyzing this meeting..."
                        : "This meeting has not been analyzed yet. Use Summarize with AI to generate results."}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {error && (
        <p className="break-words rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {success && (
        <p className="break-words rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </p>
      )}
    </div>
  );
}
