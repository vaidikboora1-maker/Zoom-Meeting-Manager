import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

export function ScheduleMeeting() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [participants, setParticipants] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const startDateTime = new Date(`${date}T${startTime}`);
      const endDateTime = new Date(`${date}T${endTime}`);

      if (startDateTime >= endDateTime) {
        throw new Error("End time must be after start time");
      }

      const participantList = participants.split(",").map(p => p.trim()).filter(Boolean);

      const res = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          startTime: startDateTime.toISOString(),
          endTime: endDateTime.toISOString(),
          participants: participantList
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to schedule meeting");

      navigate("/meetings");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Schedule Meeting</h1>
          <p className="text-zinc-500 mt-1">Book a room and invite participants.</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700">Meeting Title</label>
              <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Weekly Sync" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700">Description <span className="text-zinc-400 font-normal">(Optional)</span></label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Discuss project updates" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Date</label>
                <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Start Time</label>
                <Input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">End Time</label>
                <Input type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700">Participants <span className="text-zinc-400 font-normal">(comma separated emails)</span></label>
              <Input value={participants} onChange={(e) => setParticipants(e.target.value)} placeholder="alice@example.com, bob@example.com" />
            </div>

            <div className="pt-6 flex justify-end space-x-3 border-t border-zinc-100">
              <Button type="button" variant="outline" onClick={() => navigate("/meetings")}>Cancel</Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Scheduling..." : "Schedule & Auto-Assign Room"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
