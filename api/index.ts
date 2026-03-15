import express from "express";
import cookieParser from "cookie-parser";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-change-me";

const app = express();

app.use(express.json());
app.use(cookieParser());

// --- Auth Middleware ---
const authenticate = (req: any, res: any, next: any) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

const requireAdmin = (req: any, res: any, next: any) => {
  if (req.user?.role !== "ADMIN") return res.status(403).json({ error: "Forbidden" });
  next();
};

// --- Auth Routes ---
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: "Email already exists" });
    
    const isFirstUser = (await prisma.user.count()) === 0;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, role: isFirstUser ? "ADMIN" : "USER" }
    });
    
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production" });
    res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production" });
    res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ success: true });
});

app.get("/api/auth/me", authenticate, async (req: any, res: any) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
});

// --- Room Routes ---
app.get("/api/rooms", authenticate, async (req, res) => {
  const rooms = await prisma.room.findMany();
  res.json(rooms);
});

app.post("/api/rooms", authenticate, requireAdmin, async (req, res) => {
  try {
    const room = await prisma.room.create({ data: req.body });
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: "Failed to create room" });
  }
});

app.delete("/api/rooms/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.room.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete room" });
  }
});

// --- Meeting Routes ---
app.get("/api/meetings", authenticate, async (req: any, res: any) => {
  const meetings = await prisma.meeting.findMany({
    include: { room: true, organizer: { select: { name: true, email: true } }, participants: true },
    orderBy: { startTime: "asc" }
  });
  res.json(meetings);
});

app.post("/api/meetings", authenticate, async (req: any, res: any) => {
  try {
    const { title, description, startTime, endTime, participants } = req.body;
    const start = new Date(startTime);
    const end = new Date(endTime);

    // Find available room
    const allRooms = await prisma.room.findMany();
    const overlappingMeetings = await prisma.meeting.findMany({
      where: {
        status: { not: "CANCELLED" },
        OR: [
          { startTime: { lt: end }, endTime: { gt: start } }
        ]
      }
    });
    
    const occupiedRoomIds = overlappingMeetings.map(m => m.roomId);
    const availableRooms = allRooms.filter(r => !occupiedRoomIds.includes(r.id));
    
    if (availableRooms.length === 0) {
      return res.status(400).json({ error: "No Zoom rooms available for this time slot" });
    }

    const room = availableRooms[0]; // Auto-assign first available

    const meeting = await prisma.meeting.create({
      data: {
        title,
        description,
        startTime: start,
        endTime: end,
        organizerId: req.user.id,
        roomId: room.id,
        participants: {
          create: participants?.map((p: string) => ({ email: p })) || []
        }
      },
      include: { room: true, participants: true }
    });

    res.json(meeting);
  } catch (error) {
    res.status(500).json({ error: "Failed to schedule meeting" });
  }
});

app.put("/api/meetings/:id/cancel", authenticate, async (req: any, res: any) => {
  try {
    const meeting = await prisma.meeting.findUnique({ where: { id: req.params.id } });
    if (!meeting) return res.status(404).json({ error: "Not found" });
    if (meeting.organizerId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    const updated = await prisma.meeting.update({
      where: { id: req.params.id },
      data: { status: "CANCELLED" }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to cancel meeting" });
  }
});

// --- Users Routes ---
app.get("/api/users", authenticate, requireAdmin, async (req, res) => {
  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true } });
  res.json(users);
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

export default app;
