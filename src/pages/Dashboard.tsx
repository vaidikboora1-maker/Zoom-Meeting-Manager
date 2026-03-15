import { useState, useEffect } from "react";
import { useAuth } from "@/src/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Video, Calendar, Clock, Plus } from "lucide-react";
import { format, isToday, isFuture, isPast } from "date-fns";
import { Link } from "react-router-dom";

export function Dashboard() {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/meetings")
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setMeetings(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  const todayMeetings = meetings.filter((m) => isToday(new Date(m.startTime)) && m.status !== "CANCELLED");
  const upcomingMeetings = meetings.filter((m) => isFuture(new Date(m.startTime)) && m.status !== "CANCELLED").slice(0, 5);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Welcome back, {user?.name}</h1>
          <p className="text-zinc-500 mt-1">Here's an overview of your meetings.</p>
        </div>
        <Link to="/meetings/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Schedule Meeting
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Today's Meetings</CardTitle>
            <Calendar className="w-4 h-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{todayMeetings.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Upcoming Meetings</CardTitle>
            <Clock className="w-4 h-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{upcomingMeetings.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Total Scheduled</CardTitle>
            <Video className="w-4 h-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{meetings.filter(m => m.status !== "CANCELLED").length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            {todayMeetings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
                  <Calendar className="w-6 h-6 text-zinc-400" />
                </div>
                <p className="text-sm font-medium text-zinc-900">No meetings today</p>
                <p className="text-sm text-zinc-500 mt-1">Enjoy your free time!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todayMeetings.map((meeting) => (
                  <div key={meeting.id} className="flex items-center p-4 border border-zinc-100 rounded-xl bg-zinc-50/50">
                    <div className="w-1.5 h-12 bg-zinc-900 rounded-full mr-4" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-zinc-900">{meeting.title}</h4>
                      <p className="text-sm text-zinc-500 mt-0.5">
                        {format(new Date(meeting.startTime), "h:mm a")} - {format(new Date(meeting.endTime), "h:mm a")}
                      </p>
                      <div className="flex items-center mt-2">
                        <div className="w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: meeting.room?.color || "#3b82f6" }} />
                        <p className="text-xs font-medium text-zinc-600">{meeting.room?.name}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" asChild className="ml-4">
                      <a href={meeting.room?.zoomLink} target="_blank" rel="noreferrer">Join</a>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Upcoming Meetings</CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingMeetings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
                  <Clock className="w-6 h-6 text-zinc-400" />
                </div>
                <p className="text-sm font-medium text-zinc-900">No upcoming meetings</p>
                <p className="text-sm text-zinc-500 mt-1">Your schedule is clear.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingMeetings.map((meeting) => (
                  <div key={meeting.id} className="flex items-center p-4 border border-zinc-100 rounded-xl bg-zinc-50/50">
                    <div className="flex-1">
                      <h4 className="font-semibold text-zinc-900">{meeting.title}</h4>
                      <p className="text-sm text-zinc-500 mt-0.5">
                        {format(new Date(meeting.startTime), "MMM d, yyyy h:mm a")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
