// prisma/seed.ts
// Seeds the database with a demo user and sample todos

import { PrismaClient, Priority, TodoStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create demo user
  const hashedPassword = await bcrypt.hash("demo1234", 12);
  const user = await prisma.user.upsert({
    where: { email: "demo@todoapp.com" },
    update: {},
    create: {
      email: "demo@todoapp.com",
      name: "Demo User",
      password: hashedPassword,
    },
  });

  console.log(`✅ Created user: ${user.email}`);

  // Create sample todos
  const todos = [
    {
      title: "Set up the project",
      description: "Initialize Next.js, Prisma, and configure the database",
      status: TodoStatus.COMPLETED,
      priority: Priority.HIGH,
    },
    {
      title: "Design the UI components",
      description: "Create reusable components with Tailwind CSS",
      status: TodoStatus.COMPLETED,
      priority: Priority.HIGH,
    },
    {
      title: "Implement authentication",
      description: "JWT-based auth with secure cookie storage",
      status: TodoStatus.INCOMPLETE,
      priority: Priority.HIGH,
    },
    {
      title: "Write unit tests",
      description: "Cover critical paths with Jest and Testing Library",
      status: TodoStatus.INCOMPLETE,
      priority: Priority.MEDIUM,
    },
    {
      title: "Deploy to production",
      description: "Configure Vercel and set environment variables",
      status: TodoStatus.INCOMPLETE,
      priority: Priority.LOW,
    },
  ];

  await prisma.todo.deleteMany({ where: { userId: user.id } });

  for (const todo of todos) {
    await prisma.todo.create({
      data: { ...todo, userId: user.id },
    });
  }

  console.log(`✅ Created ${todos.length} sample todos`);
  console.log("\n📋 Demo credentials:");
  console.log("   Email:    demo@todoapp.com");
  console.log("   Password: demo1234");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
