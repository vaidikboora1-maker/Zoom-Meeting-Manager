import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import React from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Meetings } from "./pages/Meetings";
import { ScheduleMeeting } from "./pages/ScheduleMeeting";
import { ZoomRooms } from "./pages/ZoomRooms";
import { Users } from "./pages/Users";
import { CalendarView } from "./pages/Calendar";

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50">
      <div className="animate-pulse flex flex-col items-center">
        <div className="h-8 w-8 bg-zinc-200 rounded-full mb-4"></div>
        <div className="h-4 w-24 bg-zinc-200 rounded"></div>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== "ADMIN") return <Navigate to="/" />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="meetings" element={<Meetings />} />
            <Route path="meetings/new" element={<ScheduleMeeting />} />
            <Route path="calendar" element={<CalendarView />} />
            <Route path="rooms" element={<ProtectedRoute adminOnly><ZoomRooms /></ProtectedRoute>} />
            <Route path="users" element={<ProtectedRoute adminOnly><Users /></ProtectedRoute>} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

