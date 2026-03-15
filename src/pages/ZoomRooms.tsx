import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Plus, Trash2 } from "lucide-react";

export function ZoomRooms() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: "", zoomLink: "", meetingId: "", passcode: "", capacity: 10, color: "#3b82f6" });

  const fetchRooms = () => {
    fetch("/api/rooms")
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setRooms(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newRoom, capacity: parseInt(newRoom.capacity as any) }),
      });
      setShowAdd(false);
      setNewRoom({ name: "", zoomLink: "", meetingId: "", passcode: "", capacity: 10, color: "#3b82f6" });
      fetchRooms();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this room?")) return;
    try {
      await fetch(`/api/rooms/${id}`, { method: "DELETE" });
      fetchRooms();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-pulse flex flex-col items-center">
        <div className="h-8 w-8 bg-zinc-200 rounded-full mb-4"></div>
        <div className="h-4 w-24 bg-zinc-200 rounded"></div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Zoom Rooms</h1>
          <p className="text-zinc-500 mt-1">Manage available Zoom rooms for auto-assignment.</p>
        </div>
        <Button onClick={() => setShowAdd(!showAdd)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Room
        </Button>
      </div>

      {showAdd && (
        <Card className="border-blue-200/60 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Add New Zoom Room</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700">Room Name</label>
                  <Input required value={newRoom.name} onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })} placeholder="Conference Room A" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700">Zoom Link</label>
                  <Input required type="url" value={newRoom.zoomLink} onChange={(e) => setNewRoom({ ...newRoom, zoomLink: e.target.value })} placeholder="https://zoom.us/j/..." />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700">Meeting ID</label>
                  <Input required value={newRoom.meetingId} onChange={(e) => setNewRoom({ ...newRoom, meetingId: e.target.value })} placeholder="123 456 7890" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700">Passcode</label>
                  <Input value={newRoom.passcode} onChange={(e) => setNewRoom({ ...newRoom, passcode: e.target.value })} placeholder="Optional" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700">Capacity</label>
                  <Input required type="number" min="1" value={newRoom.capacity} onChange={(e) => setNewRoom({ ...newRoom, capacity: parseInt(e.target.value) || 10 })} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700">Color Tag</label>
                  <Input required type="color" value={newRoom.color} onChange={(e) => setNewRoom({ ...newRoom, color: e.target.value })} className="h-10 p-1 cursor-pointer" />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t border-zinc-100">
                <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
                <Button type="submit">Save Room</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => (
          <Card key={room.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100 mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: room.color }} />
                <CardTitle className="text-lg">{room.name}</CardTitle>
              </div>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(room.id)} className="h-8 w-8 hover:bg-red-50 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-zinc-600">
                <div className="flex justify-between">
                  <span className="font-medium text-zinc-900">Meeting ID</span>
                  <span>{room.meetingId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-zinc-900">Passcode</span>
                  <span>{room.passcode || "None"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-zinc-900">Capacity</span>
                  <span>{room.capacity} people</span>
                </div>
                <div className="pt-3 mt-3 border-t border-zinc-100">
                  <a href={room.zoomLink} target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-700 font-medium hover:underline inline-flex items-center">
                    Open Zoom Link
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {rooms.length === 0 && !showAdd && (
          <div className="col-span-full text-center py-16 text-zinc-500 bg-white rounded-2xl border border-zinc-200/60 shadow-sm">
            <div className="w-12 h-12 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-6 h-6 text-zinc-400" />
            </div>
            <p className="text-base font-medium text-zinc-900">No Zoom rooms added yet</p>
            <p className="text-sm mt-1">Click "Add Room" to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
