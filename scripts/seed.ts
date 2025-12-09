import { prisma } from "../src/lib/prisma.js";

async function main() {
  // Create demo users
  const user1 = await prisma.user.create({
    data: {
      email: "demo@example.com",
      name: "Demo User",
      password: "hashed_password_here", // TODO: Hash this password
    },
  });   

  const user2 = await prisma.user.create({
    data: {
      email: "admin@example.com",
      name: "Admin User",
      password: "hashed_password_here", // TODO: Hash this password
    },
  });

  console.log("✅ Demo users created:", { user1, user2 });
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
