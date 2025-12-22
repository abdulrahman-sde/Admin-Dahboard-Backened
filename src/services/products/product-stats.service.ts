import { productStats } from "../../repositories/products/product-stats.repository.js";

export const getTopProducts = async () => {
  return await productStats.topProducts();
};
export const getWeeklyStats = async () => {
  // get total weekly added products/outof stock products
};
