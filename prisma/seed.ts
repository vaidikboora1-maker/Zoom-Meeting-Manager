import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create Admin
  const hashedPassword = await bcrypt.hash("password123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin User",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  // Create User
  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      name: "Regular User",
      password: hashedPassword,
      role: "USER",
    },
  });

  // Create Rooms
  const roomA = await prisma.room.create({
    data: {
      name: "Conference Room A",
      zoomLink: "https://zoom.us/j/1234567890",
      meetingId: "123 456 7890",
      passcode: "123456",
      capacity: 10,
      color: "#3b82f6",
    },
  });

  const roomB = await prisma.room.create({
    data: {
      name: "Boardroom",
      zoomLink: "https://zoom.us/j/0987654321",
      meetingId: "098 765 4321",
      passcode: "654321",
      capacity: 20,
      color: "#10b981",
    },
  });

  // Create Meetings
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  await prisma.meeting.create({
    data: {
      title: "Weekly Sync",
      description: "Discuss project updates",
      startTime: now,
      endTime: new Date(now.getTime() + 60 * 60 * 1000), // +1 hour
      organizerId: admin.id,
      roomId: roomA.id,
      status: "SCHEDULED",
    },
  });

  await prisma.meeting.create({
    data: {
      title: "Client Presentation",
      description: "Present new features to the client",
      startTime: tomorrow,
      endTime: new Date(tomorrow.getTime() + 90 * 60 * 1000), // +1.5 hours
      organizerId: user.id,
      roomId: roomB.id,
      status: "SCHEDULED",
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
