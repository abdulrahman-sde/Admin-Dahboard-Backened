import { prisma } from "../../lib/prisma.js";

export const productStats = {
  async topProducts() {
    return await prisma.product.findMany({
      orderBy: {
        totalSales: "desc",
      },
    });
  },
};
