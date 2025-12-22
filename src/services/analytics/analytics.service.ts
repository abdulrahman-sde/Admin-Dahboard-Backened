import { analyticsRepository } from "../../repositories/analytics.repository.js";
import type { AggregationResult } from "../../types/job.types.js";

export const calculateAndSaveDailyMetrics = async (
  startOfDay: Date,
  endOfDay: Date
): Promise<AggregationResult> => {
  const [orderMetrics, productMetrics, newCustomersCount, sessionMetrics] =
    await Promise.all([
      analyticsRepository.getOrderMetrics(startOfDay, endOfDay),
      analyticsRepository.getProductMetrics({ startOfDay, endOfDay }),
      analyticsRepository.getNewCustomersCount(startOfDay, endOfDay),
      analyticsRepository.getSessionMetrics(startOfDay, endOfDay),
    ]);

  // Process Order Metrics Since they are already processed in repo
  const {
    totalOrders,
    totalSales,
    completedOrders,
    cancelledOrders,
    pendingOrders,
    processingOrders,
    shippedOrders,
    newOrders,
    returningCustomers,
  } = orderMetrics;

  const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

  // Process Other Metrics
  const { totalProducts, inStockProducts, outOfStockProducts } = productMetrics;
  const newCustomers = newCustomersCount;
  const { totalVisits, uniqueVisits, totalPageViews } = sessionMetrics;

  // Conversion Rate
  const conversionRate =
    totalVisits > 0 ? (totalOrders / totalVisits) * 100 : 0;

  // Prepare Payload
  const metricsData = {
    totalOrders,
    totalSales,
    completedOrders,
    cancelledOrders,
    pendingOrders,
    processingOrders,
    shippedOrders,
    newOrders,
    averageOrderValue,
    totalProducts,
    inStockProducts,
    outOfStockProducts,
    newCustomers,
    returningCustomers,
    totalVisits,
    uniqueVisits,
    totalPageViews,
    conversionRate,
  };

  // Upsert to DB
  await analyticsRepository.upsertDailyMetrics(startOfDay, metricsData);

  return metricsData;
};
