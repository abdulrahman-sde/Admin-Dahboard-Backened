import { prisma } from "../src/lib/prisma.js";

async function main() {
  // Create demo users
  const user1 = await prisma.user.create({
    data: {
      email: "demo@example.com",
      firstName: "Demo User",
      password: "hashed_password_here", // TODO: Hash this password
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: "admin@example.com",
      lastName: "Admin User",
      password: "hashed_password_here", // TODO: Hash this password
    },
  });
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
