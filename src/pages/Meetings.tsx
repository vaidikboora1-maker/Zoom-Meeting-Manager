import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { Plus, Video, Copy, ExternalLink, XCircle } from "lucide-react";
import { useAuth } from "@/src/contexts/AuthContext";

export function Meetings() {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMeetings = () => {
    fetch("/api/meetings")
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setMeetings(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const handleCancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this meeting?")) return;
    try {
      await fetch(`/api/meetings/${id}/cancel`, { method: "PUT" });
      fetchMeetings();
    } catch (error) {
      console.error(error);
    }
  };

  const copyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    alert("Copied to clipboard!");
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Meetings</h1>
          <p className="text-zinc-500 mt-1">Manage all your scheduled meetings.</p>
        </div>
        <Link to="/meetings/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Schedule Meeting
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-zinc-500">
              <thead className="text-xs text-zinc-500 uppercase bg-zinc-50/50 border-b border-zinc-200/60">
                <tr>
                  <th className="px-6 py-4 font-medium">Meeting</th>
                  <th className="px-6 py-4 font-medium">Date & Time</th>
                  <th className="px-6 py-4 font-medium">Room</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {meetings.map((meeting) => (
                  <tr key={meeting.id} className="bg-white hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-zinc-900">{meeting.title}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">Org: {meeting.organizer?.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-zinc-700">{format(new Date(meeting.startTime), "MMM d, yyyy")}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {format(new Date(meeting.startTime), "h:mm a")} - {format(new Date(meeting.endTime), "h:mm a")}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: meeting.room?.color || "#3b82f6" }} />
                        <span className="font-medium text-zinc-700">{meeting.room?.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                        meeting.status === "CANCELLED" ? "bg-red-50 text-red-700 border-red-200" :
                        meeting.status === "ONGOING" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                        "bg-zinc-100 text-zinc-700 border-zinc-200"
                      }`}>
                        {meeting.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex items-center space-x-2">
                      {meeting.status !== "CANCELLED" && (
                        <>
                          <Button variant="outline" size="sm" onClick={() => copyLink(meeting.room?.zoomLink)} className="h-8 px-2.5">
                            <Copy className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="default" size="sm" asChild className="h-8 px-3">
                            <a href={meeting.room?.zoomLink} target="_blank" rel="noreferrer">
                              <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Join
                            </a>
                          </Button>
                          {(user?.role === "ADMIN" || user?.id === meeting.organizerId) && (
                            <Button variant="destructive" size="sm" onClick={() => handleCancel(meeting.id)} className="h-8 px-2.5">
                              <XCircle className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {meetings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                      <div className="flex flex-col items-center justify-center">
                        <Video className="w-8 h-8 text-zinc-300 mb-3" />
                        <p className="text-sm font-medium text-zinc-900">No meetings found</p>
                        <p className="text-sm text-zinc-500">Schedule a new meeting to get started.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
