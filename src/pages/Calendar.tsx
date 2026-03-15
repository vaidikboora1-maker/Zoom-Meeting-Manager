import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { ChevronLeft, ChevronRight, Video, Clock } from "lucide-react";
import { format, startOfWeek, addDays, isSameDay, startOfMonth, endOfMonth, endOfWeek, isSameMonth, isToday, addMonths, subMonths } from "date-fns";

export function CalendarView() {
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    fetch("/api/meetings")
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setMeetings(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-pulse flex flex-col items-center">
        <div className="h-8 w-8 bg-zinc-200 rounded-full mb-4"></div>
        <div className="h-4 w-24 bg-zinc-200 rounded"></div>
      </div>
    </div>
  );

  const monthStart = startOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(endOfMonth(monthStart));

  const days = [];
  let day = startDate;
  while (day <= endDate) {
    days.push(day);
    day = addDays(day, 1);
  }

  const weekDays = ["S", "M", "T", "W", "T", "F", "S"];
  const selectedDayMeetings = meetings.filter(m => isSameDay(new Date(m.startTime), selectedDate) && m.status !== "CANCELLED");

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Calendar</h1>
          <p className="text-zinc-500 mt-1">View your schedule and manage meetings.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Calendar Widget */}
        <Card className="lg:col-span-1 border-zinc-200/60 shadow-sm h-fit">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg font-semibold text-zinc-900">
              {format(currentMonth, "MMMM yyyy")}
            </CardTitle>
            <div className="flex space-x-1">
              <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="h-8 w-8">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="h-8 w-8">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 mb-2">
              {weekDays.map((day, i) => (
                <div key={i} className="text-center text-xs font-medium text-zinc-500 py-1">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-y-1">
              {days.map((day, i) => {
                const isSelected = isSameDay(day, selectedDate);
                const isTodayDate = isToday(day);
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const hasMeetings = meetings.some(m => isSameDay(new Date(m.startTime), day) && m.status !== "CANCELLED");

                return (
                  <div key={i} className="flex justify-center py-1">
                    <button
                      onClick={() => setSelectedDate(day)}
                      className={`relative w-9 h-9 flex items-center justify-center rounded-full text-sm transition-all ${
                        isSelected
                          ? "bg-[#004080] text-white font-semibold shadow-sm"
                          : isTodayDate
                          ? "bg-zinc-100 text-[#004080] font-semibold"
                          : isCurrentMonth
                          ? "text-zinc-700 hover:bg-zinc-100"
                          : "text-zinc-300 hover:bg-zinc-50"
                      }`}
                    >
                      {format(day, "d")}
                      {hasMeetings && !isSelected && (
                        <span className={`absolute bottom-1 w-1 h-1 rounded-full ${isTodayDate ? 'bg-[#004080]' : 'bg-zinc-400'}`} />
                      )}
                      {hasMeetings && isSelected && (
                        <span className="absolute bottom-1 w-1 h-1 rounded-full bg-white" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Right: Schedule */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-zinc-900">
              Schedule for {format(selectedDate, "MMMM d, yyyy")}
            </h2>
            <span className="text-sm text-zinc-500 bg-zinc-100 px-3 py-1 rounded-full font-medium">
              {selectedDayMeetings.length} {selectedDayMeetings.length === 1 ? 'meeting' : 'meetings'}
            </span>
          </div>

          {selectedDayMeetings.length === 0 ? (
            <Card className="border-dashed border-2 border-zinc-200 bg-zinc-50/50">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-zinc-400" />
                </div>
                <p className="text-base font-medium text-zinc-900">No meetings scheduled</p>
                <p className="text-sm text-zinc-500 mt-1">You have a clear day ahead.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {selectedDayMeetings.map(meeting => (
                <Card key={meeting.id} className="overflow-hidden border-zinc-200/60 shadow-sm hover:shadow transition-shadow">
                  <div className="flex">
                    <div className="w-2" style={{ backgroundColor: meeting.room?.color || "#3b82f6" }} />
                    <div className="p-5 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-zinc-900">{meeting.title}</h3>
                        <div className="flex items-center text-sm text-zinc-500 mt-1.5 space-x-4">
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1.5 text-zinc-400" />
                            {format(new Date(meeting.startTime), "h:mm a")} - {format(new Date(meeting.endTime), "h:mm a")}
                          </span>
                          <span className="flex items-center">
                            <Video className="w-4 h-4 mr-1.5 text-zinc-400" />
                            {meeting.room?.name}
                          </span>
                        </div>
                        {meeting.description && (
                          <p className="text-sm text-zinc-600 mt-3">{meeting.description}</p>
                        )}
                      </div>
                      <Button asChild variant="secondary" className="sm:shrink-0">
                        <a href={meeting.room?.zoomLink} target="_blank" rel="noreferrer">
                          Join Meeting
                        </a>
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
